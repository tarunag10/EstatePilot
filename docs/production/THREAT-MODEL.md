# Threat model

**Template and control record — not legal advice.** This is a working threat model for the EstatePilot
static demonstration and for the target production architecture. It is not a security certification,
not a penetration test report and not legal advice. Sources are listed under "Sources" and were
checked on 1 January 2027.

| Field | Value |
| --- | --- |
| Owner | Firm (operator) to assign, with the security lead |
| Version | January 2027 |
| Review date | 1 July 2027, or on any change of architecture, provider or deployment |

## Purpose

To set out the assets, trust boundaries, STRIDE threats and mitigations for two states: the static
demo as shipped, and the production architecture a firm would need before processing real client
data. The demo's main control is that it holds fictional data only; that control disappears the moment
real data is entered, which is why the production column matters.

## Scope

- **Static demo:** Next.js static export on Vercel (`output: "export"`), browser-only state in local
  storage, no authentication, no server-side store, no network calls from library modules, optional
  local-only CLI AI adapter for synthetic fixtures.
- **Target production:** authenticated multi-user deployment with role-based access, tenant
  isolation, encrypted database and object storage, append-only audit export, approved connectors and
  a monitored network boundary.
- **Out of scope:** the firm's own network, endpoint management and identity provider, which are
  assumed to be controlled by the firm.

## Assets

| Asset | Where it lives in the demo | Sensitivity |
| --- | --- | --- |
| Matter records and evidence links | Browser local storage and in-memory React state | Fictional in the demo; confidential client data in production |
| Exported documents and data | Files downloaded by the user (HTML, Word, CSV, JSON, print/PDF) | Fictional in the demo; confidential in production |
| Approval decisions and review history | Browser local storage | Fictional in the demo; accountability record in production |
| Connector credentials | None held; environment names only | Secret in production |
| Audit trail | Local activity list only, not audit-grade | High in production |
| Source code and build pipeline | Git repository, npm dependencies, Vercel deployment | Integrity matters |

## Trust boundaries

1. **Browser ↔ local storage.** Any script or person with access to the browser profile can read or
   modify stored data. `lib/storage.ts` validates structure and types but cannot stop a user editing
   their own copy.
2. **Browser ↔ Vercel static host.** The host serves static files only; there is no server-side
   component, database or secret in the demo.
3. **Browser ↔ external services (not present).** No connector is integrated; the registry in
   `lib/connectors.ts` describes future boundaries.
4. **Future application ↔ connector gateway.** Production would add a server-side gateway holding
   credentials, enforcing approval and logging every call.
5. **Build pipeline ↔ dependency supply chain.** npm packages and GitHub Actions run with the
   repository's permissions.

## STRIDE analysis — static demo

| Threat | Example | Current position | Residual risk / operator action |
| --- | --- | --- | --- |
| **Spoofing** | Anyone with the device or browser profile opens the workspace and acts as a reviewer | No authentication exists; the demo approval is a fictional reviewer decision, not an identity check. Fictional data only limits impact | Production requires authentication, named users and role checks; do not use the demo for real data |
| **Tampering** | A user edits local storage or a backup JSON file to change a figure, approval or finding | `lib/storage.ts` validates untrusted stored and imported data (types, enums, pence bounds, unique IDs, limits) and rejects damaged or unsupported data. Validation is not an integrity guarantee; a user may still edit their own fictional copy | Production needs server-side authority, document and record hashes and an append-only audit trail |
| **Repudiation** | A reviewer denies having approved a revision | The approval record names a reviewer and revision but is not signed, not identity-bound and stored only in the browser; the activity list is bounded and not audit-grade | Production requires an append-only audit export (`audit-export` contract) with authenticated actor identity |
| **Information disclosure** | Fictional data on a shared screen or in a downloaded export; a cross-site scripting flaw reads local storage | React escapes rendered strings; reports, letters and draft wills carry a fictional-data notice; CSV export prefixes formula-leading values; `vercel.json` sets `Referrer-Policy: no-referrer` and `X-Frame-Options: DENY`. Local storage is unencrypted. No Content-Security-Policy header is configured | Do not enter real data. Production requires encryption at rest and in transit, CSP, access control and tenant isolation |
| **Denial of service** | Browser storage quota is exhausted or the tab crashes | A storage failure shows a warning instead of failing silently; error and global-error screens recover the UI; data is fictional | Production requires monitoring, backups and capacity planning |
| **Elevation of privilege** | A user gains access to another user's or another firm's matters | No roles, tenants or server exist in the demo; one browser holds one fictional workspace | Production requires role-based access control, tenant isolation and tested authorisation checks |
| **Supply chain** | A malicious or vulnerable npm dependency | Five runtime dependencies (`next`, `react`, `react-dom`, `lucide-react`, `docx`); lockfile committed; Dependabot and CodeQL configured but not executed in this environment | Operator to review alerts, pin updates and run `npm ci`; see [SECURITY.md](SECURITY.md) |
| **Prompt injection or model error** | A model returns text that looks like an instruction or a finding | The web app makes no model calls; the optional CLI adapter is local-only, selects immutable fictional fixtures, checks exact quotes and cannot approve or submit | Treat model output as untrusted draft text; never enable the adapter with real data |

## STRIDE analysis — target production architecture

| Threat | Example | Required control | Status |
| --- | --- | --- | --- |
| **Spoofing** | Stolen credentials used to sign in as a fee earner | Firm identity provider with multi-factor authentication, session expiry, device controls; consider GOV.UK One Login only where the firm is eligible | Operator action required |
| **Tampering** | A record or approval is altered after the fact | Server-side write authority, optimistic concurrency with revision numbers, SHA-256 document hashes, approval bound to a revision and actor | Operator action required |
| **Repudiation** | A dispute about who approved a submission or payment | Append-only audit export to a firm-controlled sink, write-only token, retention per policy | Operator action required (`audit-export` contract) |
| **Information disclosure** | Cross-tenant read, over-broad connector payload, unencrypted backup | Tenant-scoped queries, role checks on every request, field-level minimisation per `dataShared`, encryption at rest and in transit, CSP, least-privilege provider keys, redaction of logs | Operator action required |
| **Denial of service** | Provider outage or storage failure blocks a deadline | Offline fallback via official portals and paper forms; monitored backups; restore testing; see [BCDR.md](BCDR.md) | Operator action required |
| **Elevation of privilege** | A read-only user triggers a submission or payment | Role model separating preparer, reviewer and approver; `validateConnectorUse` requires recorded human approval for any write, submit, sign or pay action; connector credentials held server-side, not in the browser | Operator action required |
| **Supply chain** | Compromised dependency or CI action | Dependency review, pinned versions, least-privilege CI tokens, CodeQL, Dependabot alerts triaged, vendor due diligence | Operator action required |

## Connector-specific threats

- **Credential exposure:** the registry stores environment variable **names** only; `.env.example`
  contains no values. Production must store values in a secret manager, never in the repository or
  the browser bundle.
- **Over-sharing:** each connector lists `dataShared`. Before enabling any connector, confirm the
  payload is limited to what the official service requires.
- **Unapproved write:** `validateConnectorUse` blocks any write, submit, sign or pay action unless
  `humanApproved` is recorded. The rule is enforced in code and tested; in production it must also
  be enforced server-side.
- **Sanctions screening data quality:** screening against the UK Sanctions List (the only source for
  UK designations since the OFSI consolidated list closed) produces possible matches that need human
  review; a false negative is a control failure, not a technical bug.

## Controls

- **Implemented in the repository:** fictional data only; no server-side store or live connectors;
  local storage validation; security headers; CSV formula-injection protection; the human approval
  rule for connector writes; this threat model.
- **Operator action required:** content security policy, authentication, role-based access control,
  tenant isolation, encryption, server-side approval enforcement, append-only audit, dependency
  alert triage and a penetration test.
- **Out of scope:** the firm's own network and endpoint security; legal advice on security duties.

## Status

| Control | Status | Evidence or note |
| --- | --- | --- |
| Threat model covering demo and target architecture | Implemented in repo | This document |
| Fictional data only; no server-side store; no live connectors | Implemented in repo | `lib/fixtures.ts`, `docs/ARCHITECTURE.md`, `lib/connectors.ts` |
| Storage validation of untrusted saved and imported data | Implemented in repo | `lib/storage.ts` |
| Security headers (nosniff, frame deny, no-referrer, permissions policy, COOP) | Implemented in repo | `vercel.json` |
| CSV formula-injection protection | Implemented in repo | CSV export code; recorded in `docs/ARCHITECTURE.md` |
| Human approval rule for connector writes | Implemented in repo | `validateConnectorUse` in `lib/connectors.ts`; tested in `tests/connectors.test.ts` |
| Content-Security-Policy header | Operator action required | Not configured in `vercel.json` |
| Authentication, role-based access control and tenant isolation | Operator action required | Not implemented |
| Encryption at rest and in transit for client data | Operator action required | Not implemented; local storage is unencrypted |
| Append-only audit trail and server-side approval enforcement | Operator action required | Connector contract only |
| Penetration test and remediation tracking | Operator action required | Firm to commission |
| Dependency alert triage and CI least privilege | Operator action required | Dependabot and CodeQL configured, not executed here |
| Legal advice on security duties | Out of scope | Template only |

## Sources

- [NCSC: 10 Steps to Cyber Security](https://www.ncsc.gov.uk/collection/10-steps)
- [NCSC: 10 Steps — Logging and monitoring](https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring)
- [ICO: Personal data breaches: a guide](https://ico.org.uk/for-organisations/report-a-breach/personal-data-breach/personal-data-breaches-a-guide/)
- [ICO: Data protection impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/data-protection-impact-assessments-dpias/)
- [UK GDPR, Regulation (EU) 2016/679 as retained in UK law](https://www.legislation.gov.uk/eur/2016/679/contents) (Article 32 security of processing, Article 33 breach notification)
- [GOV.UK: Moving to a single list for UK sanctions designations, 28 January 2026](https://www.gov.uk/guidance/moving-to-a-single-list-for-uk-sanctions-designations-28-january-2026)

All links checked 1 January 2027. This document is a template and control record, not legal advice.
