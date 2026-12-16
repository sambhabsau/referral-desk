import { FIELDS } from './fields.js'

// Drafts a message asking the referring office for the missing details.
// It names the patient and procedure so the office can find the referral, and
// leaves out other personal details, such as date of birth, on purpose.
export function draftRequestMessage(referral, senderEmail) {
  const greeting = referral.referring_provider ? `Hello ${referral.referring_provider},` : 'Hello,'
  const procedure = referral.procedure_ordered ? ` (${referral.procedure_ordered})` : ''
  const opening = referral.patient_name
    ? `We received your referral for ${referral.patient_name}${procedure}.`
    : `We received your referral "${referral.document_name}"${procedure}, but it does not name the patient.`

  const missing = FIELDS
    .filter(({ name }) => referral.missing_fields.includes(name))
    .map(({ label }) => `- ${label}`)

  return [
    greeting,
    '',
    `${opening} Before we can schedule the patient, we need:`,
    '',
    ...missing,
    '',
    'Please reply with this information when you can.',
    '',
    'Thank you,',
    senderEmail,
  ].join('\n')
}
