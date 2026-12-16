// Reads and writes referrals. Every query is limited to one team's rows.
const { randomUUID } = require('crypto');
const db = require('./db');
const { FIELDS } = require('./extract');

const COLUMNS = [
  'id', 'user_id', 'team_id', 'owner_id', 'document_name', 'document_type', 'document_text', 'extracted_by',
  ...FIELDS,
  'ready_at', 'created_at', 'updated_at',
];

const insertRow = db.prepare(
  `INSERT INTO referrals (${COLUMNS.join(', ')})
   VALUES (${COLUMNS.map((column) => '@' + column).join(', ')})`
);

const updateRow = db.prepare(
  `UPDATE referrals
   SET ${['owner_id', ...FIELDS, 'ready_at', 'updated_at'].map((c) => `${c} = @${c}`).join(', ')}
   WHERE id = @id AND team_id = @team_id`
);

// A referral with its owner's email, which is all that others see of the owner.
const SELECT = `SELECT referrals.*, owners.email AS owner_email
  FROM referrals LEFT JOIN users AS owners ON owners.id = referrals.owner_id`;

const insertFile = db.prepare('INSERT INTO referral_files (referral_id, data) VALUES (?, ?)');

function missingFields(row) {
  return FIELDS.filter((field) => row[field] === null);
}

// Turns a database row into the Referral object described in the contract.
// missing_fields and status are worked out here, never stored.
function toReferral(row) {
  const { user_id, team_id, owner_id, owner_email, ready_at, created_at, updated_at, ...rest } = row;
  const owner = owner_id && { id: owner_id, email: owner_email };
  const missing = missingFields(row);

  let status = 'ready_for_review';
  if (missing.length > 0) status = 'needs_info';
  else if (ready_at) status = 'ready_to_schedule';

  return { ...rest, owner, missing_fields: missing, status, ready_at, created_at, updated_at };
}

// Newest first. rowid settles ties between referrals saved at the same moment.
function listReferrals(teamId) {
  return db
    .prepare(`${SELECT} WHERE referrals.team_id = ? ORDER BY referrals.created_at DESC, referrals.rowid DESC`)
    .all(teamId)
    .map(toReferral);
}

// Returns the raw row, or undefined if it is not this team's referral.
function findRow(teamId, id) {
  return db.prepare(`${SELECT} WHERE referrals.id = ? AND referrals.team_id = ?`).get(id, teamId);
}

// Adds a referral to the user's team, with the user as its owner. `document` is
// { name, type, text, data }: text for typed referrals, data (the raw bytes) for
// PDFs and scans. `reading` is what read-document.js returns.
function createReferral(userId, document, reading, createdAt = new Date()) {
  const row = {
    id: randomUUID(),
    user_id: userId,
    team_id: db.prepare('SELECT team_id FROM users WHERE id = ?').get(userId).team_id,
    owner_id: userId,
    document_name: document.name,
    document_type: document.type,
    document_text: document.text ?? '',
    extracted_by: reading.extracted_by,
    ...reading.details,
    ready_at: null,
    created_at: createdAt.toISOString(),
    updated_at: createdAt.toISOString(),
  };
  // One transaction, so a referral is never saved without its file.
  db.transaction(() => {
    insertRow.run(row);
    if (document.data) insertFile.run(row.id, document.data);
  })();
  return findRow(row.team_id, row.id);
}

// Returns the original PDF or scan as bytes, or undefined for typed referrals.
function findFile(referralId) {
  return db.prepare('SELECT data FROM referral_files WHERE referral_id = ?').get(referralId)?.data;
}

// Saves changes to a row. A referral with anything missing cannot stay ready.
function saveRow(row, changes, updatedAt = new Date()) {
  const updated = { ...row, ...changes, updated_at: updatedAt.toISOString() };
  if (missingFields(updated).length > 0) updated.ready_at = null;
  updateRow.run(updated);
  return findRow(row.team_id, row.id);
}

function deleteReferral(teamId, id) {
  return db.prepare('DELETE FROM referrals WHERE id = ? AND team_id = ?').run(id, teamId);
}

module.exports = {
  missingFields, toReferral, listReferrals, findRow, createReferral, findFile, saveRow, deleteReferral,
};
