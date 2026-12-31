# EstatePilot

**Evidence-led private client workflow prototype for England and Wales**
Created by Tarun Agarwal / CodeCounsel for private client practice research, product demonstrations and evaluation.

EstatePilot converts fictional client files into a structured workspace, links records to evidence, surfaces objectively detectable gaps and reserves decisions for a human practitioner. It does not replace practice management software or give legal advice.

**[Live fictional demo](https://estatepilot-app.vercel.app/)**

## Run the demonstration

Requires Node.js 24 and npm. File-integrity tests also use the `unzip` command.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The opening matter is an estate with a missing property valuation and unresolved tax reporting. Select other fictional matters from the sidebar. Edits, new matters, deletions and demo approvals are saved in this browser only; **Reset synthetic data** clears the saved copy and restores fixtures. Do not enter real client or personal information.

## Interface design

The v0.3 document-first workspace uses a neutral split-pane layout, semantic matter register, compact review summaries, and consistent native-feeling controls. See [design refinement](docs/DESIGN-REFINEMENT.md) for the Apple HIG-informed decisions, scope and verification.

The Documents workspace previews and downloads the current matter’s reports as HTML. Wills also have an illustrative clause-based draft in HTML and editable Word (.docx). JSON data is separately labelled.

## Demonstration scope

| Workflow | Demonstrated |
| --- | --- |
| Probate readiness | Testate/intestate scenarios; people, death certificate/will register, editable asset and liability inventory, ownership and date/evidence flags, practitioner IHT route record, draft valuation letters, review gates and history |
| LPA preflight | LP1F and LP1H; people and signers, date sequencing, same-day ambiguity, witness conflicts, manually confirmed section/page checklist, notification/registration tracking, human approval |
| Wills | People and relationship view, appointments, specific and residue gifts, percentage consistency and review checkpoints; illustrative draft will in HTML and Word, separate instructions and review report; not a will for execution |
| Estate accounts | Exact integer-pence ledger with cash reconciliation and CSV draft export |
| Trusts | Basic people and asset register with dated evidence and administrative checkpoints |
| Assistance | Offline exact-extract and proposed-action preview; opt-in OpenAI-compatible CLI adapter for synthetic fixtures only |

No live form submission, document OCR, client records, authentication, server-side storage, durable audit trail, tax calculation, determination of legal validity or capacity. The approval button records a **fictional** reviewer decision for the current revision only; it is not an identity check or an electronic signature. Browser storage is local to one device and is not encrypted or audit-grade.

## Verification

```bash
npm run verify
npx playwright install chromium
npm run test:browser
```

`npm run verify` runs lint, typecheck, unit tests and the static production build.

See [actual test results](docs/TEST-RESULTS.md). CI is configured to run these checks; configuration alone does not indicate a successful remote run.

## Optional AI adapter

The public application is static and performs no external AI calls. To experiment locally:

```bash
npm run assist -- EP-003
# Optional only, with an authorised OpenAI-compatible base URL and API key
npm run assist -- EP-003 --provider
```

Set ESTATEPILOT_AI_BASE_URL (e.g. the user's compatible local gateway base URL or DeepSeek API base URL), ESTATEPILOT_AI_MODEL and ESTATEPILOT_AI_KEY in your environment. HTTPS or loopback HTTP only. No real provider used in baseline tests. Output is untrusted draft text; exact quote/ID validation is a guard, not a semantic proof or legal accuracy test. Never upload real data. No credential is included.

## Product and engineering documentation

- [Product requirements, personas, journeys, backlog and metrics](docs/PRD.md)
- [Research and dated legal source register](docs/SOURCES.md)
- [Product research and practitioner discovery](docs/DISCOVERY.md)
- [Reuse and architecture](docs/ARCHITECTURE.md)
- [Evaluation dataset](eval/README.md)
- [Roadmap and known limitations](docs/ROADMAP.md)
- [Demonstration guide and product case study](docs/DEMO.md)

## Licence

[EstatePilot Source-Available Evaluation Licence](LICENSE). The original code is available to view and run locally for the evaluation and research purposes set out in the licence; no general commercial reuse or redistribution grant. This is a bespoke source-available licence, not an OSI-approved open-source licence. Public visibility does not technically prevent reading, copying or forking, and GitHub's terms and applicable law still apply. Third-party dependencies retain their own terms.

## v0.2 practice workspace

[Open the fictional demonstration](https://estatepilot-app.vercel.app/). Choose **Practice overview** to see live blocker counts and filter the practice portfolio; select any matter to open its review. **New fictional matter** creates a blank workflow from one of the supported templates, without copying the seed's people, evidence or approval. Ctrl/Cmd+K focuses matter search when the register is visible.

Matter screens now provide prioritised clickable findings, a revision-aware readiness panel, exact-source evidence inspector, recorded financial / signing / residue / reconciliation summaries, text review briefs, per-matter undo and a confirmed reset. Evidence or financial record changes can reopen dependent review checkpoints. Undo creates a new revision and cannot restore approval. The public demo must contain fictional information only; no authentication, durable server storage, OCR, or external AI was added.

## v0.6 workspace hardening

- Saved fictional work: matters, selection and approvals persist in this browser through validated local storage. Damaged or future-version data is ignored safely, and reset clears the saved copy. A storage failure shows a clear warning instead of losing work silently.
- Multi-step undo: keep up to 20 edits per matter, each restore as a new revision that cannot revive an approval.
- Matter lifecycle: delete a fictional matter with confirmation, keeping at least one matter. Practice overview exports a JSON backup and imports only validated backups (maximum 2 MB).
- Hardened arithmetic and inputs: exact subtotal addition, protected revision identity and review history, partial amount typing, field length limits, and safer residue share handling.
- Recovery and presentation: error and not-found screens, workspace icon, focused new-matter dialog with Enter to create, no-referrer metadata and Vercel security headers.
- Release tooling: `npm run verify`, ESM package configuration and updated verification records.

See [v0.2 product audit and design decisions](docs/PRODUCT-UPGRADE.md).
