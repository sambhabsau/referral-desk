// A stand-in for the Claude API, so the AI path can be tested without a key,
// cost or network. Its answers are fixed: it tests our code, not Claude.
// To try the whole app against it, run `node tests/fake-claude.js`, then start
// the server with ANTHROPIC_BASE_URL=http://localhost:3999 ANTHROPIC_API_KEY=fake
const http = require('http');

const LETTER_ANSWER = {
  patient_name: 'Eleanor Vance',
  date_of_birth: '1966-03-04',
  patient_phone: '312-555-0173',
  payer: 'Marrowbone Health Plan',
  member_id: 'MHP-0000001', // not in the letter, so the app must throw it away
  diagnosis_code: 'K62.5',
  procedure_ordered: 'Colonoscopy',
  referring_provider: 'Dr. Owen Castellan',
  referring_npi: '9000000055',
};

const SCAN_ANSWER = { ...LETTER_ANSWER, date_of_birth: '1966-02-30', member_id: 'N/A' };

const fixedAnswer = (document) => (document.type === 'text' ? LETTER_ANSWER : SCAN_ANSWER);

function reply(body, answerFor) {
  const [document] = body.messages[0].content;
  const text = document.text ?? '';
  if (text.includes('[server error]')) return [500, { type: 'error', error: { type: 'api_error', message: 'Fake failure' } }];

  let stop_reason = 'end_turn';
  let answer = JSON.stringify(answerFor(document));
  if (text.includes('[refusal]')) [stop_reason, answer] = ['refusal', ''];
  if (text.includes('[cut off]')) [stop_reason, answer] = ['max_tokens', answer.slice(0, 40)];

  return [200, {
    id: 'msg_fake', type: 'message', role: 'assistant', model: body.model, stop_reason,
    content: [{ type: 'thinking', thinking: '', signature: 'fake' }, { type: 'text', text: answer }],
    usage: { input_tokens: 1, output_tokens: 1 },
  }];
}

// Resolves to { server, requests }. `requests` records what the app sent. Pass
// `answerFor` to choose the answer for each document.
function startFakeClaude(port = 3999, answerFor = fixedAnswer) {
  const requests = [];
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const send = (status, data) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));

    if (req.method === 'GET') return send(200, { type: 'model', id: req.url.split('/').pop() });
    const body = JSON.parse(Buffer.concat(chunks));
    requests.push({ url: req.url, headers: req.headers, body });
    send(...reply(body, answerFor));
  });
  return new Promise((resolve) => server.listen(port, () => resolve({ server, requests })));
}

module.exports = { startFakeClaude };

if (require.main === module) {
  startFakeClaude().then(() => console.log('Fake Claude API running at http://localhost:3999'));
}
