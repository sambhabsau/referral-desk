// Fills the demo team with sample referrals. Run it with: node seed.js
// Safe to run again at any time, even while the server is running. It replaces
// the demo team's referrals and leaves every other team alone.
const { randomUUID } = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('./db');
const { extractDetails } = require('./extract');
const documents = require('./seed-documents');
const { createReferral, saveRow, toReferral } = require('./referrals');
const { createUser, findTeamId, moveToTeam, setLead } = require('./teams');

const INVITE_CODE = 'DEMO-TEAM';
const EMAILS = ['maya.torres@lakesidegi.example', 'andre.wilkes@lakesidegi.example'];
const PASSWORD = 'correct-horse-9';

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);
const findUserId = (email) => db.prepare('SELECT id FROM users WHERE email = ?').get(email)?.id;

// Puts both demo coordinators in the demo team, with no referrals. Keeps their
// user ids on every run, so an open browser stays signed in.
function resetDemoTeam() {
  if (!findTeamId(INVITE_CODE)) {
    db.prepare('INSERT INTO teams (id, invite_code, created_at) VALUES (?, ?, ?)')
      .run(randomUUID(), INVITE_CODE, hoursAgo(24 * 7).toISOString());
  }
  const teamId = findTeamId(INVITE_CODE);
  const password_hash = bcrypt.hashSync(PASSWORD, 10);

  EMAILS.forEach((email, index) => {
    if (!findUserId(email)) {
      createUser({ id: randomUUID(), email, password_hash, created_at: hoursAgo(24 * (7 - index)).toISOString() });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(password_hash, email);
    moveToTeam(findUserId(email), teamId);
  });
  setLead(teamId, findUserId(EMAILS[0]));
  db.prepare('DELETE FROM referrals WHERE team_id = ?').run(teamId);
}

// One transaction: either the whole seed is saved or nothing changes.
const seed = db.transaction(() => {
  resetDemoTeam();
  return documents.map((doc) => {
    const document = { name: doc.name, type: 'text/plain', text: doc.text };
    const reading = { details: extractDetails(doc.text), extracted_by: 'labels' };
    const addedAt = hoursAgo(doc.hoursAgo);
    const row = createReferral(findUserId(EMAILS[0]), document, reading, addedAt);

    const readyAt = doc.readyHoursAgo ? hoursAgo(doc.readyHoursAgo) : null;
    const owner_id = doc.owner ? findUserId(doc.owner) : null;
    return toReferral(saveRow(row, { owner_id, ready_at: readyAt?.toISOString() ?? null }, readyAt ?? addedAt));
  });
});

const referrals = seed.immediate();
for (const r of referrals) console.log(`  ${r.status.padEnd(18)} ${r.document_name}`);
console.log(`Seeded ${referrals.length} referrals.\n`);
console.log('Demo logins, on the same team');
for (const email of EMAILS) console.log(`  Email:    ${email}`);
console.log(`  Password: ${PASSWORD}`);
db.close();
