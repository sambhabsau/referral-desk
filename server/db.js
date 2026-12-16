// Opens the SQLite file and creates the tables if they do not exist yet.
// Both the server and the seed script load this, so there is no setup step.
const path = require('path');
const Database = require('better-sqlite3');
const { randomUUID } = require('crypto');
const { newInviteCode } = require('./invite-code');

const db = new Database(path.join(__dirname, 'data.db'));

// WAL lets the seed script write while the server is running.
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS teams (
    id          TEXT PRIMARY KEY,
    invite_code TEXT NOT NULL UNIQUE,
    created_at  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS referrals (
    id                 TEXT PRIMARY KEY,
    user_id            TEXT NOT NULL REFERENCES users(id),
    document_name      TEXT NOT NULL,
    document_text      TEXT NOT NULL,
    patient_name       TEXT,
    date_of_birth      TEXT,
    patient_phone      TEXT,
    payer              TEXT,
    member_id          TEXT,
    diagnosis_code     TEXT,
    procedure_ordered  TEXT,
    referring_provider TEXT,
    referring_npi      TEXT,
    ready_at           TEXT,
    created_at         TEXT NOT NULL,
    updated_at         TEXT NOT NULL
  );
`);

// The original PDF or scan, for referrals that were not added as text.
db.exec(`
  CREATE TABLE IF NOT EXISTS referral_files (
    referral_id TEXT PRIMARY KEY REFERENCES referrals(id) ON DELETE CASCADE,
    data        BLOB NOT NULL
  );
`);

// Adds a column that came after the first version, unless it is already there.
function addColumn(table, name, type) {
  const exists = db.pragma(`table_info(${table})`).some((column) => column.name === name);
  if (!exists) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
}

// Accounts made before teams existed each get a team of their own, and own the
// referrals they added.
function addMissingTeams() {
  for (const { id } of db.prepare('SELECT id FROM users WHERE team_id IS NULL').all()) {
    const teamId = randomUUID();
    db.prepare('INSERT INTO teams (id, invite_code, created_at) VALUES (?, ?, ?)')
      .run(teamId, newInviteCode(), new Date().toISOString());
    db.prepare('UPDATE users SET team_id = ? WHERE id = ?').run(teamId, id);
    db.prepare('UPDATE referrals SET team_id = ?, owner_id = user_id WHERE user_id = ?').run(teamId, id);
  }
}

// Teams made before there were team leads are led by their oldest account.
function addMissingLeads() {
  db.exec(`UPDATE teams SET lead_id =
    (SELECT id FROM users WHERE team_id = teams.id ORDER BY created_at, rowid LIMIT 1)
    WHERE lead_id IS NULL`);
}

// One transaction, so an update is never left half done.
db.transaction(() => {
  addColumn('referrals', 'document_type', "TEXT NOT NULL DEFAULT 'text/plain'");
  addColumn('referrals', 'extracted_by', "TEXT NOT NULL DEFAULT 'labels'");
  addColumn('users', 'team_id', 'TEXT REFERENCES teams(id)');
  addColumn('referrals', 'team_id', 'TEXT REFERENCES teams(id)'); // whose list it is on
  addColumn('referrals', 'owner_id', 'TEXT REFERENCES users(id)'); // null: no owner
  addColumn('teams', 'lead_id', 'TEXT REFERENCES users(id)');
  addMissingTeams();
  addMissingLeads();
  db.exec('CREATE INDEX IF NOT EXISTS referrals_by_team ON referrals (team_id, created_at)');
}).immediate();

module.exports = db;
