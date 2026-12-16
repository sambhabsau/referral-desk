// Signs login tokens, and checks them on protected routes.
const jwt = require('jsonwebtoken');
const db = require('../db');
const { unauthorized } = require('../errors');

// The default keeps the demo setup-free. Set JWT_SECRET for anything real.
const SECRET = process.env.JWT_SECRET || 'sprint-zero-dev-secret';

const findUser = db.prepare('SELECT id, email, created_at, team_id FROM users WHERE id = ?');

function createToken(userId) {
  return jwt.sign({ sub: userId }, SECRET, { algorithm: 'HS256', expiresIn: '7d' });
}

// Puts the signed-in user on req.user and their team on req.teamId, or responds 401.
function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme.toLowerCase() !== 'bearer' || !token) throw unauthorized();

  let userId;
  try {
    userId = jwt.verify(token, SECRET, { algorithms: ['HS256'] }).sub;
  } catch {
    throw unauthorized();
  }

  const found = findUser.get(String(userId));
  if (!found) throw unauthorized(); // the account no longer exists
  const { team_id, ...user } = found;
  req.user = user;
  req.teamId = team_id;
  next();
}

module.exports = { createToken, requireAuth };
