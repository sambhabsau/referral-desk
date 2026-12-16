// Made-up referrals for trying the product. Phone numbers use 555-01xx and NPIs
// start with 9, so neither can belong to a real person.

export const COMPLETE_SAMPLE = {
  document_name: 'fax-whitfield-upper-endoscopy.txt',
  document_text: `REFERRAL FORM
Tallowbrook Family Practice

Patient name: Grace Whitfield
Date of birth: 09/23/1958
Patient phone: 312-555-0127

Payer: Quillmoor Mutual PPO
Member ID: QMP-6620418

Diagnosis code: K21.9
Procedure ordered: Upper endoscopy
Reason for referral: Reflux symptoms for six months, not improving with medication.

Referring provider: Dr. Samuel Adeyemi
Referring provider NPI: 9000000031`,
}

// Has no member ID and no phone number. Do not add an office "Phone:" line:
// the backend would read it as the patient's.
export const SAMPLE_WITH_GAPS = {
  document_name: 'fax-castellano-colonoscopy.txt',
  document_text: `REFERRAL FORM
Fennimarsh Primary Care

Patient name: Robert Castellano
Date of birth: 02/11/1974

Payer: Copperlantern Health Plan

Diagnosis code: Z12.11
Procedure ordered: Screening colonoscopy
Reason for referral: Routine screening, no earlier colonoscopy on file.

Referring provider: Dr. Priya Raman
Referring provider NPI: 9000000048`,
}

// A letter with no labels, which only AI extraction can read. It states every
// detail except the member ID, and gives the office's phone number as well as
// the patient's, so there is something to get wrong.
export const LETTER_SAMPLE = {
  document_name: 'letter-vance-consult.txt',
  document_text: `Wrenfield Internal Medicine
Office: 312-555-0110

Dear colleagues,

Thank you for seeing Mrs. Eleanor Vance, born March 4, 1966, for a colonoscopy. She has had two episodes of rectal bleeding since October (K62.5) and her father had colon cancer at 58.

She is insured through Marrowbone Health Plan, though she did not have her card with her today. The best way to reach her is on her mobile, 312-555-0173, after 4 pm.

With thanks,
Dr. Owen Castellan
NPI 9000000055`,
}
