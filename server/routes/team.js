// See your team, join or leave one, and, as its lead, manage it.
const express = require('express');
const { ApiError, invalid, forbidden } = require('../errors');
const { tidyInviteCode } = require('../invite-code');
const { requireAuth } = require('../middleware/auth');
const { getTeam, findTeamId, changeInviteCode, moveToTeam, leaveTeam, removeFromTeam } = require('../teams');

const router = express.Router();
router.use(requireAuth);

function requireLead(req) {
  if (getTeam(req.teamId).lead_id !== req.user.id) throw forbidden('Only the team lead can do this.');
}

router.get('/', (req, res) => {
  res.json(getTeam(req.teamId));
});

router.post('/join', (req, res) => {
  const { invite_code: code } = req.body;
  if (typeof code !== 'string' || code.trim() === '') throw invalid('Enter an invite code.');

  const teamId = findTeamId(tidyInviteCode(code));
  if (!teamId) throw new ApiError(404, 'team_not_found', 'No team has that invite code.');
  moveToTeam(req.user.id, teamId);
  res.json(getTeam(teamId));
});

router.post('/invite-code', (req, res) => {
  requireLead(req);
  changeInviteCode(req.teamId);
  res.json(getTeam(req.teamId));
});

// Removing yourself means leaving, which anyone can do.
router.delete('/members/:id', (req, res) => {
  const { id } = req.params;
  if (id === req.user.id) {
    if (getTeam(req.teamId).members.length === 1) throw invalid('You are the only person on this team.');
    leaveTeam(id);
  } else {
    requireLead(req);
    const isMember = getTeam(req.teamId).members.some((member) => member.id === id);
    if (!isMember) throw new ApiError(404, 'not_found', 'That person is not on your team.');
    removeFromTeam(id, req.teamId);
  }
  res.status(204).end();
});

module.exports = router;
