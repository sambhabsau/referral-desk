// Sign up, log in, and check the current session.
const { randomUUID } = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { ApiError, invalid } = require('../errors');
const { createToken, requireAuth } = require('../middleware/auth');
const { createUser } = require('../teams');

const router = express.Router();

// Reads email and password from the body. Emails are trimmed and lower-cased.
function readCredentials(req) {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw invalid('Enter an email and a password.');
  }
  return { email: email.trim().toLowerCase(), password };
}

// Builds the response for signup and login. Never includes the password hash.
function session(user) {
  return {
    access_token: createToken(user.id),
    user: { id: user.id, email: user.email, created_at: user.created_at },
  };
}

router.post('/signup', async (req, res) => {
  const { email, password } = readCredentials(req);
  if (!email.includes('@')) throw invalid('Enter a valid email address.');
  if (password.length < 8) throw invalid('Password must be at least 8 characters.');

  const user = {
    id: randomUUID(),
    email,
    password_hash: await bcrypt.hash(password, 10),
    created_at: new Date().toISOString(),
  };

  try {
    createUser(user);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      throw new ApiError(409, 'email_taken', 'An account with this email already exists.');
    }
    throw err;
  }

  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = readCredentials(req);
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new ApiError(401, 'invalid_credentials', 'Incorrect email or password.');
  }
  res.json(session(user));
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
