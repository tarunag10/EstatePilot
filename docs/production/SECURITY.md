# Security policy

**Template and control record — not legal advice.** This is a security policy template for the
EstatePilot repository and for a firm that deploys it. It is not a security certification, not a
penetration test report and not legal advice. Sources are listed under "Sources" and were checked on
1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Repository owner for the demo; firm security lead for a production deployment |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of architecture, provider or dependency |

## Purpose

To state the security posture of the static demonstration, how to report a vulnerability, how
dependencies are managed, and the controls a firm must add before processing real client data.

## Scope

- **In scope:** the EstatePilot repository, its static Vercel deployment, the offline connector
  registry and CLI, and the optional local-only AI adapter.
- **Out of scope:** the firm's own devices, network and identity provider; Vercel's and other
  providers' internal security; legal advice on security duties.

## Security posture of the static demo

- Static export (`output: "export"`); no server-side code, database, API route or service secret.
- Fictional data only (`lib/fixtures.ts`); the workspace must never hold real client or personal
  information.
- No authentication and no roles; state lives in this browser's local storage, which is not
  encrypted, not tenant-isolated and not audit-grade.
- Library modules make no network calls. The only optional outbound path is the local-only CLI AI
  adapter, which requires an explicit flag and a configured endpoint, accepts HTTPS or loopback HTTP,
  and is limited to synthetic fixtures.
- The connector registry and CLI perform no network calls and print environment variable names only.
- Security headers in `vercel.json`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: no-referrer`, `Permissions-Policy` disabling camera, microphone, geolocation and
  payment, and `Cross-Origin-Opener-Policy: same-origin`. No `Content-Security-Policy` is configured.
- Error, global error and not-found screens provide recovery without exposing stack details to
  users.

## Vulnerability disclosure

1. **Do not include real client data** in any report, screenshot or reproduction. Use fictional
   fixtures or a minimal synthetic example.
2. Report privately to the repository owner through the private security contact published for the
   repository (for example a GitHub security advisory). Do not open a public issue for an
   unpatched vulnerability.
3. Include the affected version or commit, the component, steps to reproduce, impact and any
   suggested fix.
4. The repository owner will acknowledge the report, assess severity, agree a remediation and
   disclosure timetable with the reporter, and credit the reporter where they wish.
5. No bug bounty or payment is offered unless separately agreed in writing.
6. A firm deploying the software should publish its own contact route and record reports in its
   incident log; see [INCIDENT-RESPONSE.md](INCIDENT-RESPONSE.md).

## Dependency policy

- Runtime dependencies are kept small and declared in `package.json`; the lockfile is committed and
  installs should use `npm ci`.
- Dependabot (`.github/dependabot.yml`) and CodeQL (`.github/workflows/codeql.yml`) are configured.
  Configuration is not evidence of a successful remote run; the operator must confirm the workflows
  execute and triage the results.
- Review dependency updates before merging: check the changelog, the diff, the licence and whether
  the update is needed. Do not merge a major update without running `npm run verify` and the browser
  suite.
- Do not add a dependency that performs network calls from a library module, reads credentials, or
  duplicates functionality already in the standard library or the repository.
- Record any new dependency and its purpose in the pull request. Remove unused dependencies.
- For production, add software composition analysis, an SBOM and a documented patch window; the
  window is a firm decision and is not set in this repository.

## Secrets and configuration

- `.env.example` lists variable **names** only; it contains no values.
- Connector environment keys are names only (`lib/connectors.ts`); `connectorReadiness` reports
  presence without returning values, and the CLI never prints a value.
- Never commit real credentials, tokens, certificates or keys. Production values belong in the
  hosting platform's secret manager, scoped to the service and rotated on a firm-defined schedule.
- The public demo needs no secrets. Do not set `ESTATEPILOT_AI_*` values or connector credentials in
  the Vercel demo project.

## Production hardening checklist (operator action required)

| Area | Requirement |
| --- | --- |
| Identity | Firm identity provider with multi-factor authentication; named users; session expiry |
| Authorisation | Role-based access control separating preparer, reviewer and approver; server-side checks on every request |
| Tenancy | Tenant isolation with tests that attempt cross-tenant access |
| Data protection | Encryption at rest and in transit; key management; documented retention and deletion |
| Audit | Append-only audit export with authenticated actor identity; server-side approval enforcement |
| Application | Content-Security-Policy, secure cookies, CSRF protection, input limits, output encoding |
| Assurance | Penetration test before go-live and after material change; remediation tracked to closure |
| Monitoring | Central logging and alerting; see the NCSC logging and monitoring guidance |
| Suppliers | Due diligence, data processing agreements, sub-processor review and exit plans |
| Continuity | Backups and restore testing; see [BCDR.md](BCDR.md) |

## Controls

- **Implemented in the repository:** fictional data only; static export with security headers; no
  server-side store or secrets; environment variable names only; offline connector CLI; Dependabot
  and CodeQL configuration; this policy and disclosure route.
- **Operator action required:** content security policy, authentication and authorisation, tenancy,
  encryption, audit, dependency triage, penetration testing and a published private security
  contact.
- **Out of scope:** the firm's devices, network and identity provider; provider internal security;
  legal advice on security duties.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Static demo with no server-side store or secrets; fictional data only | Implemented in repo | `next.config.ts`, `lib/fixtures.ts`, `docs/ARCHITECTURE.md` |
| Security headers (nosniff, frame deny, no-referrer, permissions policy, COOP) | Implemented in repo | `vercel.json` |
| Error, global error and not-found recovery screens | Implemented in repo | `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` |
| Environment variable names only; readiness check returns no values | Implemented in repo | `.env.example`, `lib/connectors.ts`, `scripts/connectors.ts` |
| Offline connector CLI; no network calls | Implemented in repo | `scripts/connectors.ts` |
| Dependabot and CodeQL configuration | Implemented in repo (configuration only) | `.github/dependabot.yml`, `.github/workflows/codeql.yml` |
| Security policy and vulnerability disclosure route | Implemented in repo | This document |
| Content-Security-Policy header | Operator action required | Not configured in `vercel.json` |
| Private security contact and acknowledgement service level | Operator action required | Repository owner or deploying firm to publish |
| Dependency alert triage, SBOM and patch window | Operator action required | Firm to operate |
| Authentication, authorisation, tenancy, encryption and audit | Operator action required | Not implemented; see [DEPLOYMENT.md](DEPLOYMENT.md) |
| Penetration test before go-live | Operator action required | Firm to commission |
| Legal advice on security duties | Out of scope | Template only |

## Sources

- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)
- [NCSC: 10 Steps — Logging and monitoring](https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 32 security of processing)
- [GOV.UK: Using your GOV.UK One Login](https://www.gov.uk/using-your-gov-uk-one-login)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
