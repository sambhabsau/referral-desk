// The names and labels below come from docs/api-contract.md.

// The nine details every referral needs, in display order.
export const FIELDS = [
  { name: 'patient_name', label: 'Patient name' },
  { name: 'date_of_birth', label: 'Date of birth', type: 'date' },
  { name: 'patient_phone', label: 'Patient phone' },
  { name: 'payer', label: 'Payer' },
  { name: 'member_id', label: 'Member ID' },
  { name: 'diagnosis_code', label: 'Diagnosis code' },
  { name: 'procedure_ordered', label: 'Procedure ordered' },
  { name: 'referring_provider', label: 'Referring provider' },
  { name: 'referring_npi', label: 'Referring provider NPI' },
]

export const STATUS_LABELS = {
  needs_info: 'Needs information',
  ready_for_review: 'Ready for review',
  ready_to_schedule: 'Ready to schedule',
}

// What the form shows for a saved referral: a missing detail is an empty box.
export function toFormValues(referral) {
  return Object.fromEntries(FIELDS.map(({ name }) => [name, referral[name] ?? '']))
}

// The details that differ from the saved referral. A cleared box is sent as an
// empty string; details not sent stay as they are on the server.
export function getChanges(referral, values) {
  const saved = toFormValues(referral)
  return Object.fromEntries(Object.entries(values).filter(([name, value]) => value !== saved[name]))
}

// Labels of details that were typed in but not kept, because the server counts
// entries such as "TBD" as missing.
export function getUnusedLabels(changes, saved) {
  return FIELDS.filter(({ name }) => changes[name]?.trim() && saved[name] === null).map(({ label }) => label)
}
