// Turns the results of an accuracy check into a short report.
const { FIELDS } = require('../extract');
const { rightAnswers } = require('./score');

const MISTAKES = ['missed', 'wrong', 'made_up'];

const plain = (name) => name.replaceAll('_', ' ');
const show = (value) => (value === null ? '(blank)' : value.replaceAll('|', '/'));
const isText = (read) => read.file.endsWith('.txt');
const isHard = (read) => read.file.startsWith('hard-');
const resultsOf = (reads) => reads.flatMap((read) => Object.values(read.results));

function count(results) {
  const counts = { right: 0, blank: 0, missed: 0, wrong: 0, made_up: 0 };
  for (const result of results) counts[result] += 1;
  return counts;
}

function countsTable(rows) {
  return [
    '| | Found correctly | Missed | Wrong | Made up |',
    '|---|---|---|---|---|',
    ...rows.map(([name, results]) => {
      const { right, missed, wrong, made_up } = count(results);
      const stated = right + missed + wrong;
      const share = stated ? ` (${Math.floor((100 * right) / stated)}%)` : '';
      return `| ${name} | ${right} of ${stated}${share} | ${missed} | ${wrong} | ${made_up} |`;
    }),
  ];
}

function mistakeRow(read, field) {
  const found = read.details[field];
  const discarded = found === null && read.raw?.[field] ? `. The app discarded ${show(read.raw[field])}` : '';
  const right = rightAnswers(read, field).map(show).join(' or ');
  return `| ${read.file} | ${plain(field)} | ${plain(read.results[field])} | ${show(found)}${discarded} | ${right} |`;
}

// `reads` were answered and scored. `failures` gave nothing to score, so they
// are listed apart and never counted as mistakes.
function writeReport({ method, times, samples, reads, failures, cost }) {
  const total = count(resultsOf(reads));
  const perfect = reads.filter((read) => !Object.values(read.results).some((result) => MISTAKES.includes(result)));
  const mistakes = reads.flatMap((read) =>
    FIELDS.filter((field) => MISTAKES.includes(read.results[field])).map((field) => mistakeRow(read, field)));

  const lines = [
    '# Accuracy check', '',
    `Read by ${method}: ${samples} sample documents, ${times === 1 ? 'once' : `${times} times`} each.`, '',
    `- Wrong details: ${total.wrong + total.made_up} (${total.wrong} wrong, ${total.made_up} made up). These could slip through review.`,
    `- Missed details: ${total.missed}. These are left blank, so the coordinator chases them.`,
    `- Documents with no mistakes: ${perfect.length} of ${reads.length}.`,
  ];
  if (failures.length) lines.push(`- Not scored: ${failures.length}. The numbers here leave these out.`);
  if (cost) lines.push(`- Cost: about $${cost.total.toFixed(2)}, or $${cost.each.toFixed(3)} a document. Average time: ${cost.seconds.toFixed(1)} seconds.`);

  // The harder samples have their own rows, so the others can still be compared
  // with reports from before they were added.
  const kinds = [
    ['Text', reads.filter((read) => isText(read) && !isHard(read))],
    ['PDFs and scans', reads.filter((read) => !isText(read) && !isHard(read))],
    ['Harder text', reads.filter((read) => isText(read) && isHard(read))],
    ['Harder PDFs and scans', reads.filter((read) => !isText(read) && isHard(read))],
  ];
  lines.push('', '## By kind of document', '', ...countsTable(
    kinds.filter(([, found]) => found.length).map(([name, found]) => [name, resultsOf(found)])));
  lines.push('', '## By detail', '',
    ...countsTable(FIELDS.map((field) => [plain(field), reads.map((read) => read.results[field])])));

  lines.push('', '## Every mistake', '');
  if (mistakes.length) lines.push('| Document | Detail | Result | Found | Right answer |', '|---|---|---|---|---|', ...mistakes);
  else lines.push('None.');

  if (failures.length) {
    lines.push('', '## Not scored', '', '| Document | Why |', '|---|---|',
      ...failures.map((read) => `| ${read.file} | ${show(read.failure)} |`));
  }

  lines.push('', '## How far to trust this', '',
    'The samples are made up, and written to be tricky. They show which kinds of mistake to expect, not how often '
    + 'they will happen with your own referrals. A clean result on so few does not prove there will be no mistakes.', '');
  return lines.join('\n');
}

module.exports = { writeReport };
