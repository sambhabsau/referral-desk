// Compares the details found in a document with the right answers.
//
// Each of the nine details gets one result:
//   right    the correct value
//   blank    correctly left blank, because the document does not say
//   missed   left blank, though the document does say. Safe: someone chases it.
//   wrong    a different value from the document's. Dangerous.
//   made_up  a value, though the document does not say. Dangerous.
const { FIELDS } = require('../extract');

const squash = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// "Dr. Eleanor Vance" and "Vance, Eleanor, MD" are the same person.
const TITLES = ['dr', 'mr', 'mrs', 'ms', 'md', 'do', 'np', 'fnp', 'c', 'bc', 'pa'];
const nameWords = (text) =>
  text.toLowerCase().replace(/\./g, '').split(/[^\p{L}']+/u)
    .filter((word) => word && !TITLES.includes(word)).sort().join(' ');

const sameDate = (answer, right) => answer === right;
const sameName = (answer, right) => nameWords(answer) === nameWords(right);
const sameCode = (answer, right) => squash(answer) === squash(right);
const samePhone = (answer, right) => squash(answer).slice(-10) === squash(right);
const contains = (answer, right) => squash(answer).includes(squash(right));

// Names, dates, numbers and codes must match fully. Payer and procedure can be
// worded in several ways, so containing the key words is enough.
const IS_SAME = {
  patient_name: sameName,
  date_of_birth: sameDate,
  patient_phone: samePhone,
  payer: contains,
  member_id: sameCode,
  diagnosis_code: sameCode,
  procedure_ordered: contains,
  referring_provider: sameName,
  referring_npi: sameCode,
};

// The right answers for one detail, as a list. `null` means "leave it blank".
const rightAnswers = (sample, field) => [sample.expected[field] ?? null].flat();

function scoreDetail(field, answer, sample) {
  const accepted = rightAnswers(sample, field);
  const values = accepted.filter((right) => right !== null);

  if (answer === null) return accepted.includes(null) ? 'blank' : 'missed';
  if (values.length === 0) return 'made_up';

  const traps = sample.traps?.[field] ?? [];
  if (traps.some((trap) => contains(answer, trap))) return 'wrong';
  return values.some((right) => IS_SAME[field](answer, right)) ? 'right' : 'wrong';
}

// Returns { patient_name: 'right', member_id: 'missed', ... }
function scoreDocument(details, sample) {
  return Object.fromEntries(FIELDS.map((field) => [field, scoreDetail(field, details[field], sample)]));
}

module.exports = { rightAnswers, scoreDocument };
