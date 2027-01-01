# Production governance pack

**Template and control record — not legal advice.** This pack records what the EstatePilot repository
implements, what a firm deploying it would have to do, and what is deliberately out of scope. It is
not legal advice, not a certification, and not a substitute for the firm's own policies, its
compliance officer's judgement or external advice. Legal duties are cited from official sources
checked on 1 January 2027; confirm currency before relying on any citation.

| Field | Value |
| --- | --- |
| Scope | EstatePilot repository at version 0.7.0 plus the January 2027 governance build |
| Status | Templates and control records for operator completion |
| Version | January 2027 |
| Review date | 1 July 2027, or sooner if the architecture, providers or applicable law change |

## Purpose

This pack gives a firm a single, auditable starting point for the controls that surround private
client work: data protection, records of processing, retention, security, incident response, anti-money
laundering, client care, data classification, deployment, accessibility and continuity. Each
document states its purpose, scope and controls, then separates **what the repository implements**
from **what the operator must do** and **what is out of scope**.

## Scope

The repository is a static Next.js export hosted on Vercel for a fictional demonstration. It holds
eight wholly fictional matters in `lib/fixtures.ts`, runs deterministic rules in `lib/domain.ts`, and
persists fictional edits in this browser's local storage through `lib/storage.ts`. It has no
authentication, no server-side store, no service secrets and no live submission. The January 2027
build adds an offline connector registry (`lib/connectors.ts`), an offline connector CLI
(`scripts/connectors.ts`) and this pack. The target production architecture is described in
[DEPLOYMENT.md](DEPLOYMENT.md) and [THREAT-MODEL.md](THREAT-MODEL.md); none of it is implemented.

## Document index

| Document | Purpose |
| --- | --- |
| [DPIA.md](DPIA.md) | Data protection impact assessment template for private client work |
| [ROPA.md](ROPA.md) | Records of processing activities (UK GDPR Article 30) |
| [RETENTION.md](RETENTION.md) | Retention and deletion schedule template, with drivers rather than invented periods |
| [THREAT-MODEL.md](THREAT-MODEL.md) | STRIDE-style threat model for the demo and the target architecture |
| [SECURITY.md](SECURITY.md) | Security policy, vulnerability disclosure and dependency policy |
| [INCIDENT-RESPONSE.md](INCIDENT-RESPONSE.md) | Incident and personal data breach response, including the 72-hour ICO duty |
| [AML-CDD.md](AML-CDD.md) | AML/CDD, source of funds, PEP and sanctions screening workflow |
| [CLIENT-CARE.md](CLIENT-CARE.md) | Client care, engagement, terms of business and conflict checks |
| [DATA-CLASSIFICATION.md](DATA-CLASSIFICATION.md) | Data classification and handling rules |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment runbook for the Vercel fictional demo and the target architecture |
| [ACCESSIBILITY.md](ACCESSIBILITY.md) | Accessibility statement, testing evidence and known gaps |
| [BCDR.md](BCDR.md) | Backup, continuity and recovery |
| [CONNECTORS.md](../CONNECTORS.md) | Connector contract summary, data sharing and the approval rule for writes |

## Controls — control matrix

Status values: **Implemented in repo** (present in this repository and exercisable offline),
**Operator action required** (a firm must complete or decide it before real client data is used),
**Out of scope** (deliberately not provided by this repository).

| Control area | Status | Where it sits |
| --- | --- | --- |
| Fictional data only in the public demo | Implemented in repo | `lib/fixtures.ts`, README, `AGENTS.md` |
| Deterministic, offline domain rules and checks | Implemented in repo | `lib/domain.ts`, `lib/workspace.ts`, `lib/import.ts` |
| Versioned local browser storage with input validation | Implemented in repo | `lib/storage.ts` (device-local, not encrypted, not audit-grade) |
| Simulated, revision-scoped approval gate | Implemented in repo | `lib/domain.ts` (records a fictional reviewer decision, not an identity check) |
| No secrets in the repository; environment names only | Implemented in repo | `.env.example`, `lib/connectors.ts` |
| Connector registry with human approval rule for writes | Implemented in repo | `lib/connectors.ts`, `scripts/connectors.ts`, `docs/CONNECTORS.md` |
| Security headers on the static deployment | Implemented in repo | `vercel.json` (no Content-Security-Policy configured) |
| Error, global error and not-found recovery screens | Implemented in repo | `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` |
| Unit tests, static build and selected automated accessibility scans | Implemented in repo | `tests/`, `docs/TEST-RESULTS.md` |
| Dependency update and static analysis configuration | Implemented in repo (configuration only, not executed in this environment) | `.github/dependabot.yml`, `.github/workflows/codeql.yml` |
| Governance document set | Implemented in repo | `docs/production/` |
| Authentication, role-based access control and tenant isolation | Operator action required | Not present; see [DEPLOYMENT.md](DEPLOYMENT.md) |
| Encrypted database and object storage | Operator action required | Not present; connector contract only (`s3-document-storage`) |
| Immutable, append-only audit trail | Operator action required | Not present; connector contract only (`audit-export`) |
| Completed DPIA and lawful basis record | Operator action required | [DPIA.md](DPIA.md) |
| Completed records of processing activities | Operator action required | [ROPA.md](ROPA.md) |
| Approved retention and deletion schedule | Operator action required | [RETENTION.md](RETENTION.md) |
| Breach log, incident contacts and ICO notification procedure | Operator action required | [INCIDENT-RESPONSE.md](INCIDENT-RESPONSE.md) |
| Firm-wide AML risk assessment, CDD, PEP and sanctions screening | Operator action required | [AML-CDD.md](AML-CDD.md) |
| Client care letters, terms of business and conflict checks | Operator action required | [CLIENT-CARE.md](CLIENT-CARE.md) |
| Independent accessibility audit and published statement | Operator action required | [ACCESSIBILITY.md](ACCESSIBILITY.md) |
| Backups, restore testing and continuity arrangements | Operator action required | [BCDR.md](BCDR.md) |
| Penetration test, vulnerability disclosure contact and supplier due diligence | Operator action required | [SECURITY.md](SECURITY.md) |
| Legal advice, tax calculation, capacity or validity determinations | Out of scope | README; `lib/domain.ts` is review-only for these questions |
| Live submission to HMCTS, HMRC, OPG or any payment service | Out of scope | `lib/connectors.ts` records contracts only; no live calls |
| Holding client money | Out of scope | The application does not receive or hold client money; see [CLIENT-CARE.md](CLIENT-CARE.md) |

## How to use this pack

1. Read [DEPLOYMENT.md](DEPLOYMENT.md) and [THREAT-MODEL.md](THREAT-MODEL.md) to understand what the
   static demo is and is not.
2. If the firm intends to process real client data, complete [DPIA.md](DPIA.md), [ROPA.md](ROPA.md)
   and [RETENTION.md](RETENTION.md) first and record the firm's decisions and approvers.
3. Complete the operator-action rows in each status table, assign owners and record evidence.
4. Review the pack at the stated review date, and again on any change of architecture, provider,
   jurisdiction or applicable law.
5. Do not enter real client or personal information into the public demo.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Governance document set created and indexed | Implemented in repo | This file and the twelve documents above |
| Control matrix maintained with each release | Operator action required | Assign an owner and review at the stated date |
| Completion of each operator-action row | Operator action required | Tracked in each document's status table |
| Legal review of firm policies and terms | Out of scope | The pack is not legal advice |

## Sources

- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents)
- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)
- [SRA: Standards and Regulations](https://www.sra.org.uk/solicitors/standards-regulations/)
- [SRA: Accounts Rules 2019](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/)
- [Money Laundering, Terrorist Financing and Transfer of Funds (Information on the Payer) Regulations 2017](https://www.legislation.gov.uk/uksi/2017/692/contents)
- [Limitation Act 1980](https://www.legislation.gov.uk/ukpga/1980/58/contents)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
