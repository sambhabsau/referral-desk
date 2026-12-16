// Writes CASES.md, a readable copy of every sample and its right answers. Run it
// after changing cases.js or a document:  node accuracy/list-cases.js
const fs = require('fs');
const path = require('path');
const { FIELDS } = require('../extract');
const samples = require('./cases');
const { rightAnswers } = require('./score');

const plain = (field) => field.replaceAll('_', ' ');

function showDocument({ file, tests }) {
  if (file.endsWith('.pdf')) return `[Open the PDF](documents/${file})`;
  if (!file.endsWith('.txt')) return `![${tests}](documents/${file})`;
  return `\`\`\`text\n${fs.readFileSync(path.join(__dirname, 'documents', file), 'utf8').trim()}\n\`\`\``;
}

function showAnswer(sample, field) {
  const right = rightAnswers(sample, field).map((value) => value ?? '(leave blank)').join(' or ');
  const traps = sample.traps?.[field];
  return `| ${plain(field)} | ${right}${traps ? `. Wrong if it mentions ${traps.join(' or ')}` : ''} |`;
}

const sections = samples.map((sample) => `## ${sample.file}

${sample.tests}.

${showDocument(sample)}

| Detail | Right answer |
|---|---|
${FIELDS.map((field) => showAnswer(sample, field)).join('\n')}
`);

const intro = `# Accuracy samples

These are the ${samples.length} made-up referrals used by the accuracy check, with the right answers for each.

For payer and procedure, an answer is right if it contains the words shown, because the wording can vary. Every other detail must match fully, ignoring punctuation and titles such as "Dr."

This page is written by \`list-cases.js\`. To change an answer, edit \`cases.js\` or \`hard-cases.js\` and run it again.

The last ${samples.filter(({ file }) => file.startsWith('hard-')).length} samples are the harder ones. Two blank forms they use are real government forms, listed in [blank-forms/SOURCES.md](blank-forms/SOURCES.md).
`;

fs.writeFileSync(path.join(__dirname, 'CASES.md'), [intro, ...sections].join('\n'));
console.log(`Wrote CASES.md with ${samples.length} samples.`);
