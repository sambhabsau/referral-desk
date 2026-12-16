// Tests for AI extraction, using a stand-in for the Claude API. No key, cost or
// running server needed:  node tests/ai-extraction.test.js
process.env.ANTHROPIC_BASE_URL = 'http://localhost:3998';
process.env.ANTHROPIC_API_KEY = 'fake';

const assert = require('node:assert/strict');
const { test, before, after } = require('node:test');
const { startFakeClaude } = require('./fake-claude');
const { readText, readFile } = require('../read-document');

let fake;
before(async () => { fake = await startFakeClaude(3998); });
after(() => { fake.server.closeAllConnections(); fake.server.close(); });

const LETTER = `Dear colleagues, thank you for seeing Mrs. Eleanor Vance, born March 4, 1966, for a
colonoscopy (K62.5). Her plan is Marrowbone Health Plan. Mobile (312) 555-0173.
Dr. Owen Castellan, NPI 9000000055`;

test('a free-form letter is read by AI', async () => {
  const { details, extracted_by } = await readText(LETTER);
  assert.equal(extracted_by, 'ai');
  assert.equal(details.patient_name, 'Eleanor Vance');
  assert.equal(details.date_of_birth, '1966-03-04');
  assert.equal(details.patient_phone, '312-555-0173'); // punctuation may differ
  assert.equal(details.diagnosis_code, 'K62.5');
});

test('a member ID that is not in the text is thrown away', async () => {
  assert.equal((await readText(LETTER)).details.member_id, null);
});

test('a PDF and a scan are sent in the right form, and the answer is cleaned', async () => {
  for (const [media_type, type] of [['application/pdf', 'document'], ['image/png', 'image']]) {
    const { details, extracted_by } = await readFile({ media_type, data: 'AAAA' });
    assert.equal(extracted_by, 'ai');
    assert.equal(details.date_of_birth, null); // 30 February
    assert.equal(details.member_id, null); // "N/A"
    const [document] = fake.requests.at(-1).body.messages[0].content;
    assert.deepEqual(document, { type, source: { type: 'base64', media_type, data: 'AAAA' } });
  }
});

test('the request asks for exactly the nine details', async () => {
  await readText(LETTER);
  const { body, headers } = fake.requests.at(-1);
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.fallbacks, 'default');
  assert.match(headers['anthropic-beta'], /server-side-fallback-2026-07-01/);
  assert.equal(body.output_config.format.type, 'json_schema');
  assert.equal(body.output_config.format.schema.required.length, 9);
  assert.equal(body.output_config.format.schema.additionalProperties, false);
});

test('if the AI fails, text falls back to labels', async () => {
  for (const problem of ['[refusal]', '[cut off]', '[server error]']) {
    const { details, extracted_by } = await readText(`Patient name: Grace Whitfield\n${problem}`);
    assert.equal(extracted_by, 'labels', problem);
    assert.equal(details.patient_name, 'Grace Whitfield');
  }
});
