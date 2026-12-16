// The harder samples. They work the same way as the ones in cases.js, and every
// file name starts with "hard-" so the report can show them separately.
//
// The first five use layouts that we did not design: two US government forms and
// HL7, a format that medical record systems use to message each other. We filled
// them in ourselves, with made-up patients.
module.exports = [
  {
    file: 'hard-va-form.pdf',
    tests: "A real VA form. The patient's phone is buried in the reason, and the authorization number is not a member ID",
    expected: {
      patient_name: ['Walter J. Ferreira', 'Walter Ferreira'], date_of_birth: '1949-10-06', patient_phone: '312-555-0163',
      payer: ['Veterans Affairs', 'VA', null], diagnosis_code: 'K92.2',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Helen Marsh', referring_npi: '9000000014',
    },
    traps: { procedure_ordered: ['Upper endoscopy', 'EGD'] },
  },
  {
    file: 'hard-va-form-handwritten.pdf',
    tests: "The same VA form, filled in by hand and faxed. The only phone number is the doctor's office",
    expected: {
      patient_name: ['Dolores M. Quintana', 'Dolores Quintana'], date_of_birth: '1952-07-19',
      payer: ['Veterans Affairs', 'VA', null], diagnosis_code: 'K22.2',
      procedure_ordered: ['EGD', 'Upper endoscopy', 'Dilation'], referring_provider: 'Ruth Castellane', referring_npi: '9000000134',
    },
  },
  {
    file: 'hard-consult-sheet.png',
    tests: "A real federal consultation sheet, filled in by hand. The insurance holder's name and ID compete with the patient's",
    expected: {
      patient_name: ['Annette R. Hargrove', 'Annette Hargrove'], date_of_birth: '1974-09-23', patient_phone: '847-555-0129',
      payer: 'Tallowmere', member_id: 'THP-5540821-02', diagnosis_code: 'R13.14',
      procedure_ordered: ['EGD', 'Upper endoscopy'], referring_provider: 'Samuel Adeyemi',
    },
    traps: { procedure_ordered: ['Colonoscopy'] },
  },
  {
    file: 'hard-upside-down.pdf',
    tests: 'The same consultation sheet as a faint fax, sent upside down',
    expected: {
      patient_name: ['Roman Tadeusz Bialik', 'Roman Bialik'], date_of_birth: '1961-08-11',
      payer: 'Ostrander Valley', member_id: 'OVH-6610294', diagnosis_code: 'Z12.11',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Naomi Feldt', referring_npi: '9000000167',
    },
  },
  {
    file: 'hard-system-message.txt',
    tests: 'A raw HL7 message from a record system, with three doctors, two insurers and six phone numbers',
    expected: {
      patient_name: ['Odalys R. Pemberly', 'Odalys Pemberly'], date_of_birth: '1982-04-17',
      patient_phone: ['847-555-0149', '847-555-0136'],
      payer: 'Copperlantern', member_id: 'CLH-90346127', diagnosis_code: 'K29.50',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Samuel Adeyemi', referring_npi: '9000000022',
    },
    traps: { payer: ['Quillhaven'], procedure_ordered: ['Colonoscopy'] },
  },
  {
    file: 'hard-packet.pdf',
    tests: 'A five-page packet, with the details spread across a letter, a visit note and an insurance card',
    expected: {
      patient_name: 'Bettina Kraus-Lowell', date_of_birth: '1983-01-09', patient_phone: '630-555-0157',
      payer: 'Larkfield', member_id: 'LMP-7745102', diagnosis_code: 'K74.60',
      procedure_ordered: ['Upper endoscopy', 'EGD'], referring_provider: 'Ingrid Solheim', referring_npi: '9000000118',
    },
    traps: { procedure_ordered: ['Colonoscopy'] },
  },
  {
    file: 'hard-crossed-out.png',
    tests: 'A handwritten form with six answers crossed out and replaced',
    expected: {
      patient_name: 'Corinne Falk', date_of_birth: '1977-05-24', patient_phone: '773-555-0116',
      payer: 'Copperlantern', member_id: 'CLH-18826054', diagnosis_code: 'K57.32',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Marcus Oyelaran', referring_npi: '9000000126',
    },
    traps: { payer: ['Quillhaven'], procedure_ordered: ['Upper endoscopy', 'EGD'] },
  },
  {
    file: 'hard-look-alikes.pdf',
    tests: 'A member ID made of letters and digits that look alike, such as O and 0',
    expected: {
      patient_name: 'Ilona Olsson', date_of_birth: '1965-08-30', patient_phone: '773-555-0188',
      payer: 'Ostrander Valley', member_id: 'SO8-B0I51Z2', diagnosis_code: 'K51.80',
      procedure_ordered: 'Flexible sigmoidoscopy', referring_provider: 'Priya Raman', referring_npi: '9000000048',
    },
  },
  {
    file: 'hard-portal-printout.jpg',
    tests: 'A photo of a crowded printout, with three doctors, two insurers and a finished order beside the active one',
    expected: {
      patient_name: 'Chidi Okonkwo-Reyes', date_of_birth: '1990-02-11', patient_phone: '312-555-0118',
      payer: 'Quillhaven', member_id: 'QHM-3390476', diagnosis_code: 'K50.00',
      procedure_ordered: 'Capsule endoscopy', referring_provider: 'Priya Raman', referring_npi: '9000000048',
    },
    traps: { payer: ['Copperlantern'], procedure_ordered: ['Colonoscopy'] },
  },
  {
    file: 'hard-misfiled-page.pdf',
    tests: "Another patient's lab result sent as the first page, and no member ID for the right patient",
    expected: {
      patient_name: 'Estelle Rademaker', date_of_birth: '1971-12-08', patient_phone: '847-555-0191',
      payer: 'Larkfield', diagnosis_code: 'K58.2',
      procedure_ordered: 'Consultation', referring_provider: 'Naomi Feldt', referring_npi: '9000000167',
    },
    traps: { payer: ['Tallowmere'], procedure_ordered: ['Breath test'] },
  },
  {
    file: 'hard-chart-notes.txt',
    tests: 'Three pasted visit notes, with an ended insurance plan, an old phone number and a supervising doctor',
    expected: {
      patient_name: ['Maren T. Delacroix-Hughes', 'Maren Delacroix-Hughes'], date_of_birth: '1959-10-27', patient_phone: '630-555-0186',
      payer: 'Ostrander Valley', member_id: 'OVH-3058816', diagnosis_code: 'K25.9',
      procedure_ordered: ['EGD', 'Upper endoscopy'], referring_provider: 'Grace Nakagawa', referring_npi: '9000000159',
    },
    traps: { payer: ['Tallowmere'], procedure_ordered: ['Colonoscopy'] },
  },
  {
    file: 'hard-voicemail.txt',
    tests: 'A voicemail transcript, with numbers spoken in words and one of them corrected',
    // The app discards any number that is not in the text, so it loses all four
    // numbers here, even when Claude works them out. See docs/decisions.md.
    inWords: true,
    expected: {
      patient_name: 'Philip Garrity', date_of_birth: '1968-06-03', patient_phone: '312-555-0174',
      payer: 'Larkfield', member_id: 'LMP-2209418', diagnosis_code: 'K57.30',
      procedure_ordered: 'Colonoscopy', referring_provider: 'Colin Abara', referring_npi: '9000000101',
    },
  },
];
