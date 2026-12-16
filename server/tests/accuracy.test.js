// Tests for the accuracy check itself, so its numbers can be trusted. Uses a
// stand-in for the Claude API, so it is free:  node tests/accuracy.test.js
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const samples = require('../accuracy/cases');
const { writeReport } = require('../accuracy/report');
const { rightAnswers, scoreDocument } = require('../accuracy/score');
const { FIELDS } = require('../extract');
const { startFakeClaude } = require('./fake-claude');

const SERVER = path.join(__dirname, '..');
const find = (file) => samples.find((sample) => sample.file === file);
const bytes = (sample) => fs.readFileSync(path.join(SERVER, 'accuracy', 'documents', sample.file));

// Numbers the app discards unless they appear in the text. A sample marked
// `inWords` spells them out, so the app always loses them.
const EXACT_FIELDS = ['patient_phone', 'member_id', 'diagnosis_code', 'referring_npi'];
const squash = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// The details a perfect reader would return for a sample.
const perfect = (sample) => Object.fromEntries(FIELDS.map((field) => [field, rightAnswers(sample, field)[0]]));
const score = (file, changes) => scoreDocument({ ...perfect(find(file)), ...changes }, find(file));

test('every sample has a document, and every document a sample', () => {
  const documents = fs.readdirSync(path.join(SERVER, 'accuracy', 'documents')).sort();
  assert.deepEqual(samples.map((sample) => sample.file).sort(), documents);
});

test('the right numbers and codes really are in the text samples', () => {
  for (const sample of samples.filter(({ file }) => file.endsWith('.txt'))) {
    for (const field of EXACT_FIELDS) {
      const [right] = rightAnswers(sample, field);
      if (right) assert.equal(squash(bytes(sample).toString()).includes(squash(right)), !sample.inWords, `${sample.file} ${field}`);
    }
  }
});

test('perfect answers have no mistakes, and blank answers are never wrong', () => {
  const blank = Object.fromEntries(FIELDS.map((field) => [field, null]));
  for (const sample of samples) {
    for (const result of Object.values(scoreDocument(perfect(sample), sample))) assert.match(result, /^(right|blank)$/);
    for (const result of Object.values(scoreDocument(blank, sample))) assert.match(result, /^(missed|blank)$/);
  }
});

test('a different way of writing the same thing is right', () => {
  const results = score('form-complete.txt', {
    patient_name: 'LINDGREN, Teresa', patient_phone: '+1 (312) 555-0141', payer: 'Tallowmere Health PPO',
    member_id: 'THP 3308127', diagnosis_code: 'k21.9', procedure_ordered: 'Upper endoscopy (EGD)',
    referring_provider: 'Colin Abara, M.D.',
  });
  for (const field of FIELDS) assert.equal(results[field], 'right', field);
});

test('small slips in any detail are wrong', () => {
  const results = score('form-complete.txt', {
    patient_name: 'Teresa Lindgreen', date_of_birth: '1969-07-23', patient_phone: '312-555-0114',
    payer: 'Larkfield Mutual', member_id: 'THP-3308172', diagnosis_code: 'K21.0',
    procedure_ordered: 'Colonoscopy', referring_provider: 'Dr. Colin Abarra', referring_npi: '9000000110',
  });
  for (const field of FIELDS) assert.equal(results[field], 'wrong', field);
});

test('traps and made-up details are caught', () => {
  assert.equal(score('two-insurers.txt', { payer: 'Larkfield Mutual and Quillhaven Mutual' }).payer, 'wrong');
  assert.equal(score('scan-tick-boxes.png', { procedure_ordered: 'Colonoscopy' }).procedure_ordered, 'wrong');
  assert.equal(score('letter-no-code.txt', { diagnosis_code: 'K21.9' }).diagnosis_code, 'made_up');
  assert.equal(score('scan-hidden-digits.png', { member_id: 'OVH-5937716' }).member_id, 'made_up');
});

test('the report adds up, and keeps failures apart from mistakes', () => {
  const read = (file, changes) => ({ ...find(file), details: { ...perfect(find(file)), ...changes }, results: score(file, changes) });
  const report = writeReport({
    method: 'a test', times: 1, samples: 3, cost: null,
    reads: [read('form-complete.txt', { member_id: null, patient_phone: '312-555-0114' }), read('letter-no-code.txt', { diagnosis_code: 'K21.9' })],
    failures: [{ file: 'scan-poor-fax.pdf', failure: 'Claude stopped early (refusal).' }],
  });
  assert.match(report, /Wrong details: 2 \(1 wrong, 1 made up\)/);
  assert.match(report, /Missed details: 1\./);
  assert.match(report, /no mistakes: 0 of 2/);
  assert.match(report, /Not scored: 1\./);
  assert.match(report, /\| Text \| 15 of 17 \(88%\) \| 1 \| 1 \| 1 \|/);
});

test('the harder samples have their own rows in the report', () => {
  const read = (file) => ({ ...find(file), details: perfect(find(file)), results: score(file, {}) });
  const reads = ['form-complete.txt', 'hard-chart-notes.txt', 'hard-packet.pdf'].map(read);
  const report = writeReport({ method: 'a test', times: 1, samples: 3, cost: null, reads, failures: [] });
  for (const name of ['Text', 'Harder text', 'Harder PDFs and scans']) {
    assert.ok(report.includes(`| ${name} | 9 of 9 (100%) | 0 | 0 | 0 |`), name);
  }
});

test('the traps in the harder samples are caught', () => {
  assert.equal(score('hard-va-form.pdf', { member_id: 'VA0093318274' }).member_id, 'made_up');
  assert.equal(score('hard-va-form.pdf', { patient_phone: '312-555-0108' }).patient_phone, 'wrong');
  assert.equal(score('hard-va-form-handwritten.pdf', { patient_phone: '773-555-0107' }).patient_phone, 'made_up');
  assert.equal(score('hard-consult-sheet.png', { member_id: 'THP-5540821-01' }).member_id, 'wrong');
  assert.equal(score('hard-look-alikes.pdf', { member_id: 'S08-B0I51Z2' }).member_id, 'wrong');
  assert.equal(score('hard-misfiled-page.pdf', { patient_name: 'Marvin Teague' }).patient_name, 'wrong');
  assert.equal(score('hard-portal-printout.jpg', { procedure_ordered: 'Colonoscopy with biopsy' }).procedure_ordered, 'wrong');
});

// Runs the real command against the stand-in, and returns everything it saved.
async function runCheck(port, answerFor) {
  const fake = await startFakeClaude(port, answerFor);
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'accuracy-'));
  const env = { ...process.env, ANTHROPIC_BASE_URL: `http://localhost:${port}`, ANTHROPIC_API_KEY: 'fake' };
  try {
    const code = await new Promise((resolve) => {
      execFile(process.execPath, ['accuracy/run.js', '--out', out], { cwd: SERVER, env }, (error) => resolve(error ? error.code : 0));
    });
    const file = fs.readdirSync(out).find((name) => name.endsWith('.json'));
    return { code, reads: JSON.parse(fs.readFileSync(path.join(out, file), 'utf8')) };
  } finally {
    fs.rmSync(out, { recursive: true });
    fake.server.closeAllConnections();
    fake.server.close();
  }
}

// Works out which sample the app sent, from its contents.
const whichSample = (document) => samples.find((sample) => (document.type === 'text'
  ? document.text.includes(bytes(sample).toString())
  : document.source.data === bytes(sample).toString('base64')));
const asClaudeWrites = (details) => Object.fromEntries(FIELDS.map((field) => [field, details[field] ?? '']));

test('a full run with perfect answers loses only numbers spoken in words', async () => {
  const { code, reads } = await runCheck(3997, (document) => asClaudeWrites(perfect(whichSample(document))));
  assert.equal(code, 0);
  assert.equal(reads.length, samples.length);
  for (const read of reads) {
    assert.equal(read.stop_reason, 'end_turn');
    for (const [field, result] of Object.entries(read.results)) {
      const expected = read.inWords && EXACT_FIELDS.includes(field) ? /^missed$/ : /^(right|blank)$/;
      assert.match(result, expected, `${read.file} ${field}`);
    }
  }
});

test('a full run reports an unusable answer as a failure, not a mistake', async () => {
  const { code, reads } = await runCheck(3996, (document) => {
    const sample = whichSample(document);
    return sample.file === 'scan-poor-fax.pdf' ? undefined : asClaudeWrites(perfect(sample));
  });
  assert.equal(code, 1);
  const [failed, ...others] = reads.filter((read) => read.failure);
  assert.equal(failed.file, 'scan-poor-fax.pdf');
  assert.equal(failed.results, undefined);
  assert.equal(others.length, 0);
});
