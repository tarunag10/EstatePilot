# AML, customer due diligence and screening

**Template and control record — not legal advice.** This is an anti-money laundering (AML) workflow
template for a private client firm using EstatePilot. It is not legal advice, not a firm-wide risk
assessment and not a certification of compliance. Legal duties are cited from the official sources
listed under "Sources" and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator): money laundering reporting officer (MLRO) and compliance partner |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of regulation, guidance or provider |

## Purpose

To describe the AML controls a firm must operate around a private client matter — customer due
diligence (CDD), source of funds and source of wealth, politically exposed person (PEP) checks and
sanctions screening — and to state plainly which of them EstatePilot does and does not perform.

## Scope

- **Demo (in this repository):** performs **no** identity verification, **no** CDD, **no** PEP check
  and **no** sanctions screening. It holds fictional data only and makes no network calls. The
  connector registry lists screening services as read-only contracts; none is integrated.
- **Target production:** a firm deployment in which CDD and screening results are recorded against
  the matter, with evidence, reviewer identity and an audit trail.
- **Out of scope:** the firm's firm-wide risk assessment, MLRO appointment, staff training, suspicious
  activity reporting decisions and legal advice on the Money Laundering Regulations 2017 or SRA
  requirements.

## Legal and regulatory framework

- The **Money Laundering, Terrorist Financing and Transfer of Funds (Information on the Payer)
  Regulations 2017** (MLR 2017) impose duties on supervised businesses, including customer due
  diligence, risk assessment and record-keeping. Confirm the current text, amendments and how they
  apply to the firm's work against the legislation and the firm's supervisory guidance.
- The **SRA** publishes guidance on AML policies, controls and procedures, on client and matter risk
  assessments, and on firms' AML obligations. The **Law Society** publishes AML guidance for the legal
  sector and **HMRC** publishes guidance for supervised businesses; both are reference material, not a
  substitute for the firm's own procedures.
- The **Proceeds of Crime Act 2002** sets the reporting framework for money laundering and
  suspicious activity. Report concerns internally to the firm's MLRO, who decides whether a report to
  the National Crime Agency is required. Do not tip off a client.
- **Sanctions:** from 28 January 2026 the **UK Sanctions List** is the only source for all UK
  sanctions designations; the OFSI consolidated list of asset freeze targets has closed. Screening
  against any other list is not a substitute.

## Workflow and where EstatePilot stands

| Step | Firm action | EstatePilot position |
| --- | --- | --- |
| 1. Risk assessment | Complete the firm-wide risk assessment; assess each client and matter and record the risk rating | Not performed. No risk-scoring model exists; the repository does not decide risk |
| 2. Identify the client | Identify the client and, where required, beneficial owners, and understand the matter and its purpose | Record fields only; the demo holds fictional data |
| 3. Verify identity | Verify identity using documents, electronic verification or another permitted method; record what was checked and when | Not performed. Identity verification is a connector contract (`govuk-one-login`) and an operator decision on an identity provider |
| 4. Source of funds and wealth | Obtain and evidence source of funds and, where relevant, source of wealth; review for consistency with the matter | Not performed. Free-text notes could be recorded in a production deployment; they are review-only |
| 5. PEP check | Check whether the client or a beneficial owner is a PEP or family member or close associate; apply enhanced measures where required | Not performed. No PEP database is integrated |
| 6. Sanctions screening | Screen clients, beneficial owners and relevant counterparties against the UK Sanctions List at onboarding and on change; record the result and the reviewer's decision on any match | Not performed. `uk-sanctions-list` is recorded as a read-only connector, not integrated |
| 7. Supervision checks | Where dealing with another supervised business, check its registration using the HMRC supervised business register | Not performed. `hmrc-aml-supervision-register` is recorded as a read-only connector, not integrated |
| 8. Enhanced measures | Apply enhanced due diligence where the risk assessment requires it, and record the decision | Not performed |
| 9. Ongoing monitoring | Keep CDD current; review on trigger events and at the firm's review interval | Not performed; no automatic monitoring |
| 10. Record keeping | Keep CDD, screening and transaction records for the period required by the firm's policy and the applicable regulations | Template only; see [RETENTION.md](RETENTION.md). No period is set in this repository |
| 11. Reporting | Escalate to the MLRO; the MLRO decides on any report to the National Crime Agency and records the decision | Not performed; no reporting path exists in the repository |
| 12. Training | Train staff and record completion | Not performed |

## Controls in the repository

- No CDD, PEP or sanctions screening is performed; the repository must not be described as doing so.
- `lib/connectors.ts` records the UK Sanctions List and the HMRC money laundering supervision
  register as **read-only**, `not-integrated` contracts with `dataShared` entries. `validateConnectorUse`
  permits a read in policy terms and blocks any write; no call is made.
- Any future write, submit, sign or pay action — including recording a screening outcome in an
  external system — is blocked by `validateConnectorUse` unless a human approval is recorded.
- The optional CLI AI adapter is limited to synthetic fixtures and cannot approve or submit; it must
  not be used for CDD decisions.
- A production deployment must keep screening results and reviewer decisions with evidence and an
  audit trail; none of this is implemented.

## Operator action required

1. Complete the firm-wide risk assessment and record client and matter risk assessments.
2. Document the CDD procedure, the identity provider chosen, the source of funds and wealth
   requirements and the enhanced due diligence triggers.
3. Define the PEP and sanctions screening process, the frequency of re-screening and the handling of
   possible matches. Record that the UK Sanctions List is the screening source.
4. Name the MLRO and deputy, and record the internal reporting route and decision log.
5. Set the record-keeping period with its source; do not adopt a number without one.
6. Train staff and record completion.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| AML workflow template with CDD, source of funds, PEP and sanctions steps | Implemented in repo | This document |
| Screening connectors recorded as read-only contracts (UK Sanctions List, HMRC supervision register) | Implemented in repo | `lib/connectors.ts`; no live calls |
| Human approval rule blocking unapproved writes | Implemented in repo | `validateConnectorUse`, tested in `tests/connectors.test.ts` |
| No CDD, PEP or sanctions screening performed; no client data in the demo | Implemented in repo | `lib/connectors.ts`, `lib/fixtures.ts` |
| Firm-wide risk assessment and client/matter risk assessments | Operator action required | SRA guidance; firm to complete |
| Identity verification provider selection and procedure | Operator action required | Not implemented |
| PEP and sanctions screening procedure, re-screening interval and match handling | Operator action required | Not implemented |
| MLRO, deputy and internal reporting route | Operator action required | Firm to record |
| Record-keeping period and retention of CDD records | Operator action required | See [RETENTION.md](RETENTION.md); confirm against firm policy |
| Staff training and completion records | Operator action required | Firm to operate |
| Deciding whether a report to the National Crime Agency is required | Out of scope | MLRO decision; the repository has no reporting path |
| Legal advice on the application of the MLR 2017 | Out of scope | Template only |

## Sources

- [Money Laundering, Terrorist Financing and Transfer of Funds (Information on the Payer) Regulations 2017](https://www.legislation.gov.uk/uksi/2017/692/contents)
- [Proceeds of Crime Act 2002](https://www.legislation.gov.uk/ukpga/2002/29/contents)
- [SRA: Your AML obligations](https://www.sra.org.uk/solicitors/resources/money-laundering/guidance-support/)
- [SRA: Anti-money laundering policies, controls and procedures](https://www.sra.org.uk/solicitors/guidance/aml-policies-controls-procedures)
- [SRA: Client and matter risk assessments](https://www.sra.org.uk/solicitors/guidance/client-and-matter-risk-assessments)
- [Law Society: Anti-money laundering guidance for the legal sector](https://www.lawsociety.org.uk/topics/anti-money-laundering/anti-money-laundering-guidance)
- [HMRC: Anti-money laundering guidance for supervised businesses](https://www.gov.uk/hmrc-internal-manuals/anti-money-laundering-guidance-for-supervised-businesses)
- [GOV.UK: The UK Sanctions List](https://www.gov.uk/government/publications/the-uk-sanctions-list)
- [GOV.UK: Moving to a single list for UK sanctions designations, 28 January 2026](https://www.gov.uk/guidance/moving-to-a-single-list-for-uk-sanctions-designations-28-january-2026)
- [GOV.UK: Check if a business is registered for money laundering supervision](https://www.gov.uk/guidance/money-laundering-regulations-supervised-business-register)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
