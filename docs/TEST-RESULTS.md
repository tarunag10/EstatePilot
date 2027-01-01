# Verification results — 31 December 2026

Local clean prototype worktree, Linux, Node v24.24.0, npm 11.21.3, Next 16.5.3. No real client material, legal filing, provider spend or live model calls.

| Command | Actual outcome |
| --- | --- |
| npm install | Success (370 packages installed; package lock retained) |
| npm run lint | Passed, no ESLint errors or warnings on final code |
| npm run typecheck | Passed |
| npm test | 25/25 passed: domain, financial, evidence, dates, duplicate records, approval, exports, adapter mock |
| npm run build | Passed; static export routes generated |
| npm run test:browser | 6/6 passed against exported production output served over loopback |
| npm audit --omit=dev | Registry response reported 0 known production dependency vulnerabilities at the time of check (not a security guarantee) |

Browser installer CDN returned HTTP 403 in this execution environment; used an isolated npm-distributed Chromium executable for local tests via PLAYWRIGHT_CHROMIUM_EXECUTABLE. Normal CI installs Playwright Chromium. Final browser suite checks probate navigation, correspondence and export; blocked and superseded approval; LPA signing conflict; accounts discrepancy correction; mobile navigation/no document overflow; axe WCAG 2 A/AA and 2.1 A/AA on default overview; evidence assistant and rendered desktop/mobile layouts. Screenshots visually inspected. No claim of full WCAG conformance, cross-browser compatibility or exhaustive UX testing. Earlier duplicate evidence-reference key warning fixed by deduplication; final production tests passed.

Unit tests cover positive, negative, ambiguous and adversarial cases. The provider test uses mock transport, not a real network call. Accuracy, throughput, customer adoption, legal validity and production security have not been evaluated. The source register and deterministic checks are a research baseline; independent qualified practitioner review remains required.

CI workflow is included but remote Action status is not asserted here. Deployment, if created, is separate from existing production services.

## v0.2 regression and design verification — 31 December 2026

| Check | Observed result |
| --- | --- |
| ESLint | Pass |
| TypeScript | Pass |
| Node unit/integration tests | 32/32 pass |
| Next.js static production build | Pass |
| Playwright Chromium procedures | 12/12 pass against production export |
| Selected axe WCAG 2 A/AA and 2.1 A/AA checks | No violations in scanned overview, portfolio, new-matter dialog, LPA signing and review, evidence register and ledger states |
| Responsive checks | All five workflow visualisations checked at 1440×900 and 390×844, no horizontal document overflow |
| Visual QA | Before/after desktop and mobile; portfolio, LPA overview, exact evidence modal manually inspected |

The first redesigned overview scan flagged insufficient contrast on the matter IDs (4.48:1); darkened that foreground colour and reran the complete browser suite. Local Chromium uses the isolated executable described above. New tests cover portfolio filtering, blank fictional intake, blocker navigation, exact evidence inspection and Escape, text review brief downloads, undo and reset controls, repeat approval safeguards and dependent check invalidation. No client records or external AI calls; no legal accuracy, usability study, full WCAG conformance, cross-browser guarantee, or customer adoption claim.

## v0.3 document-first interface — 31 December 2026

| Check | Observed result |
| --- | --- |
| ESLint and TypeScript | Both passed |
| Node unit/integration tests | 32/32 passed, no domain-rule changes |
| Next.js static production build | Passed |
| Playwright Chromium | 14/14 passed on final production export (37.3 seconds in this environment) |
| Selected axe checks | Zero violations in the scanned overview, portfolio, dialog, LPA signing and review, evidence and ledger states |
| Responsive verification | 320, 390, 768, 1024 and 1440 CSS pixel widths: document-level overflow checks passed; all five module visualisations tested at 390 and 1440 |
| Visual and interaction QA | Before/after desktop, probate and LPA overview, signing checks, evidence inspector, mobile portfolio and compact register; semantic headers and keyboard action tested |

Initial compact-width regression exposed 12px toolbar overflow at 320px; fixed the narrow repository control while retaining its accessible name. Manual visual check found a compressed summary at 390px; corrected flex sizing, added a regression assertion and reran the entire suite. This is an actual local Chromium result, not cross-browser certification, full WCAG conformance, or practitioner validation. No legal logic or production services changed; fictional data only.

## v0.4 verification review — 31 December 2026

| Check | Observed local result |
| --- | --- |
| ESLint | Pass |
| TypeScript | Pass |
| Node domain, integration, report and executable evaluation tests | 53/53 pass, including 13 curated JSONL scenarios |
| Next.js production static build | Pass |
| Playwright Chromium | 18/18 pass on production export (41.4 seconds) |
| Selected axe checks | Zero violations across tested overview, portfolio, dialog, LPA signing/review, evidence, accounts ledger, wills and trusts overview/review |
| Responsive layouts | 320, 390, 768, 1024 and 1440 CSS pixel widths; no document-level horizontal overflow in tested states |
| Export integrity | All five module HTML reports downloaded and content checked; exact-money, escaping, CSV and JSON regression tests |

Audit corrected partial cash calculations when amounts are unknown, stale amount fields after undo, several LPA witness/role and notification conflicts, missing/wrong evidence types and stale check/approval paths. An initial new evaluation assertion incorrectly expected an empty list for a forged quotation; corrected it to expect the existing explicit validation error and reran all unit tests. The printable report is a self-contained draft, not an official form or full STEP estate account.

The browser run uses the isolated local Chromium described above. No new dependency, external model call or private data. Local QA and the GitHub Actions workflow do not certify legal accuracy, full WCAG conformance, production fitness, product-market fit, or third-party endorsement.

## v0.5 document workflow release — 31 December 2026

| Check | Observed local result |
| --- | --- |
| ESLint and TypeScript | Both passed |
| Node unit, integration, evaluation and document tests | 57/57 passed |
| Next.js production static build | Passed |
| Playwright Chromium | 23/23 passed against the final static build (54.2 seconds) |
| Selected axe checks | No violations in tested states, including the compact document workspace |
| Dependency audit (production) | 0 reported known vulnerabilities |
| HTML and Word downloads | Actual saved HTML content inspected; Word archive integrity checked using unzip and the document XML inspected |
| End-to-end workflow | Corrected an LPA signing scenario and completed manual review; completed and reopened will review after editing instructions; reconciled estate accounts; reports previewed and downloaded for every module |

The old generic export button downloaded JSON, which was ambiguous; Documents now distinguishes readable document formats from JSON data. Will generation is an illustrative, deterministic template with explicit unsettled terms and unsigned execution blocks. No complete or validated will precedent, tax advice, prescribed forms, legal validity decision or live-client handling. Word package structure was validated; it was not opened in desktop Microsoft Word. Desktop document preview visually inspected; responsive and selected automated accessibility tests passed, not a full accessibility or cross-browser certification. Public documentation is product-neutral. No commercial claims or practitioner adoption metrics are asserted.

## v0.6 production-readiness hardening — 31 December 2026

Local clean worktree, Ubuntu 24.04, Node v24.22.1, npm 11.19.1, Next 16.5.3. No real client material, provider spend or live model calls.

| Check | Observed local result |
| --- | --- |
| npm run verify | Passed: ESLint, TypeScript, 64/64 Node tests, Next.js static export (routes `/`, `/_not-found`, `/icon.svg`) |
| Node tests | 64/64 passed, including storage validation and sanitization, exact subtotal arithmetic, protected revision fields, existing domain and evaluation tests |
| Playwright Chromium procedures | 28/28 passed against the final static build (27.2 seconds) |
| Dependency audit (production) | `npm audit --omit=dev` reported 0 known vulnerabilities at the time of check |
| New browser coverage | Browser persistence across reload with damaged-storage safety, multi-step undo, deletion with confirmation and reset restore, backup export and validated import rejection, partial and invalid amount typing, new-matter focus and Enter create |
| Existing browser coverage | Probate, LPA, wills, accounts and trusts workflows; approval invalidation; reports; HTML/Word downloads; selected axe WCAG 2 A/AA and 2.1 A/AA scans; 320–1440 CSS pixel overflow checks; all five module visualisations |
| Build integrity | `package.json` uses ESM (`type: module`), version 0.6.0; `out/` includes custom not-found output, icon and error screens |

The local browser run used Playwright 1.56 with an isolated npm-distributed Chromium 158 executable, extracted NSS libraries and bundled fonts via `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, `LD_LIBRARY_PATH` and `FONTCONFIG_FILE`, because this environment lacks root access and system browser libraries. This is not a desktop Chrome, Firefox or Safari compatibility guarantee. Screenshots from the existing browser procedures were generated but not re-inspected visually in this pass; error and not-found screens were verified by build output, not by forced browser failure. No authentication, server-side storage, encryption, audit-grade history or live provider calls were added. Browser storage is fictional and device-local only.

## v0.7 workflow and reporting release — 31 December 2026

Local worktree on Linux, Node v24.24.0, npm 11.21.3, Next 16.5.3, version 0.7.0. No real client material, provider spend or live model calls.

| Check | Observed local result |
| --- | --- |
| `npm run verify` | Passed: ESLint with no errors or warnings, TypeScript, 84/84 Node tests, Next.js static export |
| `npm run test:coverage` | 84/84 passed; aggregate line 98.38%, branch 87.44%, functions 94.87% using Node's built-in coverage. This figure covers tested library modules, not UI components or browser scripts |
| Playwright Chromium procedures | 32/32 passed against the final static build (43.0 seconds) using the isolated Chromium executable described in the v0.6 record |
| Production dependency audit | `npm audit --omit=dev` reported 0 known vulnerabilities at the time of check (not a security guarantee) |
| Word and cover sheet integrity | Unit tests unzip the generated report and cover sheet `.docx` packages and check document XML content for every module; wills keep their existing archive/content checks. Not opened in desktop Microsoft Word |
| New browser coverage | Approval lock and guarded reopen, key dates with overdue state, saved views, expected-evidence checklist, global workspace search with jump-to-record, batch chaser letters, matter duplication, asset and ledger import, activity log changes, module editors across probate/LPA/wills/accounts/trusts, offline letter generation, review labels, evidence audit lines and save-to-notes, and cover sheet/Word downloads |
| Accessibility checks | Selected axe WCAG 2 A/AA and 2.1 A/AA scans reported zero violations in scanned overview, module editors, assist, activity, search dialog, documents and existing workflow states |
| Visual QA | Screenshots inspected for desktop overview, inventory, workspace search dialog, documents and 390px mobile overview. Fixed a desktop heading squeeze by moving the action toolbar to its own row under the matter title; re-inspected the desktop overview. Not every new dialog or module panel was manually viewed |
| Responsive and overflow checks | Existing 320, 390, 768, 1024 and 1440 CSS pixel overflow checks passed; all five module visualisations checked at compact and desktop widths |

Release tooling added: a built-in coverage script, optional Playwright Firefox and WebKit projects selectable with `PLAYWRIGHT_PROJECTS`, Dependabot for npm and GitHub Actions, and a CodeQL workflow for JavaScript/TypeScript. At the v0.7 release check, Firefox and WebKit had not yet been executed because only an isolated Chromium binary was available; they were installed and executed in the follow-up run below. Dependabot, CodeQL and the remote GitHub Actions workflow were not executed here; configuration alone is not a claim that they ran successfully. No backend, authentication, server storage, OCR, live form submission or live model calls were added. Fictional data remains browser-local and device-specific, and approval remains a simulated control.

## Optional Firefox and WebKit verification — 31 December 2026

After the v0.7 release, the optional Playwright Firefox and WebKit projects were installed and executed in this environment. The local worktree stayed on Linux with Node v24.24.0, npm 11.21.3 and Next 16.5.3, version 0.7.0. No real client material, provider spend or live model calls.

| Check | Observed local result |
| --- | --- |
| Playwright Chromium | 32/32 passed against the final static build (42.2 seconds) |
| Playwright Firefox | 32/32 passed against the final static build (1.4 minutes) |
| Playwright WebKit | 32/32 passed against the final static build (1.2 minutes) |
| `npm run verify` | Passed: ESLint, TypeScript, 84/84 Node tests, Next.js static export |

Installation and local environment: `npx playwright install firefox webkit` succeeded (Firefox 162.0.1 and WebKit 27.2 downloaded to the Playwright cache). This environment has no root access and lacks system browser libraries, so the local runs used extracted Ubuntu libraries under `/tmp/syslibs` via `LD_LIBRARY_PATH`, bundled Open Sans fonts via `FONTCONFIG_FILE`, and, for Firefox, a copy of those font files in its bundled `fonts` folder. WebKit also needed `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`, `LIBGL_ALWAYS_SOFTWARE=1`, `__EGL_VENDOR_LIBRARY_DIRS=/tmp/syslibs/usr/share/glvnd/egl_vendor.d`, and a local edit to the Playwright WebKit wrapper to append `LD_LIBRARY_PATH`. These are environment workarounds only and are not committed. Normal CI with installed browser dependencies does not rely on them.

Browser-specific fixes:
- **Firefox reload and undo:** Firefox restored the enabled state of the Undo button across reload, overriding the server-rendered `disabled` state while the undo stack was empty. Added `autocomplete="off"` to the Undo button. The undo-after-reload procedure now passes in Firefox, Chromium and WebKit.
- **WebKit summary metric height:** WebKit painted the summary-strip values, but inline `<b>` elements reported zero height, so Playwright treated them as hidden. Changed `.summary-strip b` to `display:block`, matching the other metric grids. The ledger and amount tests now pass, and the CSS change passed in all three browsers.
- **WebKit hydration timing:** WebKit occasionally reset the first notes edit when the browser test typed before React hydration finished. The browser test now waits for the "Saved in this browser" indicator before typing. Five repeated WebKit runs of that test passed 5/5.

Firefox first rendered page text as placeholder boxes because its font lookup did not use the extracted fonts; copying Open Sans into its bundled font directory fixed the test environment. The initial Firefox overflow failures came from those wide placeholder boxes, not from page layout. The final browser screenshots were not manually reviewed again in this pass. These local results do not guarantee desktop Chrome, Firefox or Safari compatibility, full WCAG conformance, or practitioner validation.

## v0.8 practice pack and assurance release — 1 January 2027

Local worktree on Linux, Node v26.15.1, npm 12.2.2, Next 16.5.3, version 0.8.0. Fictional data only; no real client material, provider spend or live model calls.

| Check | Observed local result |
| --- | --- |
| `npm run verify` | Passed: ESLint with no errors or warnings, strict TypeScript, 196/196 Node tests, static export build |
| Node tests | 196 passed (84 existing + 112 new across forms, authorities, rules, workflows, LEAN, EVA, calendar, statutory dates, connectors, form plan, fixtures and eval) |
| Playwright Chromium | 33/33 passed against the final static build (3.0 minutes), including one new procedure for the Practice pack and Assurance views |
| Selected axe WCAG 2 A/AA and 2.1 A/AA scans | Zero violations in the new Practice pack and Assurance views (added to the new procedure) |
| Overflow | All ten matter tabs checked at 320, 360, 390, 414, 768, 1024 and 1280 CSS pixels for the opening matter: no document-level horizontal overflow and no page errors |
| Content-Security-Policy | The `vercel.json` CSP and HSTS headers were replayed through a local server: the app hydrated, the Documents preview `srcdoc` iframe rendered 8,144 characters, HTML download produced `EP-003-draft-report.html`, zero console or CSP violations |
| Register integrity | Tests assert every form companion id, authority id, rule authority reference, workflow formId and ruleId resolves; `validateRuleRegister()` returns `[]`; every EVA hash re-verifies; SHA-256 matches the empty-string and `abc` vectors |

Environment notes: port 3000 on this machine is occupied by an unrelated local service, so the browser suite ran with `PLAYWRIGHT_PORT=4319`; `playwright.config.ts` now reads that variable. The first browser attempts appeared to pass only because the old command piped Playwright into `tail`, masking its exit status; the suite was rerun with the exit status captured. Firefox and WebKit were not installed or run in this pass. `npm audit` was not rerun. The remote GitHub Actions workflow was not used to verify this release.

Fixed during verification: the top bar overflowed by 18 CSS pixels at 390 px under Linux font metrics (the repository label is now hidden at ≤480 px and the breadcrumb truncates); the six Practice pack sub-tabs overflowed at ≤414 px (they now wrap); the fixture count and next-matter-id assertions were updated for the four new matters; a lint `prefer-const` in `lib/calendar.ts` and a reserved `module` variable name in a test were corrected.

Not claimed: full WCAG conformance, cross-browser equivalence, legal accuracy, practitioner validation, production fitness for real client data. The forms, authorities, rules and deadline rules are a dated 1 January 2027 research baseline. Six authorities are marked `indexed` rather than `verified` because legislation.gov.uk or an ICO page did not serve the fetch on the day. The GOV.UK bank holiday feed published no 2030 events on the check date and none were invented.

## v0.8.1 optional LEAP hand-off — 1 January 2027

| Check | Observed local outcome |
| --- | --- |
| ESLint, TypeScript | Passed on final release code |
| Node unit/integration tests | 200/200 passed on final release code, including four hand-off tests |
| Next.js static production build | Passed on final release code |
| Full Chromium regression | 35/35 passed after the dialog focus-restoration fix; then import instructions were collapsed for a more compact dialog |
| Focused Chromium on final layout | 2/2 passed after the disclosure change, including import guide expansion, download and inspection of probate and Wills ZIP contents, focus return, mobile overflow and selected axe checks |

The system Chromium wrapper had no installed executable, so the first browser run could not
launch. The rerun used an isolated npm-distributed Chromium executable. An initial functional
run detected missing focus restoration; this was corrected and retested. Tests unpack genuine
DOCX files, verify exact revision/approval state and SHA-256 checksums, check optional data
separation, block export without fictional-draft confirmation and assert no claim of upload.
No actual LEAP account, API access or import into a real LEAP matter was tested.

## v0.9.0 independent LEAP API sandbox — 1 January 2027

| Check | Observed local outcome |
| --- | --- |
| ESLint and strict TypeScript | Passed on final code |
| Node unit/integration tests | 205/205 passed, including five new simulator/probe tests |
| Next.js static production build | Passed |
| Full Chromium regression | 37/37 passed against final static build (1.5 minutes) |
| Desktop sandbox | Verified matter, actual DOCX download and inspection, duplicate-safe replay and no LEAP/simulator-origin browser requests |
| Mobile sandbox | Simulated 503, recovered by retry, verified receipt, reset, no horizontal overflow, no selected axe WCAG 2/2.1 A/AA violations |
| Loopback HTTP | Real local HTTP transfers and verification against the independent simulator; rejects cross-origin requests |
| Real LEAP probe | Injected transport tests only; acknowledgement, fixed UK GET, redirection refusal, no response contents in result |

Initial mobile axe scan found a scrollable log without keyboard focus. The log was
made keyboard-focusable and the sandbox heading receives focus on entry. Rerun passed
all 37 browser cases. A desktop screenshot at 1440 × 1000 was reviewed. Local Linux,
Node 24.24.0, npm 11.21.3, Next 16.5.3; isolated Chromium executable and port 3228.
No Firefox or WebKit run; no claim of complete WCAG compliance. No network connection
to a real LEAP API, approved tenant, live document upload or legal validation was tested.

## v0.9.1 completion indicator patch — 1 January 2027

The v0.9.0 public site was exercised successfully: receipt SBX-001, two verified DOCX
records, 8 successful simulated requests; replay matched the same record and two
documents with 6 successful requests and no duplicate upload. Vercel reported READY
for the merged revision; the scoped error/fatal runtime log query found no entries.
Replay did expose a presentation defect: the Documents step was not marked completed
because the successful retry did not upload duplicate bytes. Corrected step logic
and added screen-reader completion announcements and explicit replay/recovery assertions.
Lint, typecheck, 205 Node tests, production build and both sandbox browser tests passed
locally on the patch, including the mobile axe scan.
