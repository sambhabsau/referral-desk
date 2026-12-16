// Tells the add page whether AI extraction can be used.
const express = require('express');
const { isAiAvailable } = require('../ai');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  res.json({ ai_available: await isAiAvailable() });
});

module.exports = router;
