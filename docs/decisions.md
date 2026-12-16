# Decisions

_Sprint Zero build compared to Tennr. Level: MVP._

## Why this document exists

We built Referral Desk, a small referral intake tool, and compared it with Tennr, a large AI platform for healthcare administration. Tennr covers the whole path from fax to booked patient. We kept the one flow that shows the idea working: a referral comes in, its details are extracted, gaps are flagged, and a coordinator marks it ready to schedule. Everything else was cut or simplified, and this page says why.

## Scope decisions

### Paste or upload text instead of a universal inbox

- **Reference does:** Collects referrals from eFax, email, e-portal, and e-prescribe.
- **We chose to:** Let the coordinator paste text or choose a file.
- **Reason:** The core loop starts once a document is in. Fax and email connections need outside accounts, which an MVP on local data avoids.

### Optional AI extraction, with label matching as the backup

- **Reference does:** Uses AI to read messy, scanned documents.
- **We chose to:** Use Claude to read letters, PDFs, and scans when the app has a Claude API sign-in, and match labels such as "Member ID:" in plain text when it does not. Added after the first build.
- **Reason:** The core loop must still run with no account or keys, which is the promise of local data. The page always says which way was used.

### Status filters instead of intelligent triage

- **Reference does:** Ranks orders by clinical and operational urgency.
- **We chose to:** Show three statuses and let the coordinator filter by them.
- **Reason:** The core loop needs to show where a referral stands, not which comes first.

### A ready status instead of a scheduling handoff

- **Reference does:** Moves completed referrals on to scheduling.
- **We chose to:** End at "Ready to schedule".
- **Reason:** That is where the core loop ends.

### No document classification

- **Reference does:** Sorts document types and splits documents covering several patients.
- **We chose to:** Treat each document as one referral for one patient.
- **Reason:** One document, one patient is enough to prove the core loop at MVP level.

### No patient matching

- **Reference does:** Links a referral to an existing patient record.
- **We chose to:** Keep patient details on the referral itself.
- **Reason:** There is no patient database in an MVP to match against.

### No configurable workflows

- **Reference does:** Adapts steps to each organisation's process and staffing.
- **We chose to:** Offer one fixed flow for everyone.
- **Reason:** The MVP proves one core loop.

### A drafted message instead of automatic outreach

- **Reference does:** Contacts patients, payers, and providers automatically.
- **We chose to:** Draft a message to the referring office listing what is missing, which the coordinator edits, copies, and sends themselves. Added after the first build.
- **Reason:** It removes the next manual step after the core loop flags a gap. Sending it would need outside services. The draft names only the patient and procedure, to keep personal details to a minimum.

### No records retrieval

- **Reference does:** Fetches missing records from health information exchanges.
- **We chose to:** Have the coordinator type details in.
- **Reason:** Exchange access needs agreements and credentials well beyond an MVP.

### No eligibility or benefits check

- **Reference does:** Confirms coverage and patient cost share.
- **We chose to:** Record the payer and member ID without checking them.
- **Reason:** The core loop extracts insurance details; it does not verify them.

### No qualification review

- **Reference does:** Compares documents with payer criteria.
- **We chose to:** Check only that the nine details are present.
- **Reason:** Payer rules are a product in themselves and not part of the core loop.

### No prior authorization

- **Reference does:** Prepares and submits authorization requests.
- **We chose to:** Leave it out.
- **Reason:** It happens after the core loop ends.

### No autopilot

- **Reference does:** Completes high-confidence work without staff.
- **We chose to:** Require a person to confirm every referral.
- **Reason:** The core loop specifies a coordinator review.

### No patient record system connection

- **Reference does:** Writes clean data into the provider's record system.
- **We chose to:** Store referrals in the app only.
- **Reason:** Each connection needs a vendor account, which an MVP on local data avoids.

### One shared team list, joined with a code

- **Reference does:** Serves large departments with many staff.
- **We chose to:** Put every account in one team that shares a referral list, and give each referral one owner. People join with an invite code. Added after the first build.
- **Reason:** It lets colleagues cover for each other. Emailed invitations would need an outside service. The owner shows who is handling a referral but does not limit who can edit it, because covering for someone is the point.

### No referring provider portal

- **Reference does:** Lets referring offices send and track orders.
- **We chose to:** Serve the receiving coordinator only.
- **Reason:** The core loop has one kind of user.

## Technical decisions

### Stack: node-react with local data

- **We chose:** A React (Vite) frontend, an Express backend, and a local SQLite file, with login and sessions handled by our own backend.
- **Reason:** It is the Sprint Zero default and runs with no account, keys, or settings file.

### Project type: web-app

- **We chose:** Screens plus an API.
- **Reason:** The coordinator's review is visual. They compare the document with the extracted details.

### Testing: Playwright via MCP

- **We chose:** Playwright driven by the QA sub-agent through the Playwright MCP.
- **Reason:** Browser-driven tests catch the real user journey, including sign-up, login, and logout.

### Build level: MVP

- **We chose:** MVP.
- **Reason:** The goal is to show the idea working with real accounts and saved data. Extra polish for daily users belongs to the Prod level.

### Log out lands on the log-in page

- **We chose:** To send people to the log-in page after logging out, not the marketing page.
- **Reason:** The frontend and QA agent instructions disagreed on this. The log-in page makes it clear the session has ended.

### No invented endorsements on the landing page

- **We chose:** To label the company names on the landing page as fictional examples, and to make no privacy or compliance claims.
- **Reason:** In healthcare, a false "trusted by" line or compliance claim could mislead someone who sees the demo.

### Placeholder answers count as missing

- **We chose:** To treat entries such as "N/A", "TBD" or "pending, see card" as missing, whether they come from the document or are typed in. A phone number, member ID, diagnosis code or NPI with no digits in it also counts as missing. Widened after the accuracy check found notes being accepted as details.
- **Reason:** Otherwise a coordinator could mark a referral ready to schedule without a detail it needs. The rule may occasionally reject a real value that starts with a word such as "pending", but the gap is then visible and can be filled in.

### AI model: Claude Opus 5.5

- **We chose:** Claude Opus 5.5 through the Claude API, with automatic fallback to another Claude model if a safety check wrongly declines a medical document.
- **Reason:** A wrong member ID or diagnosis code costs more than a slower read. A smaller, cheaper model may do as well, but that should be tested on real examples first.

### A gap is better than a guess

- **We chose:** To tell the AI to leave out anything the document does not state, and to discard numbers and codes that do not appear in the text. The original file is kept and shown beside the details.
- **Reason:** The coordinator chases gaps, but a believable wrong number could slip through review. PDFs and scans have no text to check against, so review matters most there.

### An accuracy check that counts wrong and missed details separately

- **We chose:** To score extraction on made-up referrals with known answers, at first 24: 16 text and 8 PDFs or scans. It is a command to run, not a screen in the app. Added after the first build.
- **Reason:** A missed detail gets chased, but a wrong one can slip through, so a single accuracy score would hide the risk that matters. The samples are few and invented, so a good result does not prove accuracy on real referrals.
- **First result (16 December 2026):** Claude Opus 5.5 read all 24 samples once, for about $0.28. It got no details wrong and made none up. It found 188 of 191, and left 3 blank. All 3 were dates of birth such as 02/08/1951, which could be read month first or day first.
- **After telling it that dates are month first:** it read every sample three times, for about $0.80. Again nothing was wrong or made up, and every date was right. It found 572 of 573 details, and left one NPI blank in one of its three reads.

### Harder samples, reported separately

- **We chose:** To add 12 harder samples, with their own rows in the report. Five use layouts we did not design: two US government forms, used twice each, and a message in HL7, a format record systems use. The other seven copy messy situations, such as crossed-out answers, a five-page packet, and another patient's page mixed in.
- **Reason:** Claude scored almost perfectly on the first 24, so they could not show whether a change helped. Separate rows keep the older results comparable.
- **Limit:** We filled in every sample ourselves, so they are still not the same as real referrals.
- **First result (16 December 2026):** Claude Opus 5.5 read all 12 once, for about $0.24. It got no details wrong and made none up. The app ended with 97 of 102 details. Claude left one blank, a member ID full of look-alike letters and digits. It read the other four correctly from the voicemail, but the app discarded them, as explained below. Label matching, which only reads text, found none of the 27 details in the three text samples.

### Numbers spoken in words are lost

- **We chose:** To leave this weakness in place for now, and to add a voicemail sample that shows it.
- **Reason:** The app discards any number that does not appear in the text. That stops made-up numbers, but "three one two" does not match "312", so a transcript loses its phone number, member ID, diagnosis code and NPI even when Claude works them out. The coordinator sees the gaps and can fill them in.

### Referrals follow a person who was working alone

- **We chose:** To move a person's referrals into the team they join if they were alone, and to leave them behind if others still share the old list. The page says which will happen before they join.
- **Reason:** Otherwise someone joining a team would lose sight of their own work, or take a whole team's list with them.

### One team lead

- **We chose:** To let only a team's lead remove people and change the invite code. The lead is whoever started the team. If they leave, the member with the oldest account takes over. Removing someone changes the code too.
- **Reason:** Without a lead, anyone who got hold of the code could join and remove everyone else. Without a new code, a removed person could simply rejoin.

## What we'd add next

1. **Try a cheaper model.** Run one on all 36 samples to see whether it does as well as Claude Opus 5.5.
2. **Required details by procedure or payer.** Make the checks match real rules.
3. **Eligibility check.** Confirm coverage through an outside service.
4. **Handing over the lead.** Let the lead choose who takes over, for example before a long absence.
5. **Numbers spoken in words.** Accept them from voicemail transcripts without letting made-up numbers through.
