// Checks how accurately details are found, using sample referrals with known
// answers. Run it from the server folder:
//
//   node accuracy/run.js --labels      label matching, on the text samples. Free.
//   node accuracy/run.js               Claude. One billed call per sample.
//   node accuracy/run.js --times 3     reads each sample three times
//   node accuracy/run.js --only hard   only samples with "hard" in the file name
//
// Saves a report to read and a JSON file with everything in accuracy/results/,
// or in another folder with --out.
require('../env');
const fs = require('fs');
const path = require('path');
const { parseArgs } = require('util');
const { isAiAvailable, readTextWithAi, readFileWithAi } = require('../ai');
const { extractDetails } = require('../extract');
const samples = require('./cases');
const { writeReport } = require('./report');
const { scoreDocument } = require('./score');

const AT_ONCE = 4; // documents sent to Claude at the same time
const PRICE = { input: 4, output: 20 }; // dollars per million tokens, Claude Opus 5.5
const MEDIA_TYPES = { '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg' };

const isText = (sample) => sample.file.endsWith('.txt');
const open = (sample, encoding) => fs.readFileSync(path.join(__dirname, 'documents', sample.file), encoding);

// Reads a sample with the same code as the app, and keeps the full response.
async function readWithClaude(sample) {
  const started = Date.now();
  let response;
  const keep = (value) => { response = value; };
  const read = {};
  try {
    read.details = isText(sample)
      ? await readTextWithAi(open(sample, 'utf8'), keep)
      : await readFileWithAi({ media_type: MEDIA_TYPES[path.extname(sample.file)], data: open(sample, 'base64') }, keep);
    read.raw = JSON.parse(response.content.findLast((block) => block.type === 'text').text);
  } catch (error) {
    read.failure = response ? error.message : `The call failed: ${error.message}`;
  }
  if (response) {
    const { model, stop_reason, usage } = response;
    Object.assign(read, { model, stop_reason, usage, seconds: (Date.now() - started) / 1000 });
  }
  return read;
}

async function readSample(sample, useLabels) {
  const read = useLabels ? { details: extractDetails(open(sample, 'utf8')) } : await readWithClaude(sample);
  if (!read.failure) read.results = scoreDocument(read.details, sample);
  return { ...sample, ...read };
}

// Reads every sample, a few at a time, and keeps them in order.
async function readAll(queue, useLabels) {
  const reads = [];
  let next = 0;
  async function worker() {
    while (next < queue.length) {
      const index = next++;
      reads[index] = await readSample(queue[index], useLabels);
      if (!useLabels) console.log(`  ${reads[index].failure ? 'failed' : 'read'}  ${queue[index].file}`);
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return reads;
}

function addUpCost(reads) {
  const calls = reads.filter((read) => read.usage);
  if (calls.length === 0) return null;
  const sum = (amount) => calls.reduce((total, call) => total + amount(call), 0);
  const total = sum(({ usage }) => usage.input_tokens * PRICE.input + usage.output_tokens * PRICE.output) / 1e6;
  return { total, each: total / calls.length, seconds: sum((call) => call.seconds) / calls.length };
}

async function main() {
  const { values: options } = parseArgs({
    options: {
      labels: { type: 'boolean', default: false },
      times: { type: 'string', default: '1' },
      only: { type: 'string', default: '' },
      out: { type: 'string', default: path.join(__dirname, 'results') },
    },
  });
  const times = Number(options.times);
  if (!Number.isInteger(times) || times < 1) throw new Error('--times must be a whole number, such as 3.');
  const chosen = samples.filter((sample) => sample.file.includes(options.only) && (isText(sample) || !options.labels));
  if (chosen.length === 0) throw new Error('No samples match.');
  if (!options.labels && !(await isAiAvailable())) {
    throw new Error('AI extraction is off. See "Turn on AI extraction" in server/README.md, or add --labels for the free check.');
  }

  const queue = Array.from({ length: times }, () => chosen).flat();
  if (!options.labels) console.log(`Sending ${queue.length} documents to Claude. Each one is a billed call.`);
  const everything = await readAll(queue, options.labels);

  const reads = everything.filter((read) => !read.failure);
  const failures = everything.filter((read) => read.failure);
  // More than one model here means that a fallback model answered some of them.
  const models = [...new Set(reads.map((read) => read.model))].join(' and ');
  const method = options.labels ? 'label matching' : `AI (${models || 'no answers'})`;
  const report = writeReport({ method, times, samples: chosen.length, reads, failures, cost: addUpCost(everything) });

  const stamp = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
  const saveAs = path.join(options.out, `${stamp}-${options.labels ? 'labels' : 'ai'}`);
  fs.mkdirSync(options.out, { recursive: true });
  fs.writeFileSync(`${saveAs}.md`, report);
  fs.writeFileSync(`${saveAs}.json`, JSON.stringify(everything, null, 2));
  console.log(`\n${report}\nSaved to ${saveAs}.md`);
  if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
