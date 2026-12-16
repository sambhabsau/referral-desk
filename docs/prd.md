# Referral Desk — PRD

_Built with Sprint Zero. Reference: Tennr. Level: MVP._

## 1. Problem statement

Specialist practices receive referrals as documents, often faxed, and often with details missing. An intake coordinator reads each one, re-types the patient and insurance details, and works out what is absent before anyone can book the patient. While that happens the patient waits, and some never get booked at all.

Referral Desk turns a referral document into a short list of details, shows exactly what is missing, and gives the coordinator one clear action when the referral is complete: mark it ready to schedule.

## 2. Goals

- Enable a coordinator to go from a referral document to extracted details in under 10 seconds.
- Enable a coordinator to see every missing detail on a referral without reading the document.
- Enable a coordinator to complete a referral with one missing detail and mark it ready to schedule in under one minute.
- Ensure no referral can be marked ready to schedule while a required detail is missing.

## 3. Non-goals

No exclusions were given during scoping. These things the reference does are out of scope at MVP level:

- Receiving referrals automatically by fax, email, or portal.
- Checking insurance eligibility, payer criteria, or prior authorization.
- Sending messages to patients, payers, or referring offices. Referral Desk drafts the request for missing details, and the coordinator sends it.
- Connecting to patient record systems or booking appointments.
- Roles beyond a single team lead, or limits on who can edit which referral.
- Handling real patient information. This is a demo with made-up data.

## 4. Users & use cases

Maya is an intake coordinator at a gastroenterology practice. A referral arrives for a colonoscopy. She pastes the text into Referral Desk, sees that every detail was found, compares it with the original document beside it, and marks it ready to schedule.

Later, a referral arrives with no member ID and no phone number. Referral Desk flags both. Maya calls the referring office, types in the two details, saves, and the referral moves to ready for review. She checks it and marks it ready to schedule.

At the end of the day Maya opens her referral list and filters it to those that still need information, so she knows who to call tomorrow.

Maya shares the list with her colleague Andre. Each referral has an owner, so they don't both chase the same one. When Andre is away, Maya filters the list to his referrals and takes over the urgent ones.

## 5. User stories

### Must-have

1. As a new user, I want to sign up with email and password so that I can access the product.
2. As a returning user, I want to log in so that I can see my own data.
3. As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.
4. As a signed-in user, I want to log out so that my session ends.
5. As a coordinator, I want to add a referral document and have its details extracted so that I don't re-type them.
6. As a coordinator, I want missing details flagged so that I know what to chase.
7. As a coordinator, I want to see all my referrals with their status so that I know where each one stands.
8. As a coordinator, I want to fill in or correct details so that the referral becomes complete.
9. As a coordinator, I want to mark a complete referral ready to schedule so that the patient can be booked.

### Should-have

10. As a coordinator, I want to filter my referrals by status so that I can focus on one kind of work.
11. As a coordinator, I want to load a sample referral so that I can try the product without my own document.
12. As a coordinator, I want to delete a referral added by mistake so that my list stays accurate.
13. As a coordinator, I want a drafted message listing missing details so that I can send it to the referring office.
14. As a coordinator, I want free-form letters, PDFs, and scans read by AI so that I don't re-type documents that have no labels.
15. As a coordinator, I want to share one referral list with my team so that work can be covered.
16. As a coordinator, I want each referral to have an owner so that everyone knows who is handling it.
17. As a team lead, I want to remove people and change the invite code so that only my team sees our referrals.

### Nice-to-have

- As a coordinator, I want insurance eligibility checked so that coverage problems surface early.

## 6. Acceptance criteria

**The nine required details** are patient name, date of birth, patient phone, payer, member ID, diagnosis code, procedure ordered, referring provider, and referring provider NPI.

**The three statuses** are Needs information (one or more details missing), Ready for review (all details present), and Ready to schedule (confirmed by the coordinator).

1. **Sign up.** Given a new user on the sign-up page, when they submit a valid email and a password of at least 8 characters, then an account is created and they land on an empty referral list.
2. **Log in.** Given an existing user, when they submit the correct email and password, then they land on their team's referral list. When the details are wrong, then an error message appears and they stay on the page.
3. **Session persists.** Given a signed-in user, when they reload, then they remain signed in. When their session is no longer valid, then they are sent to the log-in page.
4. **Log out.** Given a signed-in user, when they log out, then they land on the log-in page and product pages send them back there.
5. **Add and extract.** Given a coordinator on the add page, when they save a referral document, then it is stored and they see the extracted details next to the original text.
6. **Flag missing details.** Given a referral with details absent, when the coordinator opens it, then each missing detail is named and the status is Needs information.
7. **See the list.** Given saved referrals, when the coordinator opens the list, then each shows patient name, payer, procedure, status, and how many details are missing, newest first.
8. **Fill in details.** Given a referral that needs information, when the coordinator supplies every missing detail and saves, then the status becomes Ready for review and the details are still there after a reload.
9. **Mark ready.** Given a referral that is ready for review, when the coordinator marks it ready to schedule, then the status becomes Ready to schedule and stays so after a reload. Given details are missing, then the action is unavailable.
10. **Share a list.** Given a coordinator with a team's invite code, when they enter it on the Team page, then they see that team's referrals and its members see any referrals they brought. People outside the team cannot open them.
11. **Set an owner.** Given a team of two or more, when a coordinator changes a referral's owner, then everyone on the team sees the new owner, and the list can be filtered by owner.
12. **Manage a team.** Given a team lead, when they remove someone, then that person can no longer open the team's referrals or rejoin with the code they had. Given anyone else, then they cannot remove people or change the code.

## 7. Risks & assumptions

**Risks**

- AI extraction can misread a document. The app tells it never to guess, discards numbers and codes that are not in the text, and shows the original beside the details. PDFs and scans have no text to check against, so there the coordinator's review is the only check.
- AI extraction sends documents to the Claude API, an outside service, and each one costs money.
- Without AI set up, details are found by their labels. Free-form letters will come out mostly missing, and PDFs and scans cannot be added.
- The demo has no healthcare privacy controls. Entering real patient data would be inappropriate, so the add page says not to.
- Anyone with a team's invite code can join and see its referrals. The lead can remove them and change the code, but only after noticing.
- Data lives in one SQLite file on one machine, with no backup.

**Assumptions**

- [ASSUMPTION] The nine details are enough to schedule a patient. Tennr's homepage example shows eight of them; patient phone is our addition.
- [ASSUMPTION] Every referral needs the same nine details, whatever the procedure or payer.
- [ASSUMPTION] A person confirms every referral. Tennr also offers automatic completion.
- [ASSUMPTION] A team is a few coordinators who trust each other, so everyone can edit and delete every referral.

## 8. Open questions

- Which details are truly required for each specialty or payer?
- Should everyone on a team be able to delete referrals, or only the lead?

Neither blocks this build.

## 9. Success metrics

- **Leading:** share of referrals that reach Ready for review on the same day they are added.
- **Leading:** average number of missing details per referral, by referring provider.
- **Lagging:** share of referrals that reach Ready to schedule.
- **Lagging:** average time from referral added to ready to schedule.
