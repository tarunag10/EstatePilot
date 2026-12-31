# Three-minute demonstration script

**0:00–0:20 — Set the scene.** “EstatePilot is a private-client research prototype. It shows how a solicitor can turn a matter file into a structured review pack, not how AI can make legal decisions. Everything here is fictional.” Open Practice overview and filter matters requiring action; open Mabel Rowan.

**0:20–1:00 — Probate.** Open Mabel Rowan: outstanding property valuation, ownership and IHT route. Open Inventory, show the date and evidence fields, generate a draft request to the fictional surveyor. Explain unknown values are not zero; displayed net is not the probate or tax value. Open findings, jump directly to an inventory record, inspect an exact fictional evidence extract and export a review brief. Approval is disabled while blockers remain.

**1:00–1:40 — LPA.** Open Iris Fen LP1F, Signing checks. Show donor date after certificate provider date, missing witness and unconfirmed section. Open Review and show deterministic conflict. Explain same-day ambiguity and professional judgement; not a validity opinion. Point out clean LP1H comparison.

**1:40–2:15 — Human control.** Open Eleanor testate case, Review, enter fictional rationale, record demo approval. Change a matter note, then show superseded approval. Explain evidence-bound state transitions.

**2:15–2:40 — Breadth.** Open estate accounts, show recorded £500 difference and change fictional statement to £10,000; preview CSV. Open Wills → Instructions → Preview draft will. Show the formatted will preview, Word and HTML exports, and separately labelled review report.

**2:40–3:00 — Product thinking.** Explain scoped MVP, source register, deterministic rules versus optional AI, test evidence and known limitations. Ask the practitioner which error types or review steps actually cause most rework.

## Product case study

**Context:** EstatePilot explores how private client practice workflows can be expressed as product requirements and reviewable software.

**Discovery:** Reviewed public HMCTS/HMRC/OPG guidance, relevant statutes and vendor product descriptions. No customer discovery or ROI measurement yet. Identified three hypotheses: missing information is expensive; deterministic checks can catch objectively observable discrepancies; reviewers want provenance and control.

**Product decisions:** Prioritised probate and LPAs because they combine evidence, structured data, sequential requirements and human decision boundaries. Differentiated checklist completeness from legal validity. Deferred tax engines and autonomous filing, chose no-key synthetic demo and exact pence. Competitors already offer broad estates functionality; this explores a review layer.

**Execution:** Independent TypeScript domain model, evidence IDs, editable fictional scenarios, revise/approve state transitions, draft exports, source register, local-only optional AI candidate adapter. Tests exercise both positive and adverse cases. Present actual results only. This constitutes engineering evidence, not evidence of practitioner adoption or legal accuracy.

**Next:** Interview practitioners using think-aloud tasks, validate rules and exceptions with qualified reviewers, measure errors and time against current workflow, then invest in secure data architecture and integration only if discovery supports it.

In **Documents** select **Download HTML (.html)** to inspect the standalone, printable report. It retains fictional inputs, missing values, current findings, evidence IDs and review history. In estate accounts, clear the statement amount to show that an unknown balance cannot be reconciled. Undo restores the amount as a new revision.

Changes stay in this browser after a reload. In **Practice overview**, export a JSON backup or import only a validated backup; **Delete matter** removes a fictional matter with confirmation, and **Reset synthetic data** clears the saved copy. Browser storage is not encrypted or audit-grade, so use fictional data only.
