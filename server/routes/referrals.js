// The core loop: add a referral, review it, fill gaps, mark it ready.
const express = require('express');
const { FIELDS, cleanValue, isRealDate } = require('../extract');
const { ApiError, invalid } = require('../errors');
const { requireAuth } = require('../middleware/auth');
const { readText, readFile } = require('../read-document');
const store = require('../referrals');
const { getTeam } = require('../teams');

const router = express.Router();
router.use(requireAuth);

// Loads the referral named in the URL. Another team's looks like it isn't there.
function loadRow(req) {
  const row = store.findRow(req.teamId, req.params.id);
  if (!row) throw new ApiError(404, 'not_found', 'Referral not found.');
  return row;
}

const isBlank = (value) => typeof value !== 'string' || value.trim() === '';

// Picks the editable fields out of a request body, cleaned and checked.
function readChanges(body) {
  const changes = {};
  for (const field of FIELDS) {
    const value = body[field];
    if (value === undefined) continue; // not sent: leave unchanged
    if (value !== null && typeof value !== 'string') {
      throw invalid(`${field} must be text or null.`);
    }
    changes[field] = value === null ? null : cleanValue(field, value);
  }
  if (changes.date_of_birth && !isRealDate(changes.date_of_birth)) {
    throw invalid('date_of_birth must be a real date in the form YYYY-MM-DD.');
  }
  return changes;
}

const MAX_TEXT_LENGTH = 1_000_000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

// The first bytes of a real file of each type, so a renamed file is caught.
const FILE_SIGNATURES = {
  'application/pdf': '25504446', // %PDF
  'image/png': '89504e47',
  'image/jpeg': 'ffd8ff',
};

// Checks an uploaded PDF or scan and returns its bytes.
function readUpload(file) {
  const signature = Object.hasOwn(FILE_SIGNATURES, file?.media_type) && FILE_SIGNATURES[file.media_type];
  if (!signature) throw invalid('The file must be a PDF, PNG or JPEG.');
  if (isBlank(file.data)) throw invalid('document_file.data is required.');
  const data = Buffer.from(file.data, 'base64');
  if (data.length > MAX_FILE_BYTES) throw invalid('The file is too large. The limit is 5 MB.');
  if (!data.toString('hex', 0, 4).startsWith(signature)) {
    throw invalid('The file does not look like a valid PDF, PNG or JPEG.');
  }
  return data;
}

router.get('/', (req, res) => {
  res.json({ referrals: store.listReferrals(req.teamId) });
});

router.get('/:id', (req, res) => {
  res.json(store.toReferral(loadRow(req)));
});

// The original PDF or scan, for showing beside the details.
router.get('/:id/file', (req, res) => {
  const row = loadRow(req);
  const data = store.findFile(row.id);
  if (!data) throw new ApiError(404, 'not_found', 'This referral has no file.');
  res.set('X-Content-Type-Options', 'nosniff').type(row.document_type).send(data);
});

router.post('/', async (req, res) => {
  const { document_name: name, document_text: text, document_file: file } = req.body;
  if (isBlank(name)) throw invalid('document_name is required.');

  let document;
  let reading;
  if (file) {
    if (!isBlank(text)) throw invalid('Send document_text or document_file, not both.');
    const data = readUpload(file);
    document = { name, type: file.media_type, data };
    reading = await readFile({ media_type: file.media_type, data: data.toString('base64') });
  } else {
    if (isBlank(text)) throw invalid('document_text or document_file is required.');
    if (text.length > MAX_TEXT_LENGTH) throw invalid('The text is too long. The limit is 1,000,000 characters.');
    document = { name, type: 'text/plain', text };
    reading = await readText(text);
  }

  const row = store.createReferral(req.user.id, document, reading);
  res.status(201).json(store.toReferral(row));
});

router.put('/:id', (req, res) => {
  const row = loadRow(req);
  res.json(store.toReferral(store.saveRow(row, readChanges(req.body))));
});

router.put('/:id/owner', (req, res) => {
  const row = loadRow(req);
  const { owner_id } = req.body;
  const isMember = getTeam(req.teamId).members.some((member) => member.id === owner_id);
  if (owner_id !== null && !isMember) throw invalid('owner_id must be someone on your team, or null.');
  res.json(store.toReferral(store.saveRow(row, { owner_id })));
});

router.post('/:id/ready', (req, res) => {
  let row = loadRow(req);
  if (store.missingFields(row).length > 0) {
    throw new ApiError(
      409, 'missing_information', 'This referral still has missing information.'
    );
  }
  if (!row.ready_at) row = store.saveRow(row, { ready_at: new Date().toISOString() });
  res.json(store.toReferral(row));
});

router.delete('/:id', (req, res) => {
  const row = loadRow(req);
  store.deleteReferral(req.teamId, row.id);
  res.status(204).end();
});

module.exports = router;
