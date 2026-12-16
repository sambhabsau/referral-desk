// Teams: the coordinators who share one referral list. Everyone is in exactly
// one team, and a new account starts in a team of its own, as its lead.
const { randomUUID } = require('crypto');
const db = require('./db');
const { newInviteCode } = require('./invite-code');

function addTeam() {
  const id = randomUUID();
  db.prepare('INSERT INTO teams (id, invite_code, created_at) VALUES (?, ?, ?)')
    .run(id, newInviteCode(), new Date().toISOString());
  return id;
}

function setLead(teamId, userId) {
  db.prepare('UPDATE teams SET lead_id = ? WHERE id = ?').run(userId, teamId);
}

// Creates an account and its team together. Fails if the email is taken.
const createUser = db.transaction((user) => {
  const teamId = addTeam();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, created_at, team_id)
     VALUES (@id, @email, @password_hash, @created_at, @team_id)`
  ).run({ ...user, team_id: teamId });
  setLead(teamId, user.id);
});

// Returns the Team object described in the contract.
function getTeam(teamId) {
  const team = db.prepare('SELECT invite_code, lead_id FROM teams WHERE id = ?').get(teamId);
  const members = db.prepare('SELECT id, email FROM users WHERE team_id = ? ORDER BY created_at, rowid').all(teamId);
  return { ...team, members };
}

// Returns the id of the team with this code, or undefined.
function findTeamId(inviteCode) {
  return db.prepare('SELECT id FROM teams WHERE invite_code = ?').get(inviteCode)?.id;
}

// The old code stops working at once.
function changeInviteCode(teamId) {
  db.prepare('UPDATE teams SET invite_code = ? WHERE id = ?').run(newInviteCode(), teamId);
}

// Moves a user to another team. Someone who was alone brings their referrals
// along. Otherwise the referrals stay with the team, and theirs lose their owner.
const moveToTeam = db.transaction((userId, newTeamId) => {
  const { team_id: oldTeamId } = db.prepare('SELECT team_id FROM users WHERE id = ?').get(userId);
  if (oldTeamId === newTeamId) return;

  const oldTeam = getTeam(oldTeamId);
  const others = oldTeam.members.filter((member) => member.id !== userId);
  db.prepare('UPDATE users SET team_id = ? WHERE id = ?').run(newTeamId, userId);
  if (others.length === 0) {
    db.prepare('UPDATE referrals SET team_id = ? WHERE team_id = ?').run(newTeamId, oldTeamId);
    db.prepare('DELETE FROM teams WHERE id = ?').run(oldTeamId);
  } else {
    db.prepare('UPDATE referrals SET owner_id = NULL WHERE team_id = ? AND owner_id = ?').run(oldTeamId, userId);
    if (oldTeam.lead_id === userId) setLead(oldTeamId, others[0].id);
  }
});

// Takes someone out of a shared team and gives them an empty one of their own.
const leaveTeam = db.transaction((userId) => {
  const teamId = addTeam();
  moveToTeam(userId, teamId);
  setLead(teamId, userId);
});

// Like leaving, but the code changes too, so they cannot use it to come back.
const removeFromTeam = db.transaction((userId, teamId) => {
  leaveTeam(userId);
  changeInviteCode(teamId);
});

module.exports = {
  setLead, createUser, getTeam, findTeamId, changeInviteCode, moveToTeam, leaveTeam, removeFromTeam,
};
