# Optional LEAP API sandbox

**Independent fictional demonstration, not LEAP software or a certified integration.**
No real LEAP tenant, production client, or credentials were used.

## Demonstrate

1. Open any fictional matter, review its revision, evidence and blockers.
2. Select **Add to LEAP → Try API sandbox**. Confirm fictional material.
3. Choose Successful transfer and run. EstatePilot creates or matches a simulated
   matter, registers each draft Word document, uploads the actual bytes, and downloads
   them again to compare SHA-256 hashes. The receipt shows the simulated matter ID,
   document records and a request log. Open a downloaded Word file to inspect it.
4. Run again: the same matter and document IDs are returned, without duplicate uploads.
5. Reset, confirm and choose Interrupted document upload (503). Run, inspect the failed
   storage request, then choose Retry without failure. The same pending document
   record is reused. Expired access token (401) and Rate limited (429) are also available.
6. Close the sandbox; the data disappears. Manual ZIP hand-off remains available.

The simulator retains review status, not legal approval. It does not submit forms, post
ledger entries, create real client contacts or transmit source evidence. No network
request is sent from the deployed static app. The API log excludes access credentials
and upload tokens. All five modules transfer the draft cover and review report;
Wills additionally transfers the illustrative draft will. Later revisions of a source
matter create separate document revisions in the underlying simulator; the public UI
starts a new ephemeral session on matter/revision changes.

## Architecture and local API

`lib/leap-sandbox.ts` implements a bounded, in-memory Request/Response gateway and
client. `lib/leap-sandbox-plan.ts` prepares an immutable snapshot and actual DOCX files.
The browser calls the same gateway in-process. To use genuine loopback HTTP from an
external test harness:

```sh
npm ci
npm run leap:sandbox
```

Default address: `http://127.0.0.1:8787/sandbox/v1`. It binds only to loopback,
rejects cross-origin browser requests, imposes request/storage limits and has no
durable storage. Stop it to discard all data. The following contract is **ours**, not
an official LEAP API schema.

| Method | Route | Response |
| --- | --- | --- |
| POST | /sandbox/v1/matters | 201 new; 200 matched; 409 conflict |
| POST | /sandbox/v1/matters/:id/documents | 201 registered; 200 matched; signed upload URL |
| PUT | /sandbox/v1/uploads/:token | 204 after byte length and SHA-256 verification |
| GET | /sandbox/v1/matters/:id | Matter and document metadata |
| GET | /sandbox/v1/matters/:id/documents/:id/content | Stored Word bytes |

Gateway mock authentication: `x-api-key: fictional-demo-key` and
`Authorization: Bearer fictional-demo-token`. These are deliberately public,
non-secret simulator values. The separate upload request must omit both. The
returned upload URL has a reserved, non-resolving `estatepilot-sandbox.invalid`
origin: a loopback HTTP client must substitute only its own loopback origin, preserving
the upload path. No requests should ever be made to the reserved hostname.
See `tests/leap-sandbox.test.ts` for a working HTTP client example, including
the origin substitution and failure recovery.

Matter create body: `sourceId`, `reference`, `title`, `module`, `revision`,
`review`, `fictional: true`. Document register body: `name`, `revision`,
`size`, `sha256`. Upload raw DOCX with the Word MIME type. No financial or
contact write endpoints are implemented. Revision rollback, overlapping references,
conflicting document checksums, missing confirmation and wrong credentials are rejected.

## Real LEAP: verified access path and remaining work

Official materials reviewed 1 January 2027:

- [Developer programme](https://developer.leap.build/) and [developer portal](https://console.leap.build/auth/register):
  developer registration and application approval are required.
- [Getting Started](https://developer.leap.build/api-reference/Getting-Started):
  REST requests use an API key (`x-api-key`) and authorised user bearer token.
  It identifies the UK API gateway as `uk-api.leap.services` and documents
  `GET /api/v3/matters`. Document creation is followed by byte upload to a
  returned signed URL. **Both sandbox and private API keys access live LEAP systems.**
  A separate authorised LEAP sandbox account is needed for safe testing.
- [Authorization](https://developer.leap.build/api-reference/Authorization) and
  [Local Testing](https://leap.build/docs/developer-knowledge-base/Testing-Guides/Local-Testing):
  use the provider's approved app/authentication flow and test-account guidance.

The first genuine integration operation is implemented as a **server-side CLI-only
read-only connection probe** to the documented UK matter-list endpoint. It returns
only HTTP status, cancels the response body, refuses redirects, never stores/prints
records or tokens, and has a 15-second deadline. It is deliberately not exposed in
the public frontend. It has been tested with an injected response, **not authenticated
against LEAP**. Do not run it with production credentials. A sandbox key alone is
not sufficient; independently confirm the dedicated test account with LEAP first.

Once LEAP authorises the developer, app and separate test account, set the variables
`LEAP_SANDBOX_API_KEY` and `LEAP_SANDBOX_ACCESS_TOKEN` securely in the local process
environment (never in Git, Vercel public variables, logs or source files). Set
`LEAP_DEDICATED_SANDBOX_CONFIRMED=yes` only after verifying the account. Then run:

```sh
npm run leap:probe -- --confirm-dedicated-sandbox
```

The acknowledgement is an operator gate, not independent tenant validation. Before
real write testing: obtain the approved app/auth scopes and exact UK endpoint
schemas; verify separate account identity and permissions; map matter type and
contact identifiers; implement secure server-side token lifecycle, allowlisted signed
upload destinations, conflict/idempotency/reconciliation semantics, redacted durable
audit, consent and human review; test only against agreed fictional test records.
Do not infer LEAP payloads from this independent simulator. No live writes or
Marketplace submission are implemented, authorised or claimed.

Both the manual and simulated features are hidden by setting
`NEXT_PUBLIC_ESTATEPILOT_LEAP_EXPORT=off` at build time. Removal only requires the
optional adapter files, sandbox modules, CLI scripts/tests and related CSS/docs; core
EstatePilot workflows remain independent.
