# Referral Desk

Referral Desk turns a messy medical referral into a complete one. It reads the document, pulls out the nine details a clinic needs, and flags whatever is missing before anyone tries to book the patient.

<p>
<a href="https://youtu.be/Zot4D07wGQ8"><img src="https://img.youtube.com/vi/Zot4D07wGQ8/maxresdefault.jpg" alt="Watch Referral Desk: a 3-minute demo, on YouTube" width="49%"></a>
<a href="https://youtu.be/Pqo7Zt1xvko"><img src="https://img.youtube.com/vi/Pqo7Zt1xvko/maxresdefault.jpg" alt="Watch Referral Desk: a technical walkthrough, on YouTube" width="49%"></a>
</p>

**[Watch Referral Desk: a 3-minute demo](https://youtu.be/Zot4D07wGQ8)** to see it working.

**[Watch Referral Desk: a technical walkthrough](https://youtu.be/Pqo7Zt1xvko)** (10 minutes) for how it works inside, how it was tested, and what a real clinic would need.

All patients, clinics and insurers in this project are made up. It is a demo, so do not enter real patient information.

![A handwritten form with crossed-out answers, beside the corrected details the app read from it](demo/screenshots/corrected-handwriting.png)

## The problem

When a doctor refers a patient to a specialist, the paperwork often arrives as a fax or a scan. An intake coordinator retypes it, notices that something like the insurance number is missing, and calls the other office to ask. The patient waits until that is done.

## What it does

1. **Takes in a referral** as pasted text, a PDF or a scan.
2. **Finds nine details**, including the patient, the insurance, the procedure and the referring doctor.
3. **Flags what is missing** and drafts a message asking the referring office for it.
4. **Keeps a person in charge.** The original sits beside the details, and a referral with gaps cannot be marked ready to schedule.

A team shares one list, so colleagues can see who is handling what and cover for each other.

In the referral below, the first page belongs to a different patient and the member ID is "not on file". The app picks out the right patient and leaves the gap for someone to fill.

![A referral flagged as needing information because the member ID is missing](demo/screenshots/missing-detail.png)

## How accurate is it?

I tested it on 36 made-up referrals with known answers, including handwriting, faxes, a five-page packet and a voicemail transcript. I counted blank details separately from wrong ones, because a gap gets noticed and a wrong insurance number might not.

| Samples | Reads | Found | Left blank | Wrong or made up |
|---|---|---|---|---|
| First 24 | 3 each | 572 of 573 | 1 | 0 |
| 12 harder ones | 1 each | 97 of 102 | 5 | 0 |

The first row is from after one fix: an earlier run left three ambiguous birth dates blank, until Claude was told that dates are month first.

Every sample was invented for this test, so these results do not prove accuracy on real referrals. You can see [every sample and its right answers](server/accuracy/CASES.md).

Four of the five blanks in the harder set came from the voicemail, where the numbers were spoken in words. Claude read them correctly, but the app discards any number that does not appear in the text. That rule guards against made-up numbers, and this is its cost.

## How it works

```mermaid
flowchart LR
    A[Pasted text, PDF or scan] --> B[Express API]
    B --> C[Claude reads nine details]
    C --> D[Checks and clean-up]
    D --> E[(SQLite)]
    E --> F[React screen: details beside the original]
    F --> G[A person confirms]
```

- **One AI call, not an agent.** The steps are always the same, so ordinary code runs them and Claude only does the reading.
- **Gaps instead of guesses.** Claude is told to leave out anything it cannot read with confidence. For pasted text, the app also discards any phone number, ID or code that is not in the document.
- **It works without AI.** With no Claude sign-in, the app finds details in plain text by their labels, such as "Member ID:".

It is built with React, Vite, Tailwind, Express, SQLite and the Claude API.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer. No account or keys are needed to try it with text.

In one terminal:

```bash
cd server
npm install
node seed.js
node index.js
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 and log in with `maya.torres@lakesidegi.example` and `correct-horse-9`. Click **Add referral** and try one of the samples.

To read PDFs and scans, turn on AI extraction by following [the server guide](server/README.md#turn-on-ai-extraction-optional). It needs a Claude API account and costs about 1 to 2 cents a document. Then try the two files in [`demo/`](demo/).

## How it was built

I built this with Claude Code, using [Sprint Zero](https://github.com/hamzafarooq/multi-agent-course/tree/main/Full_Stack_Projects/Sprint_Zero), a kit from the Forward Deployed Engineering Bootcamp. Sprint Zero runs a small team of AI agents: a tech lead, a front-end and a back-end engineer working in parallel, and a tester. They build to one shared [API contract](docs/api-contract.md).

I chose the product and the scope, and decided what to build at each step, including the accuracy check. AI agents wrote the code. The reference was [Tennr](https://www.tennr.com), a company that automates referrals. This project is not connected to it.

The specs are in `docs/`:

- [Scope](docs/scope.md): the one workflow to get right
- [Reference brief](docs/reference-brief.md): what Tennr does
- [PRD](docs/prd.md): the problem, users and goals
- [User stories](docs/user-stories.md): what each person needs, and how to tell it works
- [API contract](docs/api-contract.md): how the front end and back end talk
- [Decisions](docs/decisions.md): what was left out, and why. Start here if you want the thinking behind it.

## What it doesn't do yet

It is a prototype. Before a clinic could use it, it would need:

- a trial with people who do this job, on documents like the ones they receive
- security and privacy work for real patient data
- insurance eligibility checks
- a connection to the clinic's record system
- rules for which details each procedure or insurer requires

## What's in here

- `client/`: the screens
- `server/`: the API, the AI extraction and the tests. [Its README](server/README.md) covers each file.
- `server/accuracy/`: the accuracy check
- `docs/`: the specs
- `demo/`: two documents to try, and screenshots
- `.claude/` and `CLAUDE.md`: Sprint Zero's agents and instructions, unchanged

## Credits and license

Sprint Zero was built by [Yousuf Alvi](https://github.com/yousuf-alvi) and [Hamza Farooq](https://www.linkedin.com/in/hamzafarooq/). This project keeps its [MIT license](LICENSE). Four accuracy samples are filled in on blank US government forms. Here are [the forms' sources](server/accuracy/blank-forms/SOURCES.md).
