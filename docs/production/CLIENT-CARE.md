# Client care, engagement and conflicts

**Template and control record — not legal advice.** This is a client care and engagement template for
a private client firm using EstatePilot. It is not legal advice, not terms of business and not a
certification of compliance. Legal duties are cited from the official sources listed under "Sources"
and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator): supervising partner and compliance officer |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of terms, regulator or scope of work |

## Purpose

To set out the client care, engagement, terms of business and conflict-check controls a firm should
have in place around private client work, and to record that EstatePilot does not perform client
intake, conflict checks or engagement. It is a prompt for the firm's own documents, not a substitute
for them.

## Scope

- **Demo (in this repository):** no client onboarding, no engagement letter, no terms of business, no
  conflict register and no billing. It creates fictional matters from templates and records fictional
  approvals. Creating a fictional matter is not a conflict check and must not be treated as one.
- **Target production:** a firm deployment in which a new matter requires a recorded engagement, a
  conflict check and a client care letter before substantive work begins.
- **Out of scope:** the firm's terms of business, fee agreements, complaints handling decisions,
  insurance notifications and legal advice on the SRA Standards and Regulations.

## Controls the firm should operate

| Control | What good looks like | EstatePilot position |
| --- | --- | --- |
| Engagement | Written retainer or client care letter before work starts, identifying the client, the matter, the scope and what is excluded | Not performed. No engagement record exists |
| Scope and variation | Scope recorded and confirmed when the matter changes; instructions outside scope are declined or re-scoped in writing | Not performed |
| Costs and funding | Costs information, billing basis and any money on account explained at the outset and when they change | Not performed. The application does not calculate fees or bill |
| Client money | If the firm receives money on account or holds client money, the SRA Accounts Rules 2019 apply to the firm. The application does not receive, hold or move client money | Out of scope for the application; firm procedure required |
| Complaints | Complaints procedure explained at the outset, complaints recorded and handled, and signposting to the Legal Ombudsman where applicable | Not performed |
| Conflict checks | Check the prospective client and matter against existing and former clients, other parties, the firm's own interests and any personal interests of staff; record the search, the result and the decision; use information barriers where appropriate | Not performed. There is no conflict register or search |
| Identity and AML | Identity and CDD completed before the matter proceeds | Not performed; see [AML-CDD.md](AML-CDD.md) |
| Capacity and vulnerability | Consider capacity and vulnerability and record the approach taken; do not decide capacity automatically | Review prompts only; the repository makes no capacity determination |
| File review and supervision | Supervisory review recorded at agreed points; approval bound to a revision | A simulated, revision-scoped approval exists in the demo; it is not a supervision record |
| Ending the retainer | Confirmed in writing; file and documents returned or retained per policy | Not performed |
| Records | Matter file kept per the firm's retention policy | See [RETENTION.md](RETENTION.md) |

## Conflict check procedure template

| Step | Action | Record |
| --- | --- | --- |
| 1 | Identify the client, all other parties, the executors, attorneys, trustees and beneficiaries named in the instructions | Names and roles |
| 2 | Search existing and former client records, including closed matters, for the names and related entities | Search terms, date, system searched |
| 3 | Check the firm's own interests, staff personal interests and any prior involvement of the fee earners | Declarations and result |
| 4 | Assess whether a conflict exists or a significant risk of one arises; decide whether to decline, seek informed consent where permitted, or act with information barriers | Decision, reason, approver, date |
| 5 | Repeat the check when a new party or new matter is added | Repeat record |

## Controls in the repository

- The demo makes no client intake or conflict check; all matters are fictional and created from
  templates. A new matter copies no previous client records, evidence or approval.
- The approval control is a **simulated** reviewer decision for the current revision, not an identity
  check, not a signature and not evidence of supervision. The README describes it as a fictional
  reviewer decision, and `docs/ARCHITECTURE.md` records the same limit.
- No fees, costs, client money or billing functions exist. The application must not be used to hold
  client money.
- Reports, letters and draft wills carry a fictional-data notice; CSV and JSON exports do not, so
  check any export before sharing. All exports from the demo must contain fictional data only.

## Operator action required

1. Adopt and issue client care letters and terms of business that meet the firm's regulatory
   obligations; record the client's agreement.
2. Operate a conflict register and search procedure covering existing clients, former clients, other
   parties, firm interests and staff interests; record decisions.
3. Document the complaints procedure and how it is explained at the outset.
4. Confirm the firm's position on client money and, where applicable, operate the SRA Accounts Rules
   2019 controls outside this application.
5. Define supervision and file review points and how approvals are evidenced.
6. Train staff that the demo approval and fictional matters are not client care records.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Client care, engagement and conflict check template | Implemented in repo | This document |
| No client onboarding, conflict register, billing or client money functions | Implemented in repo | `app/`, `lib/domain.ts`; README |
| Fictional matters only; no previous client records copied | Implemented in repo | `lib/fixtures.ts`, `lib/workspace.ts` |
| Approval labelled as simulated and revision-scoped | Implemented in repo | README, `docs/ARCHITECTURE.md`, `lib/domain.ts` |
| Client care letters, terms of business and costs information | Operator action required | Firm documents |
| Conflict register and search procedure with recorded decisions | Operator action required | Not implemented |
| Complaints procedure and signposting | Operator action required | Firm procedure |
| Client money controls under the SRA Accounts Rules 2019 | Operator action required | Firm procedure; the application does not hold client money |
| Supervision and file review records | Operator action required | Firm procedure |
| Legal advice on the firm's terms of business | Out of scope | Template only |

## Sources

- [SRA: Standards and Regulations](https://www.sra.org.uk/solicitors/standards-regulations/)
- [SRA: Principles](https://www.sra.org.uk/solicitors/standards-regulations/principles/)
- [SRA: Accounts Rules 2019](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/)
- [SRA: Your AML obligations](https://www.sra.org.uk/solicitors/resources/money-laundering/guidance-support/)
- [Law Society: Anti-money laundering guidance for the legal sector](https://www.lawsociety.org.uk/topics/anti-money-laundering/anti-money-laundering-guidance)
- [ICO: A guide to lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
