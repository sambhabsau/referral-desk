// Made-up referral documents for the demo account. No real people, practices
// or insurers. Phones use 555-01xx and NPIs start with 9, so none can be real.
//
// hoursAgo:      when the referral arrived
// readyHoursAgo: when the coordinator marked it ready (leave out if not yet)
// owner:         the coordinator looking after it (leave out for no owner)
module.exports = [
  {
    name: 'fax-okafor-colonoscopy.txt',
    hoursAgo: 2,
    text: `PELLWICK FAMILY MEDICINE
REFERRAL FORM

Patient name: Daniel Okafor
DOB: 04/18/1961
Payer: Tallowmere Health PPO
Member ID: N/A
Diagnosis code: K92.1
Procedure ordered: Colonoscopy
Referring provider: Dr. Helen Marsh
NPI: 9000000014

Notes: Patient reports dark stools for two weeks. Please schedule soon.`,
  },
  {
    name: 'referral-lindqvist-egd.txt',
    owner: 'maya.torres@lakesidegi.example',
    hoursAgo: 6,
    text: `Dunmarrow Internal Medicine
Office phone: 312-555-0102

Patient: Ingrid Lindqvist
Date of birth: 9/3/1974
Patient phone: 312-555-0127
Insurance: Quillhaven Mutual
Policy number: QHM-2209416
Diagnosis: K21.9
Procedure: Upper endoscopy (EGD)
Referred by: Dr. Samuel Adeyemi
Referring NPI: 9000000022

Notes: Reflux symptoms continue after eight weeks of medication.`,
  },
  {
    name: 'fax-delgado-consult.txt',
    owner: 'maya.torres@lakesidegi.example',
    hoursAgo: 27,
    text: `THORNBECK PRIMARY CARE
Fax cover sheet. Pages: 1

Name: Rosa Delgado
DOB: not provided
Phone: 773-555-0163
Insurance plan: unknown
Insurance ID: -
ICD-10: R10.13
Order: Upper endoscopy (EGD)
Referring provider: Dr. Priya Raman
Provider NPI: none

Notes: Insurance card was not on file at the time of the visit.`,
  },
  {
    name: 'referral-whitcomb-screening.txt',
    owner: 'andre.wilkes@lakesidegi.example',
    hoursAgo: 31,
    text: `AVERLEIGH MEDICAL GROUP
OUTPATIENT REFERRAL

Patient name: Gerald Whitcomb
Date of birth: 1958-11-27
Patient phone: 847-555-0119
Payer: Ostrander Valley HMO
Member ID: OVH-7730158
Diagnosis code: Z12.11
Procedure ordered: Screening colonoscopy
Referring provider: Dr. Naomi Feldt
Referring provider NPI: 9000000048

Notes: Last screening was ten years ago. No symptoms.`,
  },
  {
    name: 'fax-nakamura-capsule.txt',
    owner: 'maya.torres@lakesidegi.example',
    hoursAgo: 52,
    readyHoursAgo: 49,
    text: `PELLWICK FAMILY MEDICINE
REFERRAL FORM

Patient name: Kenji Nakamura
DOB: 02/09/1983
Patient phone: 312-555-0184
Payer: Tallowmere Health PPO
Member ID: THP-5518243
Diagnosis code: D50.9
Procedure ordered: Capsule endoscopy
Referring provider: Dr. Helen Marsh
NPI: 9000000014

Notes: Colonoscopy and EGD last month did not find a source of blood loss.`,
  },
  {
    name: 'letter-brandt.txt',
    owner: 'andre.wilkes@lakesidegi.example',
    hoursAgo: 76,
    text: `Dear colleagues,

Thank you for seeing my patient Yvonne Brandt, who has had trouble
swallowing solid food since the summer. I would be grateful for your
opinion and for esophageal manometry if you think it is needed.

Diagnosis: R13.10
Referred by: Dr. Tomas Iversen

She can be reached through our front desk.`,
  },
  {
    name: 'referral-haddad-colonoscopy.txt',
    owner: 'andre.wilkes@lakesidegi.example',
    hoursAgo: 101,
    readyHoursAgo: 78,
    text: `Dunmarrow Internal Medicine
Office phone: 312-555-0102

Patient: Layla Haddad
Date of birth: 6/21/1990
Patient phone: 630-555-0136
Insurance: Quillhaven Mutual
Policy number: QHM-3087721
Diagnosis: K50.90
Procedure: Colonoscopy with biopsy
Referred by: Dr. Samuel Adeyemi
Referring NPI: 9000000022

Notes: Known Crohn's disease. Follow-up requested by the patient.`,
  },
];
