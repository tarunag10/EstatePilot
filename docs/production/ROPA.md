# Records of processing activities (ROPA)

**Template and control record — not legal advice.** This is a template for the record required by
UK GDPR Article 30. It is not a completed record, not legal advice and not a certification of
compliance. Legal duties are cited from the official sources listed under "Sources" and were checked
on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator) to assign, normally the data protection lead or DPO |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of processing, provider or architecture |

## Purpose

To give a firm a starting structure for the record of processing activities it must keep, make
available to the ICO on request, and keep up to date. The ICO and UK GDPR Article 30 require
organisations to document why and how they process personal data; this template lists the processing
that a private client deployment of EstatePilot would typically involve.

## Scope

- **Demo (in this repository):** processes fictional matter data only, in the browser. It has no
  server-side processing, no recipients and no transfer. It should still be recorded as a
  demonstration environment so that its purpose and limits are clear.
- **Target production:** processing of real client and matter data across probate, lasting powers
  of attorney, wills, estate accounts and trusts, with identity, AML, storage, audit and
  correspondence providers.
- **Out of scope:** legal advice on whether the firm is a controller or processor in a given
  engagement, and any processing the firm carries out outside EstatePilot.

## Template record

Complete one row per processing activity. Do not leave the lawful basis, recipients or retention
cells blank; if a value is unknown, record the owner who will supply it.

| # | Processing activity | Purpose | Data subjects | Categories of personal data | Special category or criminal offence data | Lawful basis | Recipients and processors | International transfer | Retention | Security measures |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Matter file management (probate, LPA, wills, accounts, trusts) | Run and evidence the client matter | Clients, deceased persons, family, executors, attorneys, trustees, beneficiaries, witnesses, certificate providers | Names, contact details, dates of birth and death, relationships, asset and liability records, valuations, account entries | Health or capacity notes, family circumstances (if recorded) | Firm to record (commonly contract, legal obligation or legitimate interests) | Firm staff; IT providers; professional advisers | Firm to record | See [RETENTION.md](RETENTION.md) | Access control, encryption, audit (operator action required) |
| 2 | Identity verification and AML customer due diligence | Meet duties under the Money Laundering Regulations 2017 and SRA requirements | Clients, beneficial owners, attorneys, trustees | Identity details, address, date of birth, identification document references, source of funds and wealth notes, PEP and sanctions screening results | Possibly criminal offence data from screening results | Legal obligation | Identity provider; screening providers; MLRO and firm staff | Firm to record | See [RETENTION.md](RETENTION.md) | Restricted access, audit (operator action required) |
| 3 | Document storage | Hold deeds, wills, correspondence, valuations and evidence | Same as the matter | Document contents and metadata | Possibly health or family data within documents | Firm to record | Object storage provider; firm staff | Firm to record | See [RETENTION.md](RETENTION.md) | Encryption, versioning, bucket policy (operator action required) |
| 4 | Audit and approval records | Evidence who approved or changed a record and when | Firm staff acting as reviewers | Reviewer name or identifier, action, timestamp, matter reference, approval reason | None intended | Legal obligation and legitimate interests (accountability) | Firm-selected append-only sink | Firm to record | See [RETENTION.md](RETENTION.md) | Append-only export, least-privilege token (operator action required) |
| 5 | Correspondence | Send chasers, notifications and client letters | Clients, executors, attorneys, third parties | Names, postal and email addresses, matter references | None intended | Firm to record | Email or messaging provider; GOV.UK Notify if used | Firm to record | See [RETENTION.md](RETENTION.md) | Approval before send, template control (operator action required) |
| 6 | Fee payments | Pay probate or LPA fees to the official service | Clients and fee payers | Amount, reference, payer email address | None intended | Firm to record | GOV.UK Pay and card processor | Firm to record | See [RETENTION.md](RETENTION.md) | Payment handled on the provider's pages; no card data held (operator action required) |
| 7 | Optional local AI assistance (CLI only) | Draft suggestions from synthetic fixtures | None in the public demo | Synthetic fixture excerpts only | None | Not applicable to fictional data | Configured model endpoint, if the operator enables it | Firm to record | Not retained by the demo | Offline by default; explicit opt-in; quote checks are a guard, not proof |
| 8 | Demonstration environment (public Vercel site) | Product evaluation | None; fictional data only | Fictional names, addresses, figures and dates | None | Not applicable | Vercel as static host; no server-side store | Not applicable | Browser-local; cleared by reset or browser data deletion | No authentication; fictional data only |

## Data sources and sharing

| Question | Record the firm's answer |
| --- | --- |
| Where does personal data come from? | Client and family; public registers (HMCTS, HM Land Registry, Companies House); official portals (HMRC, OPG); the deceased's papers; third-party advisers |
| Who receives it? | Firm staff and professional advisers; the official services a matter requires; providers listed in the rows above; the ICO or other regulators where the law requires |
| Which connectors would share data? | See [docs/CONNECTORS.md](../CONNECTORS.md) and `lib/connectors.ts`; each entry lists `dataShared` and none is integrated |
| Is data used for automated decision-making or profiling? | No. Checks are deterministic review prompts; see [DPIA.md](DPIA.md) |

## Controls

- **In the repository:** the connector registry records, for each official service, what data would
  be shared and which environment variable names would be needed; the registry contains no values.
  The demo processes fictional data only and has no server-side store.
- **Operator action:** complete the rows above, add any processing the firm carries out outside
  EstatePilot, name the controller and any joint controller, record processor contracts, update the
  record when processing changes and make it available to the ICO on request.
- **Out of scope:** the repository does not maintain the record, does not determine controller or
  processor status and does not give legal advice.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Connector data-sharing register (what would be shared) | Implemented in repo | `lib/connectors.ts`, [docs/CONNECTORS.md](../CONNECTORS.md) |
| Fictional data only; no server-side store in the demo | Implemented in repo | `lib/fixtures.ts`, `lib/storage.ts`, `docs/ARCHITECTURE.md` |
| ROPA template and processing prompts | Implemented in repo | This document |
| Completed ROPA with lawful basis, recipients and retention | Operator action required | Complete the tables above |
| Controller, joint controller and processor contract records | Operator action required | Firm to record |
| Keeping the record up to date and producing it to the ICO on request | Operator action required | Firm procedure |
| Legal advice on the firm's controller status | Out of scope | Template only |

## Sources

- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 30, records of processing activities)
- [ICO: A guide to lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/)
- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)
- [Money Laundering, Terrorist Financing and Transfer of Funds (Information on the Payer) Regulations 2017](https://www.legislation.gov.uk/uksi/2017/692/contents)
- [SRA: Your AML obligations](https://www.sra.org.uk/solicitors/resources/money-laundering/guidance-support/)
- [GOV.UK: The UK Sanctions List](https://www.gov.uk/government/publications/the-uk-sanctions-list)
- [GOV.UK: Check if a business is registered for money laundering supervision](https://www.gov.uk/guidance/money-laundering-regulations-supervised-business-register)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
