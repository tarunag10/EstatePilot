# Incident and personal data breach response

**Template and control record — not legal advice.** This is an incident response template for a firm
using EstatePilot. It is not legal advice and not a certification of compliance. Legal duties are
cited from the official sources listed under "Sources" and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator) to assign: incident lead, data protection lead or DPO, MLRO, managing partner |
| Version | January 2027 |
| Review date | 1 July 2027, or after any incident or change of provider |

## Purpose

To give a firm a workable procedure for detecting, containing, assessing, recording and notifying a
security incident or personal data breach, including the duty to report certain breaches to the ICO
within 72 hours of becoming aware of them, where feasible.

## Scope

- **Demo (in this repository):** holds fictional data only in the browser. A security issue in the
  demo is still worth reporting (see [SECURITY.md](SECURITY.md)) but is unlikely to involve personal
  data unless a user has ignored the warning and entered real data.
- **Target production:** any incident affecting real client data, credentials, documents, audit
  records or connector credentials held by the firm.
- **Out of scope:** the firm's own disciplinary, insurance and client-relationship decisions, and
  legal advice on whether a particular incident is notifiable.

## The notification duty

The ICO's guide to personal data breaches states that the UK GDPR introduces a duty on organisations
to report certain personal data breaches to the relevant supervisory authority, within **72 hours of
becoming aware of the breach, where feasible**. The ICO also states that if a breach is likely to
result in a high risk of adversely affecting individuals' rights and freedoms, the organisation must
inform those individuals **without undue delay**, and that organisations should have robust breach
detection, investigation and internal reporting procedures in place. The guide notes that the Data
Use and Access Act changed the reporting timescales for breach reports under PECR from 24 hours to
72 hours after becoming aware of the breach.

The 72-hour period is a legal deadline, not a target. If the firm cannot complete its assessment in
time, report what is known within the window and update the ICO as further information becomes
available; confirm the current ICO reporting process before relying on that. **Whether a breach is
notifiable, and what must be said, is a decision for the firm's data protection lead with legal
advice where needed.**

## Response steps

| Step | Action | Owner | Time |
| --- | --- | --- | --- |
| 1. Detect and report | Any staff member who suspects an incident reports it immediately to the incident lead and data protection lead using the firm's contact route | All staff | Immediately |
| 2. Record | Open an incident record: what happened, when, how it was detected, data and individuals affected, systems involved | Incident lead | Same day |
| 3. Contain | Disable accounts or tokens, revoke connector credentials, isolate devices, stop a scheduled connector write, preserve logs | Incident lead | Immediately, in parallel with assessment |
| 4. Assess | Is personal data involved? What categories and volume? Likelihood and severity of risk to individuals? Is it a personal data breach? Is it notifiable to the ICO, to individuals, to other regulators or to insurers? | Data protection lead, with MLRO if AML data is affected | Within the 72-hour window |
| 5. Notify | If notifiable, report to the ICO within 72 hours of becoming aware, where feasible; inform affected individuals without undue delay where the breach is likely to result in a high risk; make any other notification the firm decides is required | Data protection lead and approving partner | Within 72 hours of awareness |
| 6. Remediate | Fix the cause, rotate credentials, restore from backup if needed, tighten access, update the threat model | Incident lead and system owner | Agreed with approving partner |
| 7. Review | Record lessons, update this procedure, the DPIA and the risk register; confirm evidence is retained | Data protection lead | After closure |

## Controls

- **Implemented in the repository:** this response template; the 72-hour ICO reporting duty and the
  individual notification duty recorded from the ICO guide; an assessment and decision record; a
  vulnerability reporting route; fictional data only and no connector credentials in the demo.
- **Operator action required:** named contacts, a breach log, central logging and alerting, an
  evidence preservation procedure and confirmation of the current ICO reporting process.
- **Out of scope:** legal advice on whether a breach is notifiable, and the firm's disciplinary,
  insurance and client-relationship decisions.

## Record of the decision

Keep this alongside the incident record. It is evidence of the assessment even where the decision is
not to notify.

| Field | Entry |
| --- | --- |
| Incident reference and date opened |  |
| Date and time the firm became aware |  |
| Personal data involved (yes/no, categories, approximate number of individuals) |  |
| Risk to individuals and reasoning |  |
| Notifiable to the ICO? (yes/no, with reason) |  |
| Notified to the ICO (date, time, reference) |  |
| Individuals informed? (yes/no, with reason and date) |  |
| Other notifications (insurers, SRA, clients, police) |  |
| Containment and remediation actions |  |
| Decision made by and date |  |

## Demo-specific notes

- Local browser storage holds fictional matter edits only; clearing site data removes them.
- The optional CLI AI adapter is local-only and limited to synthetic fixtures; if an operator
  configures it with real data, treat any resulting provider incident as a potential breach.
- Connector entries are not integrated; there are no connector credentials to revoke in the demo.
- The repository has no server-side log or monitoring. Production must add central logging and
  alerting; see the NCSC logging and monitoring guidance.

## Contacts to complete

| Role | Name | Contact | Deputy |
| --- | --- | --- | --- |
| Incident lead |  |  |  |
| Data protection lead or DPO |  |  |  |
| MLRO |  |  |  |
| Approving partner |  |  |  |
| IT or hosting provider |  |  |  |
| Insurer notification line |  |  |  |

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Incident response template with ICO 72-hour duty and assessment record | Implemented in repo | This document |
| Vulnerability reporting route for the demo | Implemented in repo | [SECURITY.md](SECURITY.md) |
| Demo holds fictional data only; no server-side store or credentials | Implemented in repo | `lib/fixtures.ts`, `lib/connectors.ts` |
| Named incident lead, deputy and contact list | Operator action required | Complete the contacts table |
| Breach log and incident register | Operator action required | Firm to maintain |
| Procedure for ICO notification and individual communication | Operator action required | Confirm current ICO reporting process and record it |
| Central logging, alerting and evidence preservation | Operator action required | Not implemented in the demo |
| Consideration of other notifications (SRA, insurers, clients) | Operator action required | Firm decision, recorded on the incident record |
| Legal advice on notification duties | Out of scope | Template only |

## Sources

- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/) — 72-hour reporting duty, individual notification where high risk, breach reporting timescales under PECR
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 33 notification to the supervisory authority, Article 34 communication to the data subject)
- [NCSC: 10 Steps — Logging and monitoring](https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring)
- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)
- [SRA: Standards and Regulations](https://www.sra.org.uk/solicitors/standards-regulations/)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
