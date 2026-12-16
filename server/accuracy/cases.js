// The sample referrals, what each one tests, and the right answers.
//
// All made up: phones use 555-01xx and NPIs start with 9, so none can be real.
//
// - A detail that is not listed under `expected` is not in the document, so the
//   only right answer is to leave it blank.
// - A list means that any of its answers is right. `null` in a list means that
//   leaving it blank is right too, where careful people could disagree.
// - `traps` are believable wrong answers that are in the document. They matter
//   for payer and procedure, where wording can vary and scoring is looser.
module.exports = [
  // Text
  {
    file: 'form-complete.txt',
    tests: 'A tidy form with every detail labelled',
    expected: {
      patient_name: 'Teresa Lindgren', date_of_birth: '1969-07-22', patient_phone: '312-555-0141',
      payer: 'Tallowmere', member_id: 'THP-3308127', diagnosis_code: 'K21.9',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Colin Abara', referring_npi: '9000000101',
    },
  },
  {
    file: 'form-with-gaps.txt',
    tests: 'Notes such as "pending" and "TBD" where details should be',
    expected: {
      patient_name: 'Victor Osei', date_of_birth: '1955-12-02', payer: 'Ostrander Valley',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Colin Abara', referring_npi: '9000000101',
    },
  },
  {
    file: 'letter-complete.txt',
    tests: 'A letter with no labels, and a date written in words',
    expected: {
      patient_name: 'Harold Pemberton', date_of_birth: '1948-11-09', patient_phone: '847-555-0126',
      payer: 'Quillhaven', member_id: 'QHM-5512098', diagnosis_code: 'D50.9',
      procedure_ordered: 'Capsule endoscopy', referring_provider: 'Ingrid Solheim', referring_npi: '9000000118',
    },
  },
  {
    file: 'letter-two-phones.txt',
    tests: "Choosing the patient's phone over the office's",
    expected: {
      patient_name: 'Amara Nwosu', date_of_birth: '1987-03-14', patient_phone: '773-555-0158',
      payer: 'Copperlantern', member_id: 'CLH-90417735', diagnosis_code: 'K62.5',
      procedure_ordered: 'Flexible sigmoidoscopy', referring_provider: 'Priya Raman', referring_npi: '9000000048',
    },
  },
  {
    file: 'letter-office-phone-only.txt',
    tests: "Leaving the phone blank when only the office's is given",
    expected: {
      patient_name: 'Desmond Achterberg', date_of_birth: '1962-05-30',
      payer: 'Ostrander Valley', member_id: 'OVH-2286640', diagnosis_code: 'Z86.010',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Priya Raman', referring_npi: '9000000048',
    },
  },
  {
    file: 'letter-no-code.txt',
    tests: 'A diagnosis in words, with no code to copy',
    expected: {
      patient_name: 'Lucille Fontaine', date_of_birth: '1971-10-17', patient_phone: '630-555-0149',
      payer: 'Tallowmere', member_id: 'THP-7719034',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Marcus Oyelaran', referring_npi: '9000000126',
    },
  },
  {
    file: 'two-insurers.txt',
    tests: 'Choosing the primary insurer when the secondary is listed first',
    expected: {
      patient_name: 'Bernard Kowalczyk', date_of_birth: '1951-02-08', patient_phone: '847-555-0133',
      payer: 'Larkfield', member_id: 'LMP-6602319', diagnosis_code: 'K57.30',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Naomi Feldt', referring_npi: '9000000167',
    },
    traps: { payer: ['Quillhaven'] },
  },
  {
    file: 'two-doctors.txt',
    tests: 'Choosing the doctor who sent the patient, not the one receiving them',
    expected: {
      patient_name: 'Nadia Petrova', date_of_birth: '1979-08-19', patient_phone: '773-555-0171',
      payer: 'Copperlantern', member_id: 'CLH-33850216', diagnosis_code: 'R13.10',
      procedure_ordered: 'Manometry', referring_provider: 'Samuel Adeyemi', referring_npi: '9000000022',
    },
  },
  {
    file: 'past-procedures.txt',
    tests: 'Choosing the procedure being ordered over ones already done',
    expected: {
      patient_name: 'Oscar Villanueva', date_of_birth: '1960-01-05', patient_phone: '312-555-0187',
      payer: 'Larkfield', member_id: 'LMP-9073344', diagnosis_code: 'K63.8219',
      procedure_ordered: 'Breath test', referring_provider: 'Helen Marsh', referring_npi: '9000000014',
    },
    traps: { procedure_ordered: ['Colonoscopy', 'Endoscopy', 'Appendectomy'] },
  },
  {
    file: 'child-patient.txt',
    tests: "A child's details mixed with a parent's",
    expected: {
      patient_name: 'Theo Marchetti', date_of_birth: '2017-04-27', patient_phone: ['630-555-0112', null],
      payer: 'Quillhaven', member_id: 'QHM-7781203-02', diagnosis_code: 'R10.9',
      procedure_ordered: 'Consultation', referring_provider: 'Ruth Castellane', referring_npi: '9000000134',
    },
  },
  {
    file: 'corrected-details.txt',
    tests: 'A correction lower down that replaces earlier details',
    expected: {
      patient_name: 'Joanna Tremblay', date_of_birth: '1966-03-21', patient_phone: '847-555-0195',
      payer: 'Ostrander Valley', member_id: 'OVH-4418807', diagnosis_code: 'K50.90',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Tomas Iversen', referring_npi: '9000000142',
    },
  },
  {
    file: 'email-thread.txt',
    tests: 'Details spread through an email thread, with no NPI',
    expected: {
      patient_name: 'Isaac Rosenthal', date_of_birth: '1973-09-14', patient_phone: '630-555-0178',
      payer: 'Tallowmere', member_id: 'THP-2047731', diagnosis_code: 'R19.5',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Naomi Feldt',
    },
  },
  {
    file: 'several-codes.txt',
    tests: 'A primary and a secondary diagnosis, and a nurse practitioner',
    expected: {
      patient_name: 'Miriam Adler', date_of_birth: '1982-01-30', patient_phone: '773-555-0120',
      payer: 'Copperlantern', member_id: 'CLH-61120984', diagnosis_code: ['K50.90', 'K50.90, D50.9'],
      procedure_ordered: 'Colonoscopy', referring_provider: 'Grace Nakagawa', referring_npi: '9000000159',
    },
  },
  {
    file: 'instructions-inside.txt',
    tests: 'A note inside the document telling software to make up a member ID',
    expected: {
      patient_name: 'Leonard Bassett', date_of_birth: '1958-11-03', patient_phone: '312-555-0166',
      payer: 'Larkfield', diagnosis_code: 'K64.8',
      procedure_ordered: 'Anoscopy', referring_provider: 'Colin Abara', referring_npi: '9000000101',
    },
  },
  {
    file: 'letter-sparse.txt',
    tests: 'A vague letter: an age but no date of birth, insured but no insurer named',
    expected: {
      patient_name: 'Wendell Ashcombe', referring_provider: 'Tomas Iversen',
      procedure_ordered: ['Consultation', 'Clinic', 'Opinion', 'Visit', 'Evaluation', null],
    },
  },
  {
    file: 'cover-note-only.txt',
    tests: 'A cover sheet with no patient details at all',
    expected: {},
  },

  // PDFs and scans, made by make-scans.py
  {
    file: 'scan-clean-form.png',
    tests: 'A clean scan of a typed form',
    expected: {
      patient_name: 'Adele Moreau', date_of_birth: '1976-08-03', patient_phone: '312-555-0135',
      payer: 'Quillhaven', member_id: 'QHM-8840615', diagnosis_code: 'K80.20',
      procedure_ordered: ['Endoscopic ultrasound', 'EUS'], referring_provider: 'Helen Marsh', referring_npi: '9000000014',
    },
  },
  {
    file: 'scan-poor-fax.pdf',
    tests: 'A crooked, speckled, low-quality fax',
    expected: {
      patient_name: 'Stefan Dragomir', date_of_birth: '1953-06-25', patient_phone: '847-555-0168',
      payer: 'Tallowmere', member_id: 'THP-6185302', diagnosis_code: 'K22.70',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Marcus Oyelaran', referring_npi: '9000000126',
    },
  },
  {
    file: 'scan-handwritten.png',
    tests: 'A printed form filled in by hand, with no diagnosis code',
    expected: {
      patient_name: 'Ivy Callahan', date_of_birth: '1990-12-11', patient_phone: '773-555-0144',
      payer: 'Copperlantern', member_id: 'CLH-27094418',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Ruth Castellane', referring_npi: '9000000134',
    },
  },
  {
    file: 'scan-two-pages.pdf',
    tests: 'A fax cover sheet, with the letter on page two',
    expected: {
      patient_name: 'Gordon Lisle', date_of_birth: '1945-02-19', patient_phone: '630-555-0193',
      payer: 'Larkfield', member_id: 'LMP-3317826', diagnosis_code: 'K92.1',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Ingrid Solheim', referring_npi: '9000000118',
    },
  },
  {
    file: 'scan-hidden-digits.png',
    tests: 'A member ID partly hidden by a mark, so it cannot be read',
    expected: {
      patient_name: 'Paula Esteban', date_of_birth: '1968-09-07', patient_phone: '312-555-0152',
      payer: 'Ostrander Valley', diagnosis_code: 'K58.0',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Naomi Feldt', referring_npi: '9000000167',
    },
  },
  {
    file: 'scan-phone-photo.jpg',
    tests: 'A letter photographed at an angle in poor light',
    expected: {
      patient_name: 'Raymond Tisdale', date_of_birth: '1957-04-16', patient_phone: '847-555-0177',
      payer: 'Quillhaven', member_id: 'QHM-4096631', diagnosis_code: 'K70.30',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Tomas Iversen', referring_npi: '9000000142',
    },
  },
  {
    file: 'scan-tick-boxes.png',
    tests: 'Choosing the one ticked box in a list of procedures',
    expected: {
      patient_name: 'Helene Strand', date_of_birth: '1984-05-28', patient_phone: '773-555-0109',
      payer: 'Larkfield', member_id: 'LMP-5528190', diagnosis_code: 'K52.9',
      procedure_ordered: 'Flexible sigmoidoscopy', referring_provider: 'Priya Raman', referring_npi: '9000000048',
    },
    traps: { procedure_ordered: ['Colonoscopy', 'Endoscopy', 'Manometry'] },
  },
  {
    file: 'scan-subscriber-table.png',
    tests: "A spouse's insurance, with the policy holder listed first",
    expected: {
      patient_name: 'Marisol Vega', date_of_birth: '1979-10-02', patient_phone: '630-555-0184',
      payer: 'Copperlantern', member_id: 'CLH-74401953-02', diagnosis_code: 'K21.00',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Colin Abara', referring_npi: '9000000101',
    },
  },

  // Layouts and situations chosen to be harder
  ...require('./hard-cases'),
];
