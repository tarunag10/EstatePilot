# Deployment runbook

**Template and control record — not legal advice.** This is a deployment runbook for the EstatePilot
static demonstration and a template for the target production architecture. It is not legal advice,
not a certification and not a guarantee that a deployment is fit for client data. Sources are listed
under "Sources" and were checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Repository owner for the demo; firm operations lead for a production deployment |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of hosting, architecture or provider |

## Purpose

To give the exact steps for deploying and verifying the fictional Vercel demonstration, and to set
out the architecture, gates and operator actions required before any deployment handles real client
data.

## Scope

- **In scope:** deployment of the static fictional demonstration to Vercel, verification of that
  deployment, rollback, and the target production architecture a firm would need before processing
  real client data.
- **Out of scope:** the firm's network, endpoint management and identity provider; legal or insurance
  advice on deployment.

## Controls

- **Implemented in the repository:** static export with security headers; no server-side store,
  secrets or network calls; fictional data only; offline connector CLI; documented rollback and
  reset procedure.
- **Operator action required:** content security policy, production hosting, identity, authorisation,
  tenancy, encryption, audit, server-side approval enforcement, monitoring and the go-live gate.
- **Out of scope:** legal advice on deployment and processing; hosting provider internal controls.

## Part 1 — the fictional Vercel demonstration

### What is deployed

- A Next.js static export (`output: "export"` in `next.config.ts`), with unoptimised images and the
  `X-Powered-By` header disabled.
- Security headers from `vercel.json`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: no-referrer`, `Permissions-Policy` disabling camera, microphone, geolocation and
  payment, and `Cross-Origin-Opener-Policy: same-origin`. There is no `Content-Security-Policy`.
- Fictional fixtures from `lib/fixtures.ts`; state in this browser's local storage only. No
  server-side store, no API routes, no authentication and no service secrets.
- The connector registry (`lib/connectors.ts`) and CLI (`scripts/connectors.ts`) are documentation
  and tooling only. They are not imported by the browser application and make no network calls.

### Runbook

1. Use Node.js 24 or later (`node --version`; the January 2027 build was checked on Node 26).
2. Install from the lockfile: `npm ci`.
3. Run the release check: `npm run verify` (lint, typecheck, unit tests, static production build).
4. Optional browser suite: `npx playwright install chromium` then `npm run test:browser`.
5. Check the connector tooling offline:
   - `node --experimental-strip-types scripts/connectors.ts list`
   - `node --experimental-strip-types scripts/connectors.ts check`
   - `node --experimental-strip-types --test tests/connectors.test.ts`
6. Deploy the static export to the Vercel project as usual. **Do not set environment variables,
   connector credentials or `ESTATEPILOT_AI_*` values in the demo project.** The demo needs none, and
   the public site must not hold secrets.
7. After deployment, confirm the security headers are present on the response and that the site
   loads without console errors.
8. Confirm the public notice tells users the demo is fictional and that no real client or personal
   information may be entered.

### Rollback and recovery

- Roll back by redeploying the previous known-good commit or promoting the previous Vercel
  deployment.
- There is no server-side data to restore. Users can restore the fixtures with **Reset synthetic
  data**; clearing browser data also removes local edits. See [BCDR.md](BCDR.md).

### Rules for operators of the demo

- Fictional data only. Never enter real client or personal information.
- Do not describe the demo as a live filing, payment or identity service.
- Do not enable connectors, provider credentials or the AI adapter against the public deployment.

## Part 2 — target production architecture

None of this is implemented. It is the minimum shape a firm would need before processing real client
data, consistent with `docs/ARCHITECTURE.md`.

| Component | Requirement | Status |
| --- | --- | --- |
| Hosting | Firm-controlled hosting with TLS, WAF and monitored ingress | Operator action required |
| Identity | Firm identity provider with multi-factor authentication; consider GOV.UK One Login only where the firm is eligible | Operator action required |
| Authorisation | Role-based access control separating preparer, reviewer and approver; server-side checks on every request | Operator action required |
| Tenancy | Tenant isolation per firm and per client where required, with tests that attempt cross-tenant access | Operator action required |
| Application server | Server-side write authority; the browser is never the authority for approvals or submissions | Operator action required |
| Database | Encrypted relational store with revisions, evidence links and approval records | Operator action required |
| Document storage | Encrypted object storage with versioning and a bucket policy limited to the firm; see the `s3-document-storage` connector contract | Operator action required |
| Audit | Append-only export to a firm-controlled sink with authenticated actor identity; see the `audit-export` connector contract | Operator action required |
| Connector gateway | Server-side component holding credentials, enforcing `validateConnectorUse` and logging every call | Operator action required |
| Retention and deletion | Scheduled jobs that cover primary store, object versions, caches, exports and backups; see [RETENTION.md](RETENTION.md) | Operator action required |
| Monitoring and logging | Central logging, alerting and evidence preservation; see NCSC logging and monitoring guidance | Operator action required |
| Backup and continuity | Encrypted backups, restore testing and a documented continuity plan; see [BCDR.md](BCDR.md) | Operator action required |
| Governance | Completed DPIA, ROPA and retention schedule; supplier contracts; penetration test | Operator action required |

### Configuring connector environment keys

- Variable names are declared in `lib/connectors.ts` and listed in [docs/CONNECTORS.md](../CONNECTORS.md).
  No values are present in the repository.
- Store values in the hosting platform's secret manager, scoped to one service or connector and
  rotated on a firm-defined schedule.
- Run `node --experimental-strip-types scripts/connectors.ts check` on the target environment to see
  which declared names are present. It prints names only, never values.
- Never expose connector credentials to the browser bundle or a public deployment.

### Approval rule

Any write, submit, sign or pay action requires a recorded human approval. In this repository the rule
is enforced by `validateConnectorUse` in `lib/connectors.ts` and exercised by
`tests/connectors.test.ts`. A production deployment must enforce the same rule server-side and record
the approver's identity, the revision and the reason.

### Go-live gate

Do not process real client data until all of the following are recorded: completed DPIA with
sign-off; completed ROPA; approved retention schedule; incident contacts and breach log; AML
procedures and MLRO; client care and conflict procedures; role-based access and tenant isolation
tested; encryption and key management in place; audit export verified; backups restored in a test;
penetration test findings remediated or accepted; accessibility audit completed; suppliers under
contract; and the operator has confirmed the deployment is in scope for the firm's insurance.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Static demo deployment runbook | Implemented in repo | This document; `next.config.ts`, `vercel.json` |
| Security headers on the static deployment | Implemented in repo | `vercel.json` (no CSP) |
| No environment variables or secrets required for the demo | Implemented in repo | `.env.example`; `lib/connectors.ts` |
| Offline connector CLI for list, show, check, manifest and plan | Implemented in repo | `scripts/connectors.ts` |
| Rollback and reset procedure for the demo | Implemented in repo | This document; README |
| Content-Security-Policy header | Operator action required | Not configured |
| Production hosting, identity, authorisation, tenancy, encryption and audit | Operator action required | Not implemented |
| Server-side approval enforcement and connector gateway | Operator action required | Not implemented |
| Go-live gate evidence and sign-off | Operator action required | Firm to record |
| Legal advice on deployment and processing | Out of scope | Template only |

## Sources

- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)
- [NCSC: 10 Steps — Logging and monitoring](https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring)
- [GOV.UK: Using your GOV.UK One Login](https://www.gov.uk/using-your-gov-uk-one-login)
- [Amazon S3 API reference](https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html)
- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
