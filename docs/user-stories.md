# User stories

_Level: MVP. Expanded from `docs/prd.md`._

Names in `code style` are the page addresses and the hidden labels QA uses to find things on screen.

## Must-have

### Story 1 — Sign up with email and password

**Story:** As a new user, I want to sign up with email and password so that I can access the product.

**Acceptance criteria:**

- Given a new user on `/signup`, when they fill `email-input` and `password-input` with a valid email and a password of at least 8 characters and click "Sign up" (`signup-button`), then a session is created and they land on `/app/referrals`.
- Given a brand new account, when the list loads, then it shows "No referrals yet" (`empty-state`) and an "Add referral" button.
- Given an email that already has an account, when they submit, then an error message appears in `auth-error` and they stay on `/signup`.

**Priority:** Must-have
**Effort:** Small

### Story 2 — Log in with email and password

**Story:** As a returning user, I want to log in so that I can see my own data.

**Acceptance criteria:**

- Given an existing user on `/login`, when they enter the correct email and password and click "Log in" (`login-button`), then they land on `/app/referrals` and see only their own team's referrals.
- Given a wrong password, when they submit, then "Incorrect email or password." appears in `auth-error` and they stay on `/login`.
- Given a visitor with no session, when they open any address under `/app`, then they are sent to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 3 — Session persists across reload

**Story:** As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.

**Acceptance criteria:**

- Given a signed-in user on `/app/referrals`, when they reload, then the list is still shown and they are not sent to `/login`.
- Given a saved session that is no longer valid, when they reload, then the session is cleared and they are sent to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 4 — Log out

**Story:** As a signed-in user, I want to log out so that my session ends.

**Acceptance criteria:**

- Given a signed-in user on any product page, when they click "Log out" (`logout-button`), then they land on `/login`.
- Given they have logged out, when they open `/app/referrals`, then they are sent to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 5 — Add a referral and extract its details

**Story:** As a coordinator, I want to add a referral document and have its details extracted so that I don't re-type them.

**Acceptance criteria:**

- Given the list, when they click "Add referral" (`add-referral-button`), then `/app/referrals/new` opens with a document name field (`document-name-input`), a document text area (`document-text-input`), and a text file picker (`document-file-input`).
- Given a `.txt` file is chosen, when it loads, then its name and contents fill the two fields.
- Given both fields are filled, when they click "Save" (`save-referral`), then the referral is stored and `/app/referrals/:id` opens.
- Given the referral page, when it loads, then the extracted details appear in editable fields beside the original text (`document-text`).
- Given the add page, when it loads, then a notice reads "Demo only. Do not enter real patient information."

**Priority:** Must-have
**Effort:** Medium

### Story 6 — Flag missing details

**Story:** As a coordinator, I want missing details flagged so that I know what to chase.

**Acceptance criteria:**

- Given a referral with no member ID in its text, when its page opens, then `missing-list` names "Member ID" and the status badge (`referral-status`) reads "Needs information".
- Given a missing detail, when the fields are shown, then that field is visibly marked as missing with a word, not colour alone.
- Given a referral with all nine details, when its page opens, then `missing-list` is not shown and the badge reads "Ready for review".

**Priority:** Must-have
**Effort:** Small

### Story 7 — See all referrals and their status

**Story:** As a coordinator, I want to see all my referrals with their status so that I know where each one stands.

**Acceptance criteria:**

- Given saved referrals, when `/app/referrals` loads, then each has a row (`referral-row`) with patient name, payer, procedure, status, and number of missing details, newest first.
- Given a referral with no patient name, when the list loads, then its row shows "Unknown patient".
- Given the list, when they click a row, then that referral's page opens.

**Priority:** Must-have
**Effort:** Small

### Story 8 — Fill in or correct details

**Story:** As a coordinator, I want to fill in or correct details so that the referral becomes complete.

**Acceptance criteria:**

- Given a referral that needs information, when they fill every missing field and click "Save" (`save-details`), then the badge changes to "Ready for review" and `missing-list` disappears.
- Given they saved, when they reload, then the new details are still there.
- Given a complete referral, when they clear a field and save, then the badge returns to "Needs information" and that detail is named in `missing-list`.

**Priority:** Must-have
**Effort:** Medium

### Story 9 — Mark ready to schedule

**Story:** As a coordinator, I want to mark a complete referral ready to schedule so that the patient can be booked.

**Acceptance criteria:**

- Given a referral that is ready for review with no unsaved edits, when they click "Mark ready to schedule" (`mark-ready-button`), then the badge reads "Ready to schedule" and the button is no longer shown.
- Given a referral with missing details or unsaved edits, when its page is shown, then `mark-ready-button` is disabled.
- Given it was marked ready, when they reload or return to the list, then it still shows "Ready to schedule".

**Priority:** Must-have
**Effort:** Small

## Should-have

### Story 10 — Filter by status

**Story:** As a coordinator, I want to filter my referrals by status so that I can focus on one kind of work.

**Acceptance criteria:**

- Given the list, when it loads, then four filters show with counts: All (`filter-all`), Needs information (`filter-needs_info`), Ready for review (`filter-ready_for_review`), Ready to schedule (`filter-ready_to_schedule`).
- Given a filter is clicked, when the list updates, then only referrals with that status are shown.

**Priority:** Should-have
**Effort:** Small

### Story 11 — Load a sample referral

**Story:** As a coordinator, I want to load a sample referral so that I can try the product without my own document.

**Acceptance criteria:**

- Given the add page, when they click "Complete sample" (`sample-complete`), then the fields fill with a referral containing all nine details.
- Given the add page, when they click "Sample with gaps" (`sample-missing`), then the fields fill with a referral lacking a member ID and patient phone.

**Priority:** Should-have
**Effort:** Small

### Story 12 — Delete a referral

**Story:** As a coordinator, I want to delete a referral added by mistake so that my list stays accurate.

**Acceptance criteria:**

- Given a referral page, when they click "Delete" (`delete-referral`), then "Confirm delete" (`confirm-delete`) and "Cancel" appear on the page.
- Given they confirm, when it is deleted, then they land on `/app/referrals` and it is gone.

**Priority:** Should-have
**Effort:** Small

### Story 13 — Draft a message for missing details

**Story:** As a coordinator, I want a drafted message listing missing details so that I can send it to the referring office.

**Acceptance criteria:**

- Given a referral with missing details, when they click "Draft message" (`draft-message-button`), then an editable message (`request-message`) appears that names the patient, the procedure, and every missing detail.
- Given the message is open, when they click "Copy message" (`copy-message-button`), then the text, including any edits, is copied and "Copied." appears in `copy-status`.
- Given they save some of the missing details, when the page updates, then the message lists only what is still missing.
- Given a complete referral, when its page opens, then `draft-message-button` is not shown.

**Priority:** Should-have
**Effort:** Small

### Story 14 — Read letters, PDFs, and scans with AI

**Story:** As a coordinator, I want free-form letters, PDFs, and scans read by AI so that I don't re-type documents that have no labels.

**Acceptance criteria:**

- Given AI extraction is available, when the add page opens, then a notice (`ai-notice`) says documents are sent to the Claude API, and a "Free-form letter" sample (`sample-letter`) is offered.
- Given AI extraction is available, when they choose a PDF, PNG or JPEG and save, then the details are filled in and the original file (`document-file`) is shown beside them.
- Given a referral page, when it opens, then `extraction-note` says whether the details were read by AI or found by labels, and asks them to check each one.
- Given AI extraction is not available, when they choose a PDF or scan, then a message explains why and nothing is saved. Text still works.

**Priority:** Should-have
**Effort:** Medium

### Story 15 — Share one list with a team

**Story:** As a coordinator, I want to share one referral list with my team so that work can be covered.

**Acceptance criteria:**

- Given any signed-in user, when they click "Team" (`team-link`), then `/app/team` shows who is on their team (`team-members`) and its invite code (`invite-code`).
- Given a colleague's code in `invite-code-input`, when they click "Join team" (`join-team-button`), then "You have joined the team." appears and the list shows that team's referrals, together with any they brought.
- Given an unknown code, when they submit, then "No team has that invite code." appears in `join-error` and their team does not change.
- Given the join form, when it is shown, then `join-warning` says what will happen to their current referrals.
- Given two people on different teams, when one opens the address of the other's referral, then "Referral not found." appears.

**Priority:** Should-have
**Effort:** Medium

### Story 16 — Give each referral an owner

**Story:** As a coordinator, I want each referral to have an owner so that everyone knows who is handling it.

**Acceptance criteria:**

- Given a new referral, when it is saved, then the person who added it is its owner.
- Given a team of two or more, when they pick a teammate or "No owner" in `owner-picker` on a referral, then it is saved at once, and details typed but not saved are kept.
- Given a team of two or more, when they choose someone in `owner-filter` on the list, then only that person's referrals are shown and the status counts follow.
- Given someone working alone, when they use the app, then no owner controls are shown.

**Priority:** Should-have
**Effort:** Small

### Story 17 — Manage the team

**Story:** As a team lead, I want to remove people and change the invite code so that only my team sees our referrals.

**Acceptance criteria:**

- Given any team, when `/app/team` loads, then one person in `team-members` is marked as the team lead. At first this is whoever started the team.
- Given the lead, when they click "Remove" (`remove-member`) beside someone and confirm (`confirm-remove`), then that person moves to an empty team of their own, the referrals stay, and the invite code changes.
- Given the lead, when they click "Change code" (`change-code`) and confirm (`confirm-change-code`), then a new code is shown and the old one no longer works.
- Given anyone in a team of two or more, when they click "Leave team" (`leave-team`) and confirm (`confirm-leave`), then they get an empty team of their own. If they were the lead, someone else becomes the lead.
- Given someone who is not the lead, when they open the page, then they see neither `remove-member` nor `change-code`.

**Priority:** Should-have
**Effort:** Small

## Nice-to-have

- Check insurance eligibility.

## Edge cases to discuss

- A text document with no recognisable labels, when AI extraction is off: it is still saved, with all nine details missing, and the coordinator fills them in.
- A label with a placeholder value such as "N/A", "TBD" or "pending, see card", or a phone number or code with no digits: treated as missing. If a coordinator types one in, the page says which detail is still missing.
- Two people editing the same referral: only the details each one changed are saved. If both changed the same detail, the last save wins.
- A teammate's changes: the list refreshes when the coordinator returns to its browser tab. An open referral page does not, until it is reloaded or saved.
- Leaving a team: if others are still in it, its referrals stay there, and those the person owned are left with no owner.
- The same document added twice: two referrals are created. There is no duplicate check.
- A ready referral that is later edited: it stays ready if still complete, and returns to "Needs information" if a detail is cleared.
- Edits to a drafted message: they are not saved. Saving a change that alters the message replaces them with a fresh draft.

## Questions for the team

1. Do all procedures and payers need the same nine details?
2. Should a correction to a ready referral require a second confirmation?
