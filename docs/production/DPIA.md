# Data protection impact assessment (DPIA) template

**Template and control record — not legal advice.** This is a template for a firm to complete before
using EstatePilot with real client data. It is not a completed DPIA, not legal advice and not a
certification of compliance. Legal duties are cited from the official sources listed under "Sources"
and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator) to assign, with data protection officer or nominated lead |
| Version | January 2027 |
| Review date | 1 July 2027, or before any change of processing, provider or architecture |

## Purpose

To provide a structured assessment of the risks to individuals from processing personal data in
private client work supported by EstatePilot, and to record the measures that reduce those risks. A
DPIA is required under UK GDPR Article 35 where processing is likely to result in a high risk to the
rights and freedoms of individuals; the ICO publishes guidance on when and how to carry one out.

## Scope

- **Demo (in this repository):** processes only fictional data from `lib/fixtures.ts`. No real
  personal data is intended to be entered, stored or transmitted. Local browser storage holds
  fictional edits on one device and is not encrypted.
- **Target production:** a firm-hosted deployment processing real client and matter data for
  probate, lasting powers of attorney, wills, estate accounts and trusts, with authentication,
  role-based access, encrypted storage and an append-only audit trail. None of this is implemented.
- **Out of scope:** legal advice, tax calculation, capacity or validity determinations, live form
  submission and payment.

## Processing description

| Question | Record the firm's answer |
| --- | --- |
| What personal data is processed? | Client, family, executor, attorney, trustee, beneficiary, witness and certificate provider details; asset, liability, valuation and account records; documents and correspondence; identity and AML records |
| Does it include special category data? | Possibly: health and capacity notes, family circumstances, and identity documents. UK GDPR Article 9 requires a condition for processing special category data |
| Who are the data subjects? | Clients, deceased persons, family members, executors, attorneys, trustees, beneficiaries, witnesses, certificate providers and counterparties |
| What is the lawful basis? | Firm to record. For private client work this will commonly be contract, legal obligation or legitimate interests; the ICO guide to lawful basis explains the options. Do not rely on consent where the firm cannot genuinely offer a choice |
| Who are the recipients? | HMCTS, HMRC, OPG, HM Land Registry, Companies House, identity and AML providers, courts and the firm's professional advisers, if those connectors are ever enabled |
| Is any data transferred outside the UK? | Firm to record for each provider; confirm the transfer mechanism and safeguards before enabling a connector |
| How long is data kept? | See [RETENTION.md](RETENTION.md); no period is set in this repository without a source |
| Is automated decision-making used? | No. Rules in `lib/domain.ts` are deterministic checks and review prompts; they do not make decisions about individuals |

## Necessity and proportionality

The repository is designed to minimise data: it uses fictional fixtures, holds no server-side store,
performs no network calls and keeps connector entries to variable names only. A production deployment
must still confirm that each field collected is necessary for the matter, that client data is not
copied into tools that do not need it, and that the retention period is no longer than the applicable
driver requires.

## Risk assessment template

Record likelihood, severity and the residual risk after mitigation. The rows below are prompts, not a
completed assessment.

| Risk to individuals | Example scenario | Proposed mitigation | Residual risk and owner |
| --- | --- | --- | --- |
| Unauthorised access | A device left unlocked or a shared browser profile exposes fictional or, in production, real matter data | Demo holds fictional data only; production requires authentication, role-based access, tenant isolation and device controls | Firm to record |
| Data loss or corruption | Browser data is cleared, or a local storage write fails | Demo shows a storage warning and can reset to fixtures; production requires encrypted backups and restore testing | Firm to record |
| Inaccurate data | A valuation, date or figure is transcribed incorrectly and relied on | Evidence links, deterministic checks and review prompts; practitioner verification remains required | Firm to record |
| Over-retention | Matter records or exports are kept beyond the applicable period | Retention schedule and deletion procedure to be completed; see [RETENTION.md](RETENTION.md) | Firm to record |
| Excessive disclosure to a provider | A connector sends more fields than the service needs | Connector registry records `dataShared` per connector; writes require human approval; no connector is live | Firm to record |
| Unauthorised submission or payment | A workflow submits a form or pays a fee without the client's instructions | No live submission in this build; `validateConnectorUse` blocks any write without recorded human approval | Firm to record |
| Rights requests not handled | A subject access or erasure request is missed | Firm procedure for individual rights; the demo holds no real data | Firm to record |

## Controls

- **In the repository:** fictional data only; offline deterministic rules; no network calls from
  library modules; no credentials or secrets; local storage validation that rejects damaged or
  unsupported data; simulated approval gate scoped to a revision; CSV exports protected against
  formula injection; security headers in `vercel.json`; connector registry that names environment
  variables without values and blocks unapproved writes.
- **Operator action:** complete this DPIA before real data is processed; record lawful basis and any
  Article 9 condition; sign off the risk assessment; put processor contracts and transfer safeguards
  in place; document retention and deletion; define access control and audit; consult the ICO under
  Article 36 if a high residual risk cannot be mitigated.
- **Out of scope:** the repository does not decide whether a DPIA is required, does not carry out
  the assessment and does not provide legal advice.

## Sign-off record

| Role | Name | Decision | Date |
| --- | --- | --- | --- |
| Prepared by |  |  |  |
| Data protection lead or DPO |  |  |  |
| Approving partner or owner |  |  |  |
| Review date agreed |  |  |  |

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Fictional fixtures only; no real client data in the demo | Implemented in repo | `lib/fixtures.ts`, README, `AGENTS.md` |
| No server-side store and no network calls from library modules | Implemented in repo | `docs/ARCHITECTURE.md`; `lib/connectors.ts` |
| Local storage validation for untrusted saved data | Implemented in repo | `lib/storage.ts` |
| Simulated approval gate for revisions | Implemented in repo | `lib/domain.ts` (not an identity check or signature) |
| Connector registry recording data that would be shared | Implemented in repo | `lib/connectors.ts` |
| This DPIA template and risk prompts | Implemented in repo | This document |
| Completed DPIA with lawful basis, Article 9 condition and sign-off | Operator action required | Complete the tables above before processing real data |
| Processor contracts, transfer safeguards and ICO prior consultation where needed | Operator action required | Firm to record |
| Assessment of whether a DPIA is mandatory for the firm's use | Operator action required | ICO DPIA guidance; not decided by this repository |
| Legal advice on the firm's processing | Out of scope | Template only |

## Sources

- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)
- [ICO: Data protection impact assessments (guide to accountability and governance)](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/guide-to-accountability-and-governance/data-protection-impact-assessments/)
- [ICO: A guide to lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/)
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 5 principles, Article 9 special categories, Article 35 DPIA, Article 36 prior consultation)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
