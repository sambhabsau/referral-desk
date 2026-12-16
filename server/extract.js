// Finds the nine required details in a referral document.
//
// It reads the text line by line looking for "Label: value". There is no AI
// here: a detail is found only if its label is one of those listed below.

const LABELS = {
  patient_name: ['Patient', 'Patient name', 'Name'],
  date_of_birth: ['Date of birth', 'DOB'],
  patient_phone: ['Patient phone', 'Phone'],
  payer: ['Payer', 'Insurance', 'Insurance plan'],
  member_id: ['Member ID', 'Policy number', 'Insurance ID'],
  diagnosis_code: ['Diagnosis code', 'Diagnosis', 'ICD-10'],
  procedure_ordered: ['Procedure ordered', 'Procedure', 'Order'],
  referring_provider: ['Referring provider', 'Referred by'],
  referring_npi: ['Referring provider NPI', 'Referring NPI', 'Provider NPI', 'NPI'],
};

// The nine field names, in the order the contract lists them.
const FIELDS = Object.keys(LABELS);

// Answers that really mean "we don't have this". The first list must match in
// full. The second also matches longer notes, such as "pending, see card".
const PLACEHOLDERS = ['', '-', 'na'];
const PLACEHOLDER_START =
  /^(n\/a|none|unknown|not provided|not available|tbd|tbc|to be determined|to be confirmed|to follow|pending|awaiting)\b/i;

// These always contain a digit, so "will call back" cannot be a phone number.
const FIELDS_WITH_DIGITS = ['patient_phone', 'member_id', 'diagnosis_code', 'referring_npi'];

// Lower-case label -> field name, e.g. "dob" -> "date_of_birth".
const FIELD_BY_LABEL = new Map();
for (const field of FIELDS) {
  for (const label of LABELS[field]) FIELD_BY_LABEL.set(label.toLowerCase(), field);
}

// Trims a value. Returns null if it does not really give the detail.
function cleanValue(field, value) {
  const trimmed = value.trim();
  if (PLACEHOLDERS.includes(trimmed.toLowerCase()) || PLACEHOLDER_START.test(trimmed)) return null;
  if (FIELDS_WITH_DIGITS.includes(field) && !/\d/.test(trimmed)) return null;
  return trimmed;
}

// True only for YYYY-MM-DD dates that exist (so not 2026-02-30).
function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

// Turns MM/DD/YYYY, M/D/YYYY or YYYY-MM-DD into YYYY-MM-DD, or null.
function parseDate(text) {
  const us = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = us ? `${us[3]}-${us[1].padStart(2, '0')}-${us[2].padStart(2, '0')}` : text;
  return isRealDate(iso) ? iso : null;
}

// Returns an object with all nine fields; the ones not found are null.
function extractDetails(documentText) {
  const details = Object.fromEntries(FIELDS.map((field) => [field, null]));

  for (const line of documentText.split(/\r\n|\r|\n/)) {
    // Split on the first colon only, so values may contain colons.
    const colon = line.indexOf(':');
    if (colon === -1) continue;

    const field = FIELD_BY_LABEL.get(line.slice(0, colon).trim().toLowerCase());
    if (!field || details[field] !== null) continue; // first usable value wins

    let value = cleanValue(field, line.slice(colon + 1));
    if (value && field === 'date_of_birth') value = parseDate(value);
    details[field] = value;
  }

  return details;
}

module.exports = { FIELDS, extractDetails, cleanValue, isRealDate };
