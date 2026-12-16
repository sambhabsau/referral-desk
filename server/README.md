# Referral Desk server

The API behind Referral Desk. It takes in a referral document, extracts the patient and insurance details, flags what is missing, and tracks the referral until it is ready to schedule.

It uses Express and a local SQLite file. No account, keys, or `.env` file are needed, unless you want AI extraction.

## Run it

You need Node.js. From this folder:

1. `npm install`
2. `node seed.js` fills a demo team with seven sample referrals and prints its two logins.
3. `node index.js` starts the API at http://localhost:3001.

Demo logins: `maya.torres@lakesidegi.example` and `andre.wilkes@lakesidegi.example`, both with the password `correct-horse-9`. They share one referral list. To see both sides, log in as the second one in a private browser window.

You can run the seed again at any time, even while the server is running. It resets the demo team's referrals and leaves other teams alone.

## Turn on AI extraction (optional)

Without it, details are found by their labels in plain text. With it, Claude reads free-form letters, PDFs, and scans.

You need a Claude Console account with API credits, which is separate from a claude.ai account.

1. Either sign in with `ant auth login` (Anthropic's command-line tool), or copy `.env.example` to `.env` and add a key from https://platform.claude.com/keys/api-keys.
2. Restart the server. It prints whether AI extraction is on.

Each document you add is then sent to the Claude API and billed to that account.

## Check how accurate extraction is

This reads 36 made-up referrals with known answers and reports every mistake. It counts missed details, which the coordinator would chase, separately from wrong ones, which could slip through.

1. Look through `accuracy/CASES.md`, which shows each sample and its right answers. Correct any you disagree with in `accuracy/cases.js` or `accuracy/hard-cases.js`, then run `node accuracy/list-cases.js` to update the page.
2. `node accuracy/run.js --labels` scores label matching on the 19 text samples. It is free.
3. `node accuracy/run.js` scores Claude on all 36. AI extraction must be on, and each sample is a billed call. The first 24 cost about $0.28 to read once, and each report gives its own cost.
4. `node accuracy/run.js --only hard` scores only the 12 harder samples, for about $0.24.

Claude's answers can vary, so add `--times 3` to read each sample three times. Reports are saved in `accuracy/results/`.

The samples are invented, so a good result does not prove accuracy on real referrals. Run the check again after changing the model or the instructions in `ai.js`.

## Where things are

- `read-document.js` decides whether a document is read by AI or by labels. Start here.
- `ai.js` asks Claude to read a document. The instructions it gives are at the top.
- `extract.js` finds the nine details by their labels.
- `accuracy/` holds the accuracy check: the samples, their right answers, and the scoring. `make-scans.py` and `make-hard-scans.py` drew the scans, and you only need them to change one.
- `referrals.js` reads and writes referrals, and works out each one's status.
- `teams.js` creates teams, moves people between them, and keeps track of each team's lead. `invite-code.js` makes the codes.
- `routes/` holds the endpoints, as described in `docs/api-contract.md`.
- `middleware/auth.js` creates and checks login tokens.
- `db.js` creates the tables in `data.db`, and updates a file made by an earlier version.
- `seed-documents.js` holds the sample documents. All of it is made up.

## Tests

- `node tests/ai-extraction.test.js` tests AI extraction against a stand-in for the Claude API.
- `node tests/accuracy.test.js` tests the scoring in the accuracy check, against the same stand-in.
- `node tests/integration.test.js` tests the API. Start the server first. If AI extraction is on, this makes a few billed calls.

## Good to know

This is a demo. Do not enter real patient information.

Login tokens are signed with a built-in demo secret. Set the `JWT_SECRET` environment variable to use your own.

Keep the `.npmrc` file. Without it, `npm install` tries to compile `better-sqlite3` and fails on Windows machines that don't have Visual Studio.
