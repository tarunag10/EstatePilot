# Backup, continuity and recovery

**Template and control record — not legal advice.** This is a backup, business continuity and disaster
recovery template for the EstatePilot demonstration and a firm production deployment. It is not legal
advice and not a certification of recovery capability. Sources are listed under "Sources" and were
checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Repository owner for the demo; firm operations and continuity lead for production |
| Version | January 2027 |
| Review date | 1 July 2027, or after any incident, provider change or restore test |

## Purpose

To state what is backed up, how continuity is maintained when a service is unavailable, and how
recovery is tested. No recovery time or recovery point target is set in this repository: those are
firm decisions that depend on the practice, its clients and its obligations. The firm must set,
record and test its own targets.

## Scope

- **Demo (in this repository):** static site hosted on Vercel; fictional data in the browser's local
  storage; user-downloaded backup files.
- **Target production:** database, object storage, audit export, configuration and secrets, and the
  application deployment.
- **Out of scope:** the firm's wider IT disaster recovery plan, insurer requirements and any
  continuity obligation owed to clients under the firm's retainer.

## Demo backup and recovery

| Item | Position | Recovery action |
| --- | --- | --- |
| Application code and static build | Git repository and Vercel deployments | Redeploy the previous known-good commit or promote the previous Vercel deployment |
| Fictional matter data | Browser local storage on one device only; no server copy | Restore from a user-downloaded JSON backup via the workspace import, or use **Reset synthetic data** to restore fixtures |
| Backup files | JSON exported by the user from the practice overview; validated on import with a size limit | Re-import the file; damaged or unsupported files are rejected safely |
| Local storage failure | Shown as a warning rather than silent data loss | Reset synthetic data or clear site data, then re-import a backup if one exists |
| No server-side store | Nothing to back up or restore on the host | Not applicable |

The demo holds fictional data only. Losing browser-local edits is not a client data loss; do not
treat demo backup files as a records management solution.

## Production backup requirements (operator action required)

| Component | Requirement | Status |
| --- | --- | --- |
| Database | Encrypted backups taken on a firm-defined schedule, retained per policy, stored separately from the primary | Operator action required |
| Document storage | Object versioning and replication or backup; confirm the provider's durability and deletion behaviour | Operator action required |
| Audit export | Append-only sink retained independently of the application so history survives an application incident | Operator action required |
| Configuration and secrets | Secret manager with recovery access and documented rotation; break-glass procedure with dual control | Operator action required |
| Application deployment | Immutable build artefacts and a documented rollback | Operator action required |
| Restoration | Documented restore procedure, tested on a schedule set by the firm; record the date, the data restored and the time taken | Operator action required |
| Targets | Recovery time and recovery point targets set by the firm, recorded and tested; none is set in this repository | Operator action required |

## Continuity

| Scenario | Continuity arrangement |
| --- | --- |
| Application unavailable | Staff fall back to the official service portals (HMCTS, HMRC, OPG) and paper forms, and to the firm's document management system. EstatePilot is a workflow aid, not the system of record |
| Hosting provider outage | Redeploy from the repository to an alternative approved host if the firm has one; otherwise wait for provider recovery and follow the firm's communication plan |
| Object storage outage | Continue drafting offline; do not delete or overwrite local copies until storage is restored |
| Identity provider outage | Use the firm's documented fallback sign-in or pause work on client data; do not bypass authentication |
| Connector provider outage | A matter can proceed manually; no write is queued automatically because no connector is integrated |
| Loss of a device | Revoke sessions, rotate any credentials on the device, restore from backup; report under [INCIDENT-RESPONSE.md](INCIDENT-RESPONSE.md) if personal data is affected |
| Supplier withdrawal | Export data in an open format, confirm deletion of the firm's data by the supplier, migrate to an approved alternative |

## Controls

- **Implemented in the repository:** documented demo backup, reset and redeploy procedure;
  validated backup import; no server-side store to lose; this continuity template.
- **Operator action required:** recovery targets, encrypted backups, restore testing, independent
  audit export retention, secret recovery and a firm continuity plan.
- **Out of scope:** the firm's wider disaster recovery plan, insurer requirements and legal advice
  on continuity obligations.

## Testing and review

- Record every restore test: date, component, backup used, data verified, time taken, issues found
  and actions.
- Review this plan at the stated review date and after any incident or material provider change.
- The firm sets the test frequency; it is not set here.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Demo backup, reset and redeploy procedure | Implemented in repo | This document; README; `lib/storage.ts` validates imported backups |
| No server-side store to back up in the demo | Implemented in repo | `docs/ARCHITECTURE.md`, `next.config.ts` |
| Continuity and recovery template with no invented targets | Implemented in repo | This document |
| Recovery time and recovery point targets | Operator action required | Firm to set, record and test |
| Encrypted database and object storage backups | Operator action required | Not implemented |
| Audit export retained independently of the application | Operator action required | Connector contract only (`audit-export`) |
| Restore testing with recorded evidence | Operator action required | Firm to operate |
| Continuity plan for staff, clients and suppliers | Operator action required | Firm to document |
| Legal or insurance advice on continuity obligations | Out of scope | Template only |

## Sources

- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)
- [NCSC: 10 Steps — Logging and monitoring](https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 32 security of processing, including availability and resilience)
- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
