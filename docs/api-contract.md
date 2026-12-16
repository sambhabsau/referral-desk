# API contract

_Sprint Zero build. Stack: node-react. Data layer: local. Level: MVP._

## Auth

The backend exposes `POST /auth/signup`, `POST /auth/login`, and `GET /auth/me`. Signup and login return `{ access_token, user }`. The client stores the token in `localStorage` under the key `access_token` and sends it as `Authorization: Bearer <token>` on protected calls. The backend verifies its own JWT. Tokens last 7 days.

Invalid, expired, or absent tokens return `401` with `{ "error": "unauthorized", "message": "Invalid or expired token." }`. On that error the client clears the token and goes to `/login`. Every referral belongs to a team, and everyone on the team can read, edit and delete it. The user's team is looked up on every request, never read from the token. It is checked on every read and write; another team's referral returns `404`.

Logging out is client-side only: the client discards the token.

## Base URL

`http://localhost:3001` (node-react). The frontend runs at `http://localhost:5173`, which CORS must allow.

## Entities

- `User` — a coordinator's account: `id`, `email`, `created_at`.
- `Team` — the coordinators who share one referral list: `invite_code`, `lead_id`, `members`. Every user is in exactly one team. Signing up creates a team of one, led by that user. If the lead leaves, the member with the oldest account takes over.
- `Referral` — one referral document, its nine extracted details, and its status.

### Referral fields

| Field | Type | Editable | Display label |
|---|---|---|---|
| `id` | UUID string | no | |
| `document_name` | string | no | Document name |
| `document_type` | `text/plain`, `application/pdf`, `image/png` or `image/jpeg` | no | |
| `document_text` | string, empty for PDFs and scans | no | Original document |
| `extracted_by` | `ai` or `labels` | computed | |
| `patient_name` | string or null | yes | Patient name |
| `date_of_birth` | `YYYY-MM-DD` string or null | yes | Date of birth |
| `patient_phone` | string or null | yes | Patient phone |
| `payer` | string or null | yes | Payer |
| `member_id` | string or null | yes | Member ID |
| `diagnosis_code` | string or null | yes | Diagnosis code |
| `procedure_ordered` | string or null | yes | Procedure ordered |
| `referring_provider` | string or null | yes | Referring provider |
| `referring_npi` | string or null | yes | Referring provider NPI |
| `owner` | `{ id, email }` or null | with `PUT /referrals/:id/owner` | Owner |
| `missing_fields` | array of field names | computed | |
| `status` | string, see below | computed | Status |
| `ready_at` | ISO 8601 string or null | computed | |
| `created_at` | ISO 8601 string | no | |
| `updated_at` | ISO 8601 string | no | |

All nine editable fields are required for a referral to be complete. `missing_fields` lists the ones that are null, in the table's order.

The owner is the team member looking after the referral, at first the person who added it. It does not limit who can edit.

### Status rules

| Value | Display label | When |
|---|---|---|
| `needs_info` | Needs information | `missing_fields` is not empty |
| `ready_for_review` | Ready for review | `missing_fields` is empty and `ready_at` is null |
| `ready_to_schedule` | Ready to schedule | `missing_fields` is empty and `ready_at` is set |

If an edit leaves any required field empty, `ready_at` is reset to null.

### How documents are read

A document is read once, when the referral is created. `extracted_by` records how.

| Document | AI extraction available | Not available |
|---|---|---|
| Text | `ai`. If the AI call fails, falls back to `labels`. | `labels` |
| PDF, PNG, JPEG | `ai`. If the AI call fails, `502 extraction_failed` and nothing is saved. | `503 ai_unavailable` and nothing is saved |

AI extraction sends the document to the Claude API (`claude-opus-5-5`). It is available when the server has working Claude API credentials. A detail that is absent or unreadable must be left missing, never guessed. For text documents, a phone number, member ID, diagnosis code or NPI that does not appear in the text is discarded. Dates written in numbers are read month first. AI output passes through the same placeholder and date rules as below.

### Label rules

With `labels`, the backend reads `document_text` line by line. A line matches when it has the form `Label: value`. Labels are matched in full, ignoring case and surrounding spaces. The first line giving a usable value for a field wins.

| Field | Accepted labels |
|---|---|
| `patient_name` | Patient, Patient name, Name |
| `date_of_birth` | Date of birth, DOB |
| `patient_phone` | Patient phone, Phone |
| `payer` | Payer, Insurance, Insurance plan |
| `member_id` | Member ID, Policy number, Insurance ID |
| `diagnosis_code` | Diagnosis code, Diagnosis, ICD-10 |
| `procedure_ordered` | Procedure ordered, Procedure, Order |
| `referring_provider` | Referring provider, Referred by |
| `referring_npi` | Referring provider NPI, Referring NPI, Provider NPI, NPI |

These placeholder values count as missing, ignoring case:

- A value that is empty, `-` or `NA`.
- A value that starts with `N/A`, `none`, `unknown`, `not provided`, `not available`, `TBD`, `TBC`, `to be determined`, `to be confirmed`, `to follow`, `pending` or `awaiting`, as whole words. So `pending, see card` counts as missing.
- A `patient_phone`, `member_id`, `diagnosis_code` or `referring_npi` with no digit in it, such as `will call back`.

The same rules apply when a coordinator types one in (see `PUT /referrals/:id`). Dates written as `MM/DD/YYYY`, `M/D/YYYY`, or `YYYY-MM-DD` become `YYYY-MM-DD`; anything that is not a real date counts as missing. All other values are stored trimmed, as written.

## Endpoints

### POST /auth/signup

**Purpose:** Create an account and start a session.
**Auth:** public
**Request body:**

```json
{ "email": "maya.torres@lakesidegi.example", "password": "correct-horse-9" }
```

**Response:** `201`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "5b0c8a52-7c0e-4f6e-9d53-0f7f2f0f6f11", "email": "maya.torres@lakesidegi.example", "created_at": "2026-12-15T09:30:00Z" }
}
```

**Notes:** Email is trimmed and stored in lower case. An email without `@` or a password under 8 characters returns `400 invalid_request`. An email already in use returns `409` with `{ "error": "email_taken", "message": "An account with this email already exists." }`.

### POST /auth/login

**Purpose:** Start a session for an existing account.
**Auth:** public
**Request body:** same shape as signup
**Response:** `200`, same shape as signup
**Notes:** An unknown email or wrong password returns `401` with `{ "error": "invalid_credentials", "message": "Incorrect email or password." }`. The client shows this message and does not treat it as an ended session.

### GET /auth/me

**Purpose:** Check the saved session on page load.
**Auth:** required
**Request body:** none
**Response:** `200`

```json
{ "user": { "id": "5b0c8a52-7c0e-4f6e-9d53-0f7f2f0f6f11", "email": "maya.torres@lakesidegi.example", "created_at": "2026-12-15T09:30:00Z" } }
```

**Notes:** Returns `401 unauthorized` if the user no longer exists.

### GET /extraction

**Purpose:** Say whether AI extraction can be used, so the add page can offer PDFs and scans.
**Auth:** required
**Request body:** none
**Response:** `200`

```json
{ "ai_available": true }
```

**Notes:** May take a few seconds when the Claude API cannot be reached.

### GET /team

**Purpose:** Get the current user's team.
**Auth:** required
**Request body:** none
**Response:** `200`, one Team object (not wrapped), with members in the order they signed up

```json
{
  "invite_code": "K7QM-4TXP",
  "lead_id": "5b0c8a52-7c0e-4f6e-9d53-0f7f2f0f6f11",
  "members": [
    { "id": "5b0c8a52-7c0e-4f6e-9d53-0f7f2f0f6f11", "email": "maya.torres@lakesidegi.example" },
    { "id": "0e1c6a0e-6c1f-4b57-9a53-3f1f7c1f2b90", "email": "andre.wilkes@lakesidegi.example" }
  ]
}
```

### POST /team/join

**Purpose:** Move the current user to another team.
**Auth:** required
**Request body:**

```json
{ "invite_code": "K7QM-4TXP" }
```

**Response:** `200`, the Team object for the team they are now in
**Notes:** Case, spaces and dashes in the code are ignored. A blank code returns `400 invalid_request`. An unknown one returns `404` with `{ "error": "team_not_found", "message": "No team has that invite code." }`. Joining the team they are already in changes nothing.

If the user was alone in their old team, its referrals move with them, keep their owner, and the old team is removed. If others are still in it, its referrals stay there, and the ones the user owned are left with no owner.

### POST /team/invite-code

**Purpose:** Replace the team's invite code. The old one stops working at once.
**Auth:** required, team lead only
**Request body:** none
**Response:** `200`, the Team object with its new code
**Notes:** Anyone else gets `403` with `{ "error": "forbidden", "message": "Only the team lead can do this." }`.

### DELETE /team/members/:id

**Purpose:** Remove someone from the team, or leave it.
**Auth:** required. The lead can remove anyone. Everyone else can remove only themselves, and otherwise gets `403` as above.
**Request body:** none
**Response:** `204`, no body
**Notes:** The person is given a new, empty team of their own and keeps their account. The referrals stay with the old team, and the ones the person owned are left with no owner. When the lead removes someone else, the invite code is also replaced, so that person cannot rejoin with it.

Someone who is not on the team returns `404` with `{ "error": "not_found", "message": "That person is not on your team." }`. The only member of a team cannot leave it: `400 invalid_request`.

### GET /referrals

**Purpose:** List the team's referrals.
**Auth:** required
**Request body:** none
**Response:** `200`, an object holding full Referral objects, newest `created_at` first

```json
{
  "referrals": [
    {
      "id": "c1d7f0b8-3a55-4b0e-8f0a-6f2b1a9d4e21",
      "document_name": "fax-okafor-colonoscopy.txt",
      "document_type": "text/plain",
      "extracted_by": "labels",
      "document_text": "REFERRAL FORM\nPatient name: Daniel Okafor\nDOB: 04/18/1961\nPayer: Larkfield Mutual PPO\nMember ID: N/A\nDiagnosis code: K92.1\nProcedure ordered: Colonoscopy\nReferring provider: Dr. Helen Marsh\nNPI: 9000000014",
      "patient_name": "Daniel Okafor",
      "date_of_birth": "1961-04-18",
      "patient_phone": null,
      "payer": "Larkfield Mutual PPO",
      "member_id": null,
      "diagnosis_code": "K92.1",
      "procedure_ordered": "Colonoscopy",
      "referring_provider": "Dr. Helen Marsh",
      "referring_npi": "9000000014",
      "owner": { "id": "5b0c8a52-7c0e-4f6e-9d53-0f7f2f0f6f11", "email": "maya.torres@lakesidegi.example" },
      "missing_fields": ["patient_phone", "member_id"],
      "status": "needs_info",
      "ready_at": null,
      "created_at": "2026-12-15T09:42:00Z",
      "updated_at": "2026-12-15T09:42:00Z"
    }
  ]
}
```

**Notes:** Returns `{ "referrals": [] }` for a new account. There are no query parameters; the client filters by status and owner, and counts, itself.

### GET /referrals/:id

**Purpose:** Get one referral.
**Auth:** required
**Request body:** none
**Response:** `200`, one Referral object (not wrapped)
**Notes:** Unknown id, or another team's referral: `404` with `{ "error": "not_found", "message": "Referral not found." }`.

### GET /referrals/:id/file

**Purpose:** Get the original PDF or scan.
**Auth:** required
**Request body:** none
**Response:** `200`, the file's bytes with `Content-Type` set to `document_type`
**Notes:** The only response that is not JSON. `404 not_found` for a text referral, and as above.

### POST /referrals

**Purpose:** Save a referral document and extract its details.
**Auth:** required
**Request body:**

```json
{
  "document_name": "fax-okafor-colonoscopy.txt",
  "document_text": "REFERRAL FORM\nPatient name: Daniel Okafor\nDOB: 04/18/1961\n..."
}
```

or, for a PDF or scan, with the file encoded as base64:

```json
{
  "document_name": "scan-castellano.pdf",
  "document_file": { "media_type": "application/pdf", "data": "JVBERi0xLjcK..." }
}
```

**Response:** `201`, one Referral object (not wrapped)
**Notes:** `document_name` and exactly one of `document_text` or `document_file` are required; otherwise `400 invalid_request`. Files must really be a PDF, PNG or JPEG, up to 5 MB. Text can be up to 1,000,000 characters. Text with no details in it is still saved, with all nine missing. With AI extraction this call can take from several seconds to a couple of minutes. If a file cannot be read:

```json
{ "error": "ai_unavailable", "message": "PDFs and scans need AI extraction, which is not available. Paste the text instead." }
```

```json
{ "error": "extraction_failed", "message": "The document could not be read. Try again, or paste its text instead." }
```

### PUT /referrals/:id

**Purpose:** Fill in or correct details.
**Auth:** required
**Request body:** any subset of the nine editable fields

```json
{ "patient_phone": "312-555-0148", "member_id": "LMP-4471902" }
```

**Response:** `200`, the updated Referral object (not wrapped)
**Notes:** Fields not sent are left unchanged. Values are trimmed, and empty strings and the placeholder values listed under Label rules are stored as null. `date_of_birth` must be a real `YYYY-MM-DD` date, a placeholder, empty, or null; otherwise `400 invalid_request`. Any other field in the body is ignored. `404` as above.

### PUT /referrals/:id/owner

**Purpose:** Choose who looks after a referral.
**Auth:** required
**Request body:** the id of a team member, or null for no owner

```json
{ "owner_id": "0e1c6a0e-6c1f-4b57-9a53-3f1f7c1f2b90" }
```

**Response:** `200`, the updated Referral object (not wrapped)
**Notes:** An `owner_id` that is absent, or is not someone on the team, returns `400 invalid_request`. `404` as above.

### POST /referrals/:id/ready

**Purpose:** Mark a complete referral ready to schedule.
**Auth:** required
**Request body:** none
**Response:** `200`, the updated Referral object (not wrapped), with `status` `ready_to_schedule` and `ready_at` set
**Notes:** If details are missing, returns `409`:

```json
{ "error": "missing_information", "message": "This referral still has missing information." }
```

Calling it on a referral that is already ready returns it unchanged. `404` as above.

### DELETE /referrals/:id

**Purpose:** Delete a referral.
**Auth:** required
**Request body:** none
**Response:** `204`, no body
**Notes:** `404` as above.

## Conventions

- All request and response bodies are JSON, except the file returned by `GET /referrals/:id/file`.
- Timestamps are ISO 8601 strings in UTC (e.g. `"2026-01-15T09:30:00Z"`). Fractional seconds are allowed.
- IDs are UUID v4 strings.
- The backend never returns `user_id`, `team_id` or `password_hash` in response bodies.
- `POST` that creates something returns `201 Created` with the created resource.
- `PUT` returns `200 OK` with the updated resource.
- `DELETE` returns `204 No Content`.
- Error responses use shape: `{ "error": "short_code", "message": "Human readable." }`
- `400` responses use the code `invalid_request` and a message saying what to fix. Malformed JSON and bodies over 8 MB also return this.
- Seed and sample data is made up. Phone numbers use `555-01xx` and NPIs start with `9`, so neither can belong to a real person.

## What agents must NOT do

- Do not add or remove endpoints without updating this file first.
- Do not change response shapes. The frontend and backend engineers build against this document in parallel — shape drift breaks the build.
- Do not skip JWT middleware on protected routes.
