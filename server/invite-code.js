// Invite codes look like K7QM-4TXP. Whoever has a team's code can join it.
const { randomInt } = require('crypto');

// No 0, O, 1, I or L, which are easy to mix up when read aloud.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const withDash = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;

function newInviteCode() {
  return withDash(Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join(''));
}

// Tidies a typed code, so that "k7qm 4txp" works too.
function tidyInviteCode(text) {
  return withDash(text.toUpperCase().replace(/[^A-Z0-9]/g, ''));
}

module.exports = { newInviteCode, tidyInviteCode };
