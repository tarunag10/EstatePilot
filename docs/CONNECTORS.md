# Connector contract

**Contract record — not legal advice, not an integration.** This document summarises the connector
registry in `lib/connectors.ts`. Every connector is `planned` or `not-integrated`: the static demo
makes no network calls, reads no credentials and submits nothing. The registry documents what each
official service is, how a firm would authenticate, which environment variable **names** would be
needed, and what data would be shared if the connector were ever implemented. Official pages were
fetched on 1 January 2027 and `checkedOn` records that date; confirm currency before relying on any
entry.

## The contract

```ts
export type Connector = {
  id: string;                 // stable slug, unique across the registry
  name: string;               // human-readable service name
  provider: string;           // official provider or adapter owner
  category: "filing" | "tax" | "registry" | "identity" | "screening" | "payment" | "storage" | "signature" | "data";
  url: string;                // official landing or publication page (https)
  description: string;        // what the service is, in neutral terms
  direction: "read" | "write" | "read-write";
  auth: string;               // how a firm would authenticate; no credentials recorded
  envKeys: string[];          // environment variable NAMES only, uppercase snake case
  capabilities: string[];     // what the connector would do; writes are marked "(write)"
  dataShared: string[];       // fields that would leave the firm if enabled
  appliesTo: Module[] | ["All"];
  status: "available" | "planned" | "not-integrated";  // no entry is "available"
  requiresApproval: boolean;  // true for every connector that can write, submit, sign or pay
  checkedOn: string;          // date the official page was fetched (2027-01-01)
};
```

Exported functions:

| Function | Behaviour |
| --- | --- |
| `CONNECTORS` | The registry: 16 entries, ordered as documented below |
| `connectorById(id)` | Returns one connector or `undefined` |
| `connectorsForModule(module)` | Connectors whose `appliesTo` is `"All"` or includes the module; covers all five modules |
| `connectorReadiness(id, env)` | Reports `{ configured, missing }` from environment variable **names**. Never returns, logs or compares values beyond a non-empty check. A connector with no declared keys is reported as configured; an unknown id is reported as not configured |
| `validateConnectorUse(id, action, { humanApproved })` | Policy gate for a read or write; see "Approval rule for writes" |
| `exportConnectorManifest()` | Deterministic JSON manifest of the registry (sorted by id, fixed key order, no timestamps, no environment values) |

## Registry summary

| Connector id | Provider | Category | Direction | Status | Approval | Environment keys (names only) |
| --- | --- | --- | --- | --- | --- | --- |
| `hmcts-myhmcts-probate` | HM Courts & Tribunals Service | filing | read-write | not-integrated | required | `MYHMCTS_ORGANISATION_ID`<br>`MYHMCTS_SERVICE_URL` |
| `hmcts-form-finder` | HM Courts & Tribunals Service | filing | read | not-integrated | not required | none |
| `hmrc-iht-online` | HM Revenue & Customs | tax | read-write | not-integrated | required | `HMRC_IHT_SERVICE_URL` |
| `hmrc-trust-registration-service` | HM Revenue & Customs | registry | read-write | not-integrated | required | `HMRC_TRS_SERVICE_URL` |
| `opg-lpa-online` | Office of the Public Guardian | filing | read-write | not-integrated | required | `OPG_LPA_SERVICE_URL` |
| `govuk-pay` | Government Digital Service | payment | read-write | planned | required | `GOVUK_PAY_API_KEY`<br>`GOVUK_PAY_SERVICE_ID`<br>`GOVUK_PAY_BASE_URL` |
| `companies-house-api` | Companies House | registry | read | not-integrated | not required | `COMPANIES_HOUSE_API_KEY` |
| `hm-land-registry-business-gateway` | HM Land Registry | registry | read-write | not-integrated | required | `HMLR_BG_CLIENT_CERT_PATH`<br>`HMLR_BG_CLIENT_KEY_PATH`<br>`HMLR_BG_BUSINESS_UNIT_ID`<br>`HMLR_BG_ENDPOINT` |
| `govuk-bank-holidays` | Government Digital Service | data | read | not-integrated | not required | none |
| `uk-sanctions-list` | FCDO; Office of Financial Sanctions Implementation | screening | read | not-integrated | not required | `UK_SANCTIONS_LIST_URL` |
| `hmrc-aml-supervision-register` | HM Revenue & Customs | screening | read | not-integrated | not required | none |
| `govuk-one-login` | Government Digital Service | identity | read | planned | not required | `GOVUK_ONE_LOGIN_CLIENT_ID`<br>`GOVUK_ONE_LOGIN_CLIENT_SECRET`<br>`GOVUK_ONE_LOGIN_ISSUER_URL` |
| `esignature-adapter` | Provider-neutral adapter (no provider selected) | signature | write | planned | required | `ESIGN_PROVIDER`<br>`ESIGN_API_KEY`<br>`ESIGN_WEBHOOK_SECRET` |
| `s3-document-storage` | S3-compatible object storage (operator-selected) | storage | read-write | planned | required | `S3_ENDPOINT`<br>`S3_REGION`<br>`S3_BUCKET`<br>`S3_ACCESS_KEY_ID`<br>`S3_SECRET_ACCESS_KEY` |
| `audit-export` | Firm-selected append-only sink (adapter contract) | data | write | planned | required | `AUDIT_EXPORT_ENDPOINT`<br>`AUDIT_EXPORT_TOKEN` |
| `govuk-notify` | Government Digital Service | data | write | not-integrated | required | `GOVUK_NOTIFY_API_KEY`<br>`GOVUK_NOTIFY_TEMPLATE_ID` |

## What each connector would share

| Connector id | Applies to | Capabilities | Data that would be shared |
| --- | --- | --- | --- |
| `hmcts-myhmcts-probate` | Probate | Read application status and case messages; submit the probate application and supporting answers (write) | Deceased name, date of death and last address; executor and applicant details; will and estate summary answers; supporting documents uploaded |
| `hmcts-form-finder` | All | Read form titles, form references and official download links | Search terms only (form title or reference); no client data |
| `hmrc-iht-online` | Probate, Trusts | Read reporting status and HMRC references; submit the IHT400 account and supplementary schedules (write) | Deceased and personal representative details; asset, liability and valuation figures; relief and exemption claims; supporting valuations and schedules |
| `hmrc-trust-registration-service` | Trusts | Read registration status and trust reference; submit a registration and later updates (write) | Trust name and type; trustee, settlor and beneficiary details; trust assets and date of creation |
| `opg-lpa-online` | LPA | Read application and registration progress; submit the LPA application and apply to register it (write) | Donor, attorney and certificate provider details; LPA type, preferences and instructions; signing and witness dates; payment reference for the registration fee |
| `govuk-pay` | Probate, LPA | Create a payment (write); read payment status; refund a payment (write) | Amount in pence; fee description and reference; return URL; payer email address if supplied. Card details are entered on GOV.UK Pay pages and are not seen by EstatePilot |
| `companies-house-api` | Probate, Accounts, Trusts | Read company profiles; read officer and filing history | Company number or company name search terms |
| `hm-land-registry-business-gateway` | Probate, LPA | Read title register and search results; submit applications and discharges (write) | Title number; property address and description; applicant and conveyancer details; application and fee details |
| `govuk-bank-holidays` | All | Read bank holiday dates by division | No client data; a request would contain no personal information |
| `uk-sanctions-list` | All | Read designated names and identifiers for screening | Name, date of birth and other identifiers of the person or entity being screened |
| `hmrc-aml-supervision-register` | All | Read supervised business registration entries | Business name or registration number being checked |
| `govuk-one-login` | All | Read verified identity claims for a consenting user | Authentication request and callback; identity claims the user consents to share, for example name and date of birth |
| `esignature-adapter` | All | Send a document for signature (write); record signature events and certificate metadata (write) | Signer name and email address; document title and SHA-256 hash; signature event metadata and timestamps |
| `s3-document-storage` | All | Store and version documents (write); read documents and object metadata; delete documents subject to the retention policy (write) | Client documents, correspondence and evidence uploads; object metadata such as document type, matter reference and retention tag |
| `audit-export` | All | Append audit events (write) | Actor identifier, action, matter reference, timestamp and record version; approval decisions and reasons |
| `govuk-notify` | All | Send an email, text message or letter from a template (write) | Recipient email address, phone number or postal address; template personalisation fields such as matter reference and deadline date |

## What is deliberately not integrated

- **No live calls of any kind.** No connector, including the read-only public feeds, is called by
  the web application or by the CLI. `exportConnectorManifest()` records `liveCalls: false`.
- **No credentials in the repository.** `.env.example` and the registry contain variable names only.
  No real or sample secret values are present, and the CLI never prints a value.
- **No submission, payment or signature.** The probate, IHT, TRS, LPA, payment, e-signature, storage
  and correspondence connectors are contracts only. Nothing is submitted, paid, signed, stored or
  sent.
- **Interactive portals are not APIs.** Several official services (MyHMCTS, HMRC IHT online, the
  Trust Registration Service, OPG LPA online, GOV.UK One Login) are described on their GOV.UK pages
  as online services with account sign-in; no public submission API is described there. Their entries
  describe an intended contract and must not be read as evidence that automated access is permitted.
- **No sanctions screening decision.** `uk-sanctions-list` is a read-only contract. Screening results
  produce possible matches that need human review; the repository makes no screening decision. Note
  that the OFSI consolidated list of asset freeze targets has closed and, from 28 January 2026, the
  UK Sanctions List is the only source for all UK sanctions designations.
- **No electronic execution of wills.** The e-signature adapter is a provider-neutral contract; the
  Law Commission's Electronic execution of documents project is cited as background only, and the
  execution requirements for wills under the Wills Act 1837 are a separate question the adapter does
  not address.
- **No AI provider connector.** The optional local CLI adapter in `lib/assistant.ts` is separate from
  this registry, is limited to synthetic fixtures and cannot approve, submit or edit matter state.
- **No direct database, email or card-data connector.** Card details are entered on the payment
  provider's pages; the application never sees them. GOV.UK Notify is listed because it is the
  government notification service; its site invites central government, local authorities and the
  NHS, so a private firm would need an equivalent provider.
- **No client data in the demo.** The registry exists to document what *would* be shared, not to
  share anything.

## How an operator would configure environment keys

1. **Read the names from the registry.** `node --experimental-strip-types scripts/connectors.ts show <id>`
   lists the declared `envKeys` for one connector; `manifest` prints the full contract as JSON.
2. **Set values outside the repository.** Store them in the hosting platform's secret manager or the
   firm's approved secret store, scoped to one service or connector. Never commit values, never place
   them in a public deployment, and never expose them to the browser bundle.
3. **Check presence, not values.** `node --experimental-strip-types scripts/connectors.ts check`
   reports, per connector, which declared names are missing. It reads `process.env` and prints names
   only. `connectorReadiness(id, env)` in code behaves the same way.
4. **Rotate on a firm-defined schedule** and immediately after any suspected exposure; see
   [docs/production/INCIDENT-RESPONSE.md](production/INCIDENT-RESPONSE.md).
5. **A configured key does not enable anything.** No code path in this build reads a value or opens
   a connection. Enabling a connector would require an approved server-side gateway, a DPIA and
   ROPA update, supplier due diligence and a decision that the official service permits the access.

Variable naming convention: uppercase snake case with a service prefix (for example `MYHMCTS_`,
`HMRC_`, `OPG_`, `GOVUK_PAY_`, `HMLR_BG_`, `S3_`, `AUDIT_EXPORT_`, `ESIGN_`). The test suite enforces
the pattern `^[A-Z][A-Z0-9_]*$` for every declared key.

## Approval rule for writes

Any write, submit, sign or pay action requires a recorded human approval. The rule is implemented in
`validateConnectorUse(id, action, { humanApproved })`:

- **Reads** are allowed where the connector declares a read capability (`direction` of `read` or
  `read-write`). A read makes no change to the external service. A write-only connector such as the
  e-signature adapter, the audit export or GOV.UK Notify declares no read capability, so a read is
  refused.
- **Writes** are refused unless `humanApproved` is `true`. The refusal names the connector and says
  that a named human must approve the action. Every connector with a write, submit, sign or pay
  capability has `requiresApproval: true`; the test suite asserts that invariant.
- **An allowed write is a policy decision only.** The reason string records that a human approval was
  recorded and that this build makes no live calls; the approved action would still have to be
  carried out by a human in the official service.
- **Unknown ids** are refused for both actions.

Dry-run the rule with the CLI:

```bash
node --experimental-strip-types scripts/connectors.ts plan govuk-pay write
node --experimental-strip-types scripts/connectors.ts plan govuk-pay read
```

`plan` always prints that no network call was made, that the run is a dry run, and that a human must
approve any write, submit, sign or pay action. In a production deployment the same rule must be
enforced server-side, with the approver's identity, the record revision and the reason recorded in
the append-only audit export.

## CLI reference

| Command | Output | Exit code |
| --- | --- | --- |
| `list` | All connectors with category, direction, status and approval flag | 0 |
| `show <id>` | One connector's full contract, plus env readiness by name | 0; 1 for an unknown id |
| `check` | Per connector: ready, or the names of missing env keys; states that no network call was made | 0 |
| `manifest` | Deterministic JSON manifest | 0 |
| `plan <id> <read\|write>` | Dry-run decision, env readiness by name, and the statements that no network call was made and that a human must approve any write | 0; 1 for an unknown id or an action other than `read` or `write` |
| anything else, or no command | Usage message on standard error | 1 |

The CLI imports only `lib/connectors.ts` and Node built-ins, reads `process.env` for `check` and
`plan`, and writes nothing to disk.

## Sources

Official pages fetched on 1 January 2027:

- [Apply for probate with MyHMCTS](https://www.gov.uk/government/publications/myhmcts-how-to-apply-for-probate-online/apply-for-probate-with-myhmcts)
- [Court and tribunal forms](https://www.gov.uk/government/collections/court-and-tribunal-forms)
- [Report the value of the estate to HMRC for Inheritance Tax](https://www.gov.uk/guidance/work-out-what-part-of-your-estate-pays-inheritance-tax)
- [Register a trust](https://www.gov.uk/guidance/register-a-trust)
- [Make, register or end a lasting power of attorney](https://www.gov.uk/power-of-attorney/make-lasting-power)
- [GOV.UK Pay](https://www.payments.service.gov.uk/)
- [Companies House API developer hub](https://developer.company-information.service.gov.uk/)
- [HM Land Registry: Business Gateway](https://www.gov.uk/guidance/hm-land-registry-business-gateway)
- [GOV.UK bank holidays JSON](https://www.gov.uk/bank-holidays.json)
- [The UK Sanctions List](https://www.gov.uk/government/publications/the-uk-sanctions-list) and [Moving to a single list for UK sanctions designations, 28 January 2026](https://www.gov.uk/guidance/moving-to-a-single-list-for-uk-sanctions-designations-28-january-2026)
- [Check if a business is registered for money laundering supervision](https://www.gov.uk/guidance/money-laundering-regulations-supervised-business-register)
- [Using your GOV.UK One Login](https://www.gov.uk/using-your-gov-uk-one-login)
- [Law Commission: Electronic execution of documents](https://lawcom.gov.uk/project/electronic-execution-of-documents/)
- [Amazon S3 API reference](https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html)
- [NCSC: 10 Steps — Logging and monitoring](https://www.ncsc.gov.uk/collection/10-steps/logging-and-monitoring)
- [GOV.UK Notify](https://www.notifications.service.gov.uk/)

This document is a contract record and control template, not legal advice. See
[docs/production/README.md](production/README.md) for the governance pack.
