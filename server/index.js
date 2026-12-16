// Referral Desk API. Start it with: node index.js
require('./env'); // first, so every other file sees the settings
const express = require('express');
const cors = require('cors');
const { isAiAvailable } = require('./ai');
const { ApiError, invalid } = require('./errors');

const PORT = 3001;
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
// A 5 MB file grows to about 7 MB when sent inside JSON.
app.use(express.json({ limit: '8mb' }));

// Routes can rely on req.body being an object, even when nothing was sent.
app.use((req, res, next) => {
  req.body ??= {};
  if (Array.isArray(req.body)) throw invalid('The request body must be a JSON object.');
  next();
});

app.use('/auth', require('./routes/auth'));
app.use('/extraction', require('./routes/extraction'));
app.use('/team', require('./routes/team'));
app.use('/referrals', require('./routes/referrals'));

app.use(() => {
  throw new ApiError(404, 'not_found', 'No such endpoint.');
});

// Turns any error into { error, message }. Express needs all four arguments.
app.use((err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.code, message: err.message });
  }
  if (err.type === 'entity.too.large') {
    return res.status(400).json({ error: 'invalid_request', message: 'The request is too large. Files can be up to 5 MB.' });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(400).json({ error: 'invalid_request', message: 'The request could not be read. Send valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong. Please try again.' });
});

app.listen(PORT, async (err) => {
  if (err) {
    console.error(`Could not start on port ${PORT}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Referral Desk API running at http://localhost:${PORT}`);
  console.log(
    (await isAiAvailable())
      ? 'AI extraction is on. Documents are sent to the Claude API to be read.'
      : 'AI extraction is off, so details are found by their labels. See README.md to turn it on.'
  );
});
