# Reference brief — Tennr

**Company URL:** https://www.tennr.com
**Repo URL:** not provided
**Language(s):** n/a

---

## What it does

Tennr is AI software for the administrative teams at healthcare providers that receive patient referrals. Referrals arrive as faxes, emails, and portal submissions, often with details missing, and staff spend hours reading them, re-typing them, and chasing what isn't there. Tennr reads the incoming documents, pulls out the patient, insurance, and order details, works out what is missing, and moves the patient toward being scheduled. It calls itself a "patient orchestration network".

## Core user flow

Tennr does not publish a step-by-step workflow. This sequence is pieced together from the example referrals on its homepage and the feature descriptions on its product pages.

1. A referral arrives by eFax, email, e-portal, or e-prescribe.
2. The document is classified and matched to a patient.
3. Key details are extracted. The homepage example shows patient name, date of birth, payer, member ID, diagnosis code, procedure ordered, and provider NPI.
4. Missing information is identified (the homepage example is "Family history not found") and requested or retrieved.
5. Insurance eligibility is checked and the patient is compared against the payer's criteria.
6. The referral is marked complete and the patient is scheduled. The homepage shows the stages as Received, Extracted, Validated, Scheduled.

## How it works (high level)

- One inbox collects documents from every channel.
- AI models read each document and turn it into structured fields.
- Rules and payer criteria decide whether the referral is complete and what has to happen next.
- Clean data is written back to the provider's patient record system (EHR), so staff keep working where they already work.

## Feature inventory

| Feature | What it does |
|---------|--------------|
| Universal inbox | Collects and sorts referral documents from eFax, email, e-portal, and e-prescribe |
| Document classification | Tags each document and handles several patients in one document, or several documents for one patient |
| AI data extraction | Reads the document and pulls out patient, insurance, diagnosis, and order details |
| Patient matching | Links a referral to an existing patient record |
| Missing information detection | Shows what is needed but not in the document |
| Intelligent triage | Surfaces the orders that need attention first, such as "P1 Urgent" |
| Workflow orchestration | Adapts steps to each organisation's process, staffing, and escalation paths |
| Communications coordination | Contacts patients, payers, and providers to collect missing details and share updates |
| Records retrieval | Fetches missing records from health information exchanges |
| Eligibility and benefits check | Confirms insurance coverage and patient cost share |
| Qualification review | Compares the patient's documents with the payer's criteria |
| Prior authorization | Prepares and submits authorization requests to insurers |
| Autopilot | Completes high-confidence work without staff, with quality control |
| EHR integration | Writes clean data into the provider's record system |
| Referring provider portal | Lets referring offices send, edit, and track orders |
| Scheduling handoff | Moves a completed referral to scheduling |

## Who it's for

The person setting it up is an operations or revenue cycle leader at a provider organisation, such as a specialist practice, infusion centre, home health agency, or medical equipment supplier. The end user is the intake coordinator who works through incoming referrals each day.

## Things worth flagging

- **AI is the core of the product.** Reading messy scanned faxes is the hard part. A build with no AI account needs a simpler way to extract details, and should say so openly.
- **Pricing is not public.** Tennr sells through demos, so there are no plan tiers to compare features against.
- **Human review is not explained.** Tennr mentions quality control but not who reviews what. Our reviewer step is our own design choice.
- **Patient data is regulated.** A real product here needs healthcare privacy controls that a demo does not have. Only made-up data should be used.
- **Results figures are marketing claims.** Numbers such as "2x faster" and "64% fewer denials" come from Tennr's own site and are not independently verified.

## Sources

- https://www.tennr.com
- https://tennr.com/product
- https://tennr.com/lp/healthcare-referral-processing
- https://www.fiercehealthcare.com/health-tech/tennr-takes-aim-phone-call-bottlenecks-it-automates-patient-referral-process (search summary)
- https://www.mobihealthnews.com/news/tennr-openai-test-ai-agents-prior-authorization (search summary)
- https://www.xpay.sh/saas-pricing/tennr/ (search summary)
