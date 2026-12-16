// API tests for the core loop. Start the server first, then run:
//   node tests/integration.test.js
//
// If AI extraction is on, adding a referral here makes real (billed) Claude API
// calls. ai-extraction.test.js covers the AI without any.
//
// Each run creates three fresh accounts (qa-api-<time>-...@example.com) and
// removes them, with their referrals, at the end.
const assert = require('node:assert/strict');
const db = require('../db');

const API = 'http://localhost:3001';
const STAMP = Date.now();
const EMAIL = `qa-api-${STAMP}-a@example.com`;
const OTHER_EMAIL = `qa-api-${STAMP}-b@example.com`;
const THIRD_EMAIL = `qa-api-${STAMP}-c@example.com`;
const PASSWORD = 'quiet-harbor-42';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

const REFERRAL_KEYS = [
  'id', 'document_name', 'document_type', 'document_text', 'extracted_by', 'patient_name', 'date_of_birth',
  'patient_phone', 'payer', 'member_id', 'diagnosis_code', 'procedure_ordered',
  'referring_provider', 'referring_npi', 'owner', 'missing_fields', 'status', 'ready_at',
  'created_at', 'updated_at',
].sort();

const DOCUMENT = {
  document_name: 'fax-okafor-colonoscopy.txt',
  document_text: [
    'REFERRAL FORM',
    'Patient name: Daniel Okafor',
    'DOB: 4/18/1961',
    'Payer: Larkfield Mutual PPO',
    'Member ID: N/A',
    'Diagnosis code: K92.1',
    'Procedure ordered: Colonoscopy',
    'Referring provider: Dr. Helen Marsh',
    'NPI: 9000000014',
  ].join('\n'),
};

// Sends a request. `raw` sends a body exactly as written.
async function call(method, path, { token, body, raw } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined || raw !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(API + path, { method, headers, body: raw ?? (body && JSON.stringify(body)) });
  const text = await response.text();
  return { status: response.status, text, data: text ? JSON.parse(text) : null };
}

function assertError(result, status, code, message) {
  assert.equal(result.status, status);
  assert.deepEqual(Object.keys(result.data).sort(), ['error', 'message']);
  assert.equal(result.data.error, code);
  if (message) assert.equal(result.data.message, message);
}

function assertReferral(referral) {
  assert.deepEqual(Object.keys(referral).sort(), REFERRAL_KEYS);
  assert.match(referral.id, UUID);
  assert.match(referral.created_at, ISO);
  assert.match(referral.updated_at, ISO);
}

const tests = [];
const test = (name, run) => tests.push({ name, run });

// Filled in by earlier tests and used by later ones.
let token;
let otherToken;
let id;
let team;

test('signup returns 201 with a token and user', async () => {
  const result = await call('POST', '/auth/signup', { body: { email: `  ${EMAIL.toUpperCase()} `, password: PASSWORD } });
  assert.equal(result.status, 201);
  assert.deepEqual(Object.keys(result.data).sort(), ['access_token', 'user']);
  assert.deepEqual(Object.keys(result.data.user).sort(), ['created_at', 'email', 'id']);
  assert.equal(result.data.user.email, EMAIL);
  assert.match(result.data.user.id, UUID);
  assert.match(result.data.user.created_at, ISO);
  token = result.data.access_token;

  const other = await call('POST', '/auth/signup', { body: { email: OTHER_EMAIL, password: PASSWORD } });
  assert.equal(other.status, 201);
  otherToken = other.data.access_token;
});

test('signup rejects a used email, a bad email and a short password', async () => {
  assertError(
    await call('POST', '/auth/signup', { body: { email: EMAIL, password: PASSWORD } }),
    409, 'email_taken', 'An account with this email already exists.'
  );
  assertError(await call('POST', '/auth/signup', { body: { email: 'no-at-sign', password: PASSWORD } }), 400, 'invalid_request');
  assertError(await call('POST', '/auth/signup', { body: { email: `short-${EMAIL}`, password: '1234567' } }), 400, 'invalid_request');
});

test('login returns 200 in the same shape as signup', async () => {
  const result = await call('POST', '/auth/login', { body: { email: EMAIL, password: PASSWORD } });
  assert.equal(result.status, 200);
  assert.deepEqual(Object.keys(result.data).sort(), ['access_token', 'user']);
  assert.deepEqual(Object.keys(result.data.user).sort(), ['created_at', 'email', 'id']);
  token = result.data.access_token;
});

test('login returns 401 for a wrong password and for an unknown email', async () => {
  const message = 'Incorrect email or password.';
  assertError(await call('POST', '/auth/login', { body: { email: EMAIL, password: 'wrong-password' } }), 401, 'invalid_credentials', message);
  assertError(await call('POST', '/auth/login', { body: { email: `nobody-${EMAIL}`, password: PASSWORD } }), 401, 'invalid_credentials', message);
});

test('tokens last 7 days', async () => {
  const { iat, exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));
  assert.equal(exp - iat, 7 * 24 * 60 * 60);
});

test('GET /auth/me returns the current user', async () => {
  const result = await call('GET', '/auth/me', { token });
  assert.equal(result.status, 200);
  assert.deepEqual(Object.keys(result.data), ['user']);
  assert.equal(result.data.user.email, EMAIL);
});

test('every protected endpoint returns 401 without a valid token', async () => {
  const endpoints = [
    ['GET', '/auth/me'], ['GET', '/referrals'], ['POST', '/referrals'], ['GET', '/referrals/x'],
    ['PUT', '/referrals/x'], ['POST', '/referrals/x/ready'], ['DELETE', '/referrals/x'],
    ['GET', '/extraction'], ['GET', '/referrals/x/file'], ['PUT', '/referrals/x/owner'],
    ['GET', '/team'], ['POST', '/team/join'], ['POST', '/team/invite-code'], ['DELETE', '/team/members/x'],
  ];
  const tampered = `${token.slice(0, -4)}AAAA`;
  for (const [method, path] of endpoints) {
    for (const bad of [undefined, 'expired', tampered]) {
      assertError(await call(method, path, { token: bad }), 401, 'unauthorized', 'Invalid or expired token.');
    }
  }
});

test('a new account has an empty list', async () => {
  const result = await call('GET', '/referrals', { token });
  assert.equal(result.status, 200);
  assert.deepEqual(result.data, { referrals: [] });
});

test('core loop: adding a document extracts details and flags the gaps', async () => {
  const result = await call('POST', '/referrals', { token, body: DOCUMENT });
  assert.equal(result.status, 201);
  assertReferral(result.data);
  assert.equal(result.data.document_text, DOCUMENT.document_text);
  assert.equal(result.data.patient_name, 'Daniel Okafor');
  assert.equal(result.data.date_of_birth, '1961-04-18');
  assert.equal(result.data.payer, 'Larkfield Mutual PPO');
  assert.equal(result.data.member_id, null);
  assert.equal(result.data.patient_phone, null);
  assert.equal(result.data.diagnosis_code, 'K92.1');
  assert.equal(result.data.procedure_ordered, 'Colonoscopy');
  assert.equal(result.data.referring_provider, 'Dr. Helen Marsh');
  assert.equal(result.data.referring_npi, '9000000014');
  assert.deepEqual(result.data.missing_fields, ['patient_phone', 'member_id']);
  assert.equal(result.data.status, 'needs_info');
  assert.equal(result.data.ready_at, null);
  id = result.data.id;
});

test('core loop: an incomplete referral cannot be marked ready (409)', async () => {
  assertError(
    await call('POST', `/referrals/${id}/ready`, { token }),
    409, 'missing_information', 'This referral still has missing information.'
  );
  assert.equal((await call('GET', `/referrals/${id}`, { token })).data.status, 'needs_info');
});

test('core loop: placeholders sent by PUT count as missing', async () => {
  const placeholders = [
    'N/A', 'n/a', 'NA', 'None', 'UNKNOWN', ' not provided ', '-', '', '   ',
    'TBD', 'tbc.', 'Pending', 'pending, see card', 'Pending until 12/20', 'To follow', 'on the card',
  ];
  for (const placeholder of placeholders) {
    const result = await call('PUT', `/referrals/${id}`, { token, body: { member_id: placeholder, patient_phone: '312-555-0148' } });
    assert.equal(result.status, 200);
    assert.equal(result.data.member_id, null, `"${placeholder}" was stored as a value`);
    assert.deepEqual(result.data.missing_fields, ['member_id']);
    assert.equal(result.data.status, 'needs_info');
  }
});

test('notes in place of details count as missing, real values do not', async () => {
  const lines = [
    'Patient name: Tbdara Nasser', 'DOB: TBD', 'Patient phone: will call back with number', 'Payer: pending, see card',
    'Member ID: on file', 'Diagnosis: rectal bleeding', 'Procedure: Colonoscopy, date pending',
    'Referring provider: To be confirmed', 'NPI: awaiting',
  ];
  const { data } = await call('POST', '/referrals', { token, body: { document_name: 'notes.txt', document_text: lines.join('\n') } });
  assert.equal(data.patient_name, 'Tbdara Nasser');
  assert.equal(data.procedure_ordered, 'Colonoscopy, date pending');
  assert.equal(data.missing_fields.length, 7);
  assert.equal(data.status, 'needs_info');
  await call('DELETE', `/referrals/${data.id}`, { token });
});

test('core loop: filling the gaps makes it ready for review', async () => {
  const result = await call('PUT', `/referrals/${id}`, { token, body: { member_id: '  LMP-4471902 ', status: 'ready_to_schedule', id: 'x' } });
  assert.equal(result.status, 200);
  assertReferral(result.data);
  assert.equal(result.data.id, id);
  assert.equal(result.data.member_id, 'LMP-4471902');
  assert.equal(result.data.patient_phone, '312-555-0148');
  assert.equal(result.data.patient_name, 'Daniel Okafor');
  assert.deepEqual(result.data.missing_fields, []);
  assert.equal(result.data.status, 'ready_for_review');
});

test('core loop: marking it ready works, persists and can be repeated', async () => {
  const first = await call('POST', `/referrals/${id}/ready`, { token });
  assert.equal(first.status, 200);
  assertReferral(first.data);
  assert.equal(first.data.status, 'ready_to_schedule');
  assert.match(first.data.ready_at, ISO);

  const second = await call('POST', `/referrals/${id}/ready`, { token });
  assert.equal(second.status, 200);
  assert.deepEqual(second.data, first.data);

  const read = await call('GET', `/referrals/${id}`, { token });
  assert.equal(read.status, 200);
  assert.deepEqual(read.data, first.data);
});

test('editing a ready referral keeps it ready, clearing a detail does not', async () => {
  const edited = await call('PUT', `/referrals/${id}`, { token, body: { payer: 'Larkfield Mutual HMO' } });
  assert.equal(edited.data.status, 'ready_to_schedule');

  const cleared = await call('PUT', `/referrals/${id}`, { token, body: { payer: null } });
  assert.equal(cleared.data.status, 'needs_info');
  assert.equal(cleared.data.ready_at, null);

  const refilled = await call('PUT', `/referrals/${id}`, { token, body: { payer: 'Larkfield Mutual PPO' } });
  assert.equal(refilled.data.status, 'ready_for_review');
});

test('PUT accepts only real dates', async () => {
  for (const bad of ['2026-02-30', '04/18/1961', 'soon']) {
    assertError(await call('PUT', `/referrals/${id}`, { token, body: { date_of_birth: bad } }), 400, 'invalid_request');
  }
  const good = await call('PUT', `/referrals/${id}`, { token, body: { date_of_birth: '1961-04-19' } });
  assert.equal(good.data.date_of_birth, '1961-04-19');
});

test("another team's referral returns 404 and is left alone", async () => {
  const attempts = [
    ['GET', `/referrals/${id}`], ['PUT', `/referrals/${id}`, { patient_name: 'Changed' }],
    ['POST', `/referrals/${id}/ready`], ['DELETE', `/referrals/${id}`], ['GET', `/referrals/${id}/file`],
    ['PUT', `/referrals/${id}/owner`, { owner_id: null }],
  ];
  for (const [method, path, body] of attempts) {
    assertError(await call(method, path, { token: otherToken, body }), 404, 'not_found', 'Referral not found.');
  }
  assert.deepEqual((await call('GET', '/referrals', { token: otherToken })).data, { referrals: [] });
  assert.equal((await call('GET', `/referrals/${id}`, { token })).data.patient_name, 'Daniel Okafor');
});

test('a blank, malformed or oversized body returns 400', async () => {
  assertError(await call('POST', '/referrals', { token, body: { document_name: 'a.txt' } }), 400, 'invalid_request');
  assertError(await call('POST', '/referrals', { token, body: { document_name: ' ', document_text: 'x' } }), 400, 'invalid_request');
  assertError(await call('POST', '/referrals', { token, raw: '{"document_name":' }), 400, 'invalid_request');
  const huge = 'x'.repeat(1024 * 1024 + 1);
  assertError(await call('POST', '/referrals', { token, body: { document_name: 'big.txt', document_text: huge } }), 400, 'invalid_request');
});

test('GET /extraction says whether AI can be used', async () => {
  const result = await call('GET', '/extraction', { token });
  assert.equal(result.status, 200);
  assert.deepEqual(Object.keys(result.data), ['ai_available']);
  assert.equal(typeof result.data.ai_available, 'boolean');
});

test('a bad file returns 400', async () => {
  const pdf = Buffer.from('%PDF-1.4 test').toString('base64');
  const send = (body) => call('POST', '/referrals', { token, body: { document_name: 'scan', ...body } });
  const bad = [
    { document_file: { media_type: 'image/gif', data: pdf } },
    { document_file: { media_type: 'toString', data: pdf } },
    { document_file: { media_type: 'image/png', data: pdf } }, // really a PDF
    { document_file: { media_type: 'application/pdf' } },
    { document_file: 'JVBERi0=' },
    { document_file: { media_type: 'application/pdf', data: pdf }, document_text: 'Both' },
    { document_file: { media_type: 'application/pdf', data: Buffer.concat([Buffer.from('%PDF'), Buffer.alloc(5 * 1024 * 1024)]).toString('base64') } },
  ];
  for (const body of bad) assertError(await send(body), 400, 'invalid_request');
});

test('a text referral has no file', async () => {
  assertError(await call('GET', `/referrals/${id}/file`, { token }), 404, 'not_found', 'This referral has no file.');
});

test('text with no labels is saved with all nine details missing', async () => {
  const result = await call('POST', '/referrals', { token, body: { document_name: 'letter.txt', document_text: 'Please see this patient.' } });
  assert.equal(result.status, 201);
  assert.equal(result.data.missing_fields.length, 9);
});

test('the list is newest first and holds full referrals', async () => {
  const { data } = await call('GET', '/referrals', { token });
  assert.deepEqual(data.referrals.map((r) => r.document_name), ['letter.txt', DOCUMENT.document_name]);
  data.referrals.forEach(assertReferral);
});

test('a new account is a team of one, and owns what it adds', async () => {
  team = (await call('GET', '/team', { token })).data;
  assert.deepEqual(Object.keys(team).sort(), ['invite_code', 'lead_id', 'members']);
  assert.equal(team.lead_id, team.members[0].id);
  assert.match(team.invite_code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.deepEqual(team.members.map((member) => member.email), [EMAIL]);
  assert.deepEqual((await call('GET', `/referrals/${id}`, { token })).data.owner, team.members[0]);

  const otherTeam = (await call('GET', '/team', { token: otherToken })).data;
  assert.notEqual(otherTeam.invite_code, team.invite_code);
});

test('a blank or unknown invite code is refused', async () => {
  for (const invite_code of [undefined, null, 5, '', '  ']) {
    assertError(await call('POST', '/team/join', { token: otherToken, body: { invite_code } }), 400, 'invalid_request');
  }
  assertError(
    await call('POST', '/team/join', { token: otherToken, body: { invite_code: '0000-0000' } }),
    404, 'team_not_found', 'No team has that invite code.'
  );
});

test('joining a team shares one list, and brings referrals along', async () => {
  const brought = await call('POST', '/referrals', { token: otherToken, body: { ...DOCUMENT, document_name: 'brought.txt' } });
  const typed = ` ${team.invite_code.replace('-', ' ').toLowerCase()} `;
  const joined = await call('POST', '/team/join', { token: otherToken, body: { invite_code: typed } });
  assert.equal(joined.status, 200);
  assert.equal(joined.data.invite_code, team.invite_code);
  assert.deepEqual(joined.data.members.map((member) => member.email), [EMAIL, OTHER_EMAIL]);
  team = joined.data;

  const mine = (await call('GET', '/referrals', { token })).data;
  assert.deepEqual((await call('GET', '/referrals', { token: otherToken })).data, mine);
  const shared = mine.referrals.find((referral) => referral.id === brought.data.id);
  assertReferral(shared);
  assert.equal(shared.owner.email, OTHER_EMAIL);

  // Either of them can edit it, and editing does not change the owner.
  const edited = await call('PUT', `/referrals/${shared.id}`, { token, body: { member_id: 'LMP-4471902' } });
  assert.equal(edited.data.owner.email, OTHER_EMAIL);
  assert.equal((await call('GET', `/referrals/${shared.id}`, { token: otherToken })).data.member_id, 'LMP-4471902');
});

test('joining the team you are already in changes nothing', async () => {
  const again = await call('POST', '/team/join', { token: otherToken, body: { invite_code: team.invite_code } });
  assert.deepEqual(again.data, team);
});

test('the owner can be a teammate or nobody, but not an outsider', async () => {
  const before = (await call('GET', `/referrals/${id}`, { token })).data;
  const [, teammate] = team.members;
  const given = await call('PUT', `/referrals/${id}/owner`, { token, body: { owner_id: teammate.id } });
  assert.equal(given.status, 200);
  assertReferral(given.data);
  assert.deepEqual({ ...given.data, updated_at: before.updated_at }, { ...before, owner: teammate });

  const outsider = db.prepare('SELECT id FROM users WHERE team_id <> (SELECT team_id FROM users WHERE id = ?)').get(teammate.id);
  for (const owner_id of [undefined, '', 'x', 5, outsider?.id ?? 'none']) {
    assertError(await call('PUT', `/referrals/${id}/owner`, { token, body: { owner_id } }), 400, 'invalid_request');
  }
  const cleared = await call('PUT', `/referrals/${id}/owner`, { token, body: { owner_id: null } });
  assert.equal(cleared.data.owner, null);
  await call('PUT', `/referrals/${id}/owner`, { token, body: { owner_id: teammate.id } });
});

test('leaving a shared team leaves its referrals behind, without their owner', async () => {
  const third = await call('POST', '/auth/signup', { body: { email: THIRD_EMAIL, password: PASSWORD } });
  const { invite_code } = (await call('GET', '/team', { token: third.data.access_token })).data;
  const moved = await call('POST', '/team/join', { token: otherToken, body: { invite_code } });
  assert.equal(moved.data.members.length, 2);

  assert.deepEqual((await call('GET', '/referrals', { token: otherToken })).data, { referrals: [] });
  assertError(await call('GET', `/referrals/${id}`, { token: otherToken }), 404, 'not_found');
  const { referrals } = (await call('GET', '/referrals', { token })).data;
  assert.equal(referrals.find((referral) => referral.id === id).owner, null);
  assert.equal(referrals.find((referral) => referral.document_name === 'brought.txt').owner, null);
});

test('only the lead can change the invite code, and the old one stops working', async () => {
  const join = (invite_code) => call('POST', '/team/join', { token: otherToken, body: { invite_code } });
  team = (await join(team.invite_code)).data;
  assert.equal(team.members.length, 2);
  assert.notEqual(team.lead_id, team.members[1].id, 'joining does not make you the lead');

  assertError(await call('POST', '/team/invite-code', { token: otherToken }), 403, 'forbidden', 'Only the team lead can do this.');
  const changed = await call('POST', '/team/invite-code', { token });
  assert.equal(changed.status, 200);
  assert.deepEqual({ ...changed.data, invite_code: team.invite_code }, team);
  assertError(await join(team.invite_code), 404, 'team_not_found');
  team = changed.data;
});

test('the lead can remove someone, who cannot come back with the old code', async () => {
  const [lead, teammate] = team.members;
  await call('PUT', `/referrals/${id}/owner`, { token, body: { owner_id: teammate.id } });

  assertError(await call('DELETE', `/team/members/${lead.id}`, { token: otherToken }), 403, 'forbidden');
  assertError(await call('DELETE', '/team/members/x', { token }), 404, 'not_found', 'That person is not on your team.');
  const removed = await call('DELETE', `/team/members/${teammate.id}`, { token });
  assert.equal(removed.status, 204);
  assert.equal(removed.text, '');

  const theirs = (await call('GET', '/team', { token: otherToken })).data;
  assert.deepEqual(theirs.members, [teammate]);
  assert.equal(theirs.lead_id, teammate.id);
  assert.deepEqual((await call('GET', '/referrals', { token: otherToken })).data, { referrals: [] });
  assertError(await call('POST', '/team/join', { token: otherToken, body: { invite_code: team.invite_code } }), 404, 'team_not_found');

  team = (await call('GET', '/team', { token })).data;
  assert.deepEqual(team.members, [lead]);
  assert.equal((await call('GET', `/referrals/${id}`, { token })).data.owner, null);
});

test('anyone can leave, the lead passes on, and the last person stays', async () => {
  const [lead] = team.members;
  assertError(await call('DELETE', `/team/members/${lead.id}`, { token }), 400, 'invalid_request');

  const { members } = (await call('POST', '/team/join', { token: otherToken, body: { invite_code: team.invite_code } })).data;
  assert.equal((await call('DELETE', `/team/members/${members[1].id}`, { token: otherToken })).status, 204);
  assert.equal((await call('GET', '/team', { token })).data.invite_code, team.invite_code, 'leaving keeps the code');

  await call('POST', '/team/join', { token: otherToken, body: { invite_code: team.invite_code } });
  assert.equal((await call('DELETE', `/team/members/${lead.id}`, { token })).status, 204);
  const left = (await call('GET', '/team', { token: otherToken })).data;
  assert.deepEqual([left.lead_id, left.members.length], [members[1].id, 1]);
  assert.equal((await call('GET', `/referrals/${id}`, { token: otherToken })).status, 200, 'referrals stay with the team');

  await call('POST', '/team/join', { token, body: { invite_code: left.invite_code } }); // for the tests below
});

test('DELETE returns 204 with no body, then 404', async () => {
  const result = await call('DELETE', `/referrals/${id}`, { token });
  assert.equal(result.status, 204);
  assert.equal(result.text, '');
  assertError(await call('GET', `/referrals/${id}`, { token }), 404, 'not_found', 'Referral not found.');
  assertError(await call('DELETE', `/referrals/${id}`, { token }), 404, 'not_found', 'Referral not found.');
});

test('a token for a deleted account returns 401', async () => {
  removeAccounts();
  assertError(await call('GET', '/auth/me', { token }), 401, 'unauthorized', 'Invalid or expired token.');
});

// The API has no way to delete an account, so this goes to the database.
function removeAccounts() {
  const users = db.prepare('SELECT id, team_id FROM users WHERE email LIKE ?').all(`qa-api-${STAMP}-%`);
  for (const { team_id } of users) db.prepare('DELETE FROM referrals WHERE team_id = ?').run(team_id);
  for (const { team_id } of users) db.prepare('UPDATE teams SET lead_id = NULL WHERE id = ?').run(team_id);
  for (const { id } of users) db.prepare('DELETE FROM users WHERE id = ?').run(id);
  for (const { team_id } of users) db.prepare('DELETE FROM teams WHERE id = ?').run(team_id);
}

async function main() {
  let passed = 0;
  try {
    for (const { name, run } of tests) {
      try {
        await run();
        passed += 1;
        console.log(`PASS  ${name}`);
      } catch (error) {
        console.log(`FAIL  ${name}\n      ${error.message}`);
      }
    }
  } finally {
    removeAccounts();
    db.close();
  }
  console.log(`\n${passed}/${tests.length} passed`);
  if (passed !== tests.length) process.exitCode = 1;
}

main();
