# LEAN record, EVA artefacts and the deadline engine

**Status: draft — requires practitioner review.** This guide describes three
supporting tools in EstatePilot: the LEAN operating standard record
(`lib/lean.ts`), Evidence Verification Artefacts (`lib/eva.ts`) and the
England & Wales deadline engine (`lib/calendar.ts`, `lib/statutory-dates.ts`).
None of these tools gives legal, tax or capacity advice, approves a matter or
submits anything. Every output is a draft for a qualified practitioner to check.

## LEAN operating standard record

LEAN stands for **Locate, Evidence, Assess, Next steps**. It is the operating
standard used across CodeCounsel practice tools. `buildLeanRecord(matter, today)`
turns the recorded matter into four entries, one per step:

| Step | What it asks | Typical facts and refs |
| --- | --- | --- |
| Locate | Who and what is this matter, and what is the scope? | Module, parties, route, key dates; refs to findings about people, title and route |
| Evidence | What supports each recorded fact? | Evidence register, confirmed/unconfirmed counts, missing required kinds; refs to evidence ids and evidence findings |
| Assess | Do the recorded facts support the practitioner's conclusion? | Blocker and review counts, approval gate state, module figures; refs to all finding ids |
| Next steps | What happens next, by whom and by when? | Key dates with overdue/due-today/upcoming state, module next actions; refs to key-date ids and action findings |

Each entry has a `state` of `complete`, `open` or `blocked`:

- `blocked` means at least one blocker finding is assigned to that step. The
  `Assess` entry is blocked whenever the matter has any blocker finding at all.
- `open` means the step has findings assigned to it, or its core facts are not
  yet recorded (for example no evidence records or no key dates).
- `complete` means no findings are assigned to that step and its core facts are
  present. It does **not** mean the matter is approved: the record note always
  says practitioner review and approval are still required.

`buildLeanRecord` is pure and deterministic for a given matter and date. It
never mutates the matter, never calls a model and never invents references:
every `refs` entry is an evidence id, a key-date id or a finding id derived from
the matter. If any blocker exists, the record note states that the matter is
**not ready for approval**; the record has no "ready" flag.

`leanToText` and `leanToMarkdown` render the same record for a file note or
client file. Both open with a **DRAFT, REQUIRES REVIEW** notice and close with a
statement that the record is not legal, tax or capacity advice.

## Evidence Verification Artefacts (EVA)

An EVA is a machine-checkable record binding one claim to its source, an exact
excerpt, a content hash, a status and (where reviewed) a human verifier.
`buildEvaSet(matter, today)` creates artefacts in three groups:

1. one per evidence record (`fact`, or `valuation` where the kind is Valuation);
2. one per asset or liability (`valuation`);
3. one per readiness finding (`finding`).

Artefact format:

| Field | Meaning |
| --- | --- |
| `id` | `EVA-<matterId>-<seq>`, for example `EVA-EP-001-001` |
| `matterId` | Matter the artefact belongs to |
| `claim` | The proposition being relied on |
| `claimType` | `fact`, `finding`, `valuation`, `date`, `identity` or `authority` |
| `sourceRef` | Evidence id, `official:<authorityId>`, or `missing` |
| `excerpt` | Exact excerpt from the recorded evidence summary, or `""` |
| `hash` | SHA-256 hex of the canonical payload |
| `status` | `verified`, `unverified`, `missing-source` or `stale` |
| `checkedOn` | ISO date of the source check, or `""` |
| `verifier` | Reviewer name where reviewed, else `""` |
| `refs` | Related evidence, finding or key-date ids |

Status is derived from the recorded matter:

- `missing-source` — no source reference or no recorded excerpt;
- `unverified` — a source and excerpt exist but the evidence is not confirmed,
  or the matter has no current review;
- `verified` — the evidence is confirmed and a review exists for the current
  revision (the reviewer name and date are copied into `verifier` and `checkedOn`);
- `stale` — a review exists but it is for an earlier revision, so the source
  check no longer matches the current record.

The canonical payload is the fixed-order JSON of every field except `hash`,
prefixed with `estatepilot.eva.v1`. `hashEva` returns the SHA-256 hex of that
payload. SHA-256 is implemented in pure TypeScript inside `lib/eva.ts` so the
module can be imported by a browser bundle; it does not import `node:crypto`.
The implementation is tested against the standard vectors (`""` →
`e3b0c442...b855`, `"abc"` → `ba7816bf...15ad`) and against Node's crypto for
block-boundary inputs.

### Hash chain meaning and limits

The hash is an integrity check over the recorded artefact. It proves that the
claim, source reference, excerpt, status, date, verifier and refs have not
changed since the hash was computed. `verifyEvaSet` recomputes every hash,
checks the id format and matter prefix, rejects duplicate ids and flags
malformed or inconsistent fields.

Limits to be explicit about:

- **Not a blockchain or an external anchor.** There is no append-only log,
  timestamp authority or signature. The set is an array of records held in the
  matter export. Anyone who can edit the export can change an artefact and
  recompute its hash; `verifyEvaSet` will not detect that without a trusted
  copy of the hash or a signed manifest.
- **Integrity, not truth.** A valid hash shows the record has not changed. It
  does not show that the excerpt is accurate, that the source document is
  genuine, or that the claim is legally correct.
- **Excerpt provenance.** The excerpt is copied from the recorded evidence
  summary, not from an image or PDF. OCR and transcription errors sit upstream
  of EVA.
- **Deletion is not detected.** Removing a whole artefact from the set leaves
  the remaining hashes valid. Compare artefact counts or ids against a trusted
  reference if completeness matters.
- **Review status is only as good as the matter record.** A `verified` status
  records that a named reviewer approved the current revision; it is not a
  digital signature.

`evaToJson` exports the set with schema, summary and a draft notice.
`evaToCsv` exports a flat table and prefixes cells that begin with `=`, `+`,
`-`, `@`, tab or newline with an apostrophe so spreadsheet software does not
execute them as formulas.

## Deadline engine

`lib/calendar.ts` holds the England & Wales bank holidays published by GOV.UK
(`https://www.gov.uk/bank-holidays.json`, division `england-and-wales`, fetched
on 2027-01-01). At that date the feed published events through 2029 only; no
2030 entries existed, so none are recorded rather than being estimated. Re-fetch
and extend `EW_BANK_HOLIDAYS` when GOV.UK publishes 2030. Date helpers use UTC
calendar days; `addMonths` clamps to month end (31 January + 1 month is 28 or 29
February), `addWorkingDays` skips weekends and bank holidays, and
`workingDaysBetween` counts the half-open interval `[a, b)` and is signed.

`lib/statutory-dates.ts` records deadline rules with a trigger, a plain-English
rule, authority ids and a `compute(triggerDate)` function. Each numeric rule was
checked against a primary source on 2027-01-01:

| Rule | Period | Authority |
| --- | --- | --- |
| IHT payment | 6 months after end of month of death | IHTA 1984 s 226 |
| IHT400 delivery | 12 months after end of month of death (or 3 months from first acting, if later) | IHTA 1984 s 216(6) |
| Corrective account | 6 months from discovery | IHTA 1984 s 217 |
| IPFDA 1975 claim | 6 months from grant | IPFDA 1975 s 4 |
| TRS registration (non-taxable) | 90 days from becoming registrable | TRSM40010 |
| TRS registration (taxable, created on/after 6 Apr 2021) | 90 days from liability to tax | TRSM40010 |
| TRS annual update | 31 January after the tax year | TRSM40010 |
| TRS change update (non-taxable) | 90 days from awareness | TRSM40010 |
| Probate caveat | 6 months, extendable by 6 months | GOV.UK caveat guidance |
| Standing search | 6 months, extendable | GOV.UK probate search guidance |
| LPA objection | 5 weeks from notice | SI 2007/1253 reg 14; MCA 2005 Sch 1 para 13 |
| LPA registration | no statutory deadline | GOV.UK LPA guidance |
| Probate application | no statutory deadline | MoJ written answer, 3 Nov 2025 |
| IHT land/shares loss relief | 4 years / 12 months from death | GOV.UK IHT reporting guidance |

### Review requirement

The deadline engine is a prompt, not an advice engine.

- **Verify the trigger date.** `compute` uses the date supplied. For IPFDA the
  trigger is the date representation is first taken out, not the date of death;
  for the LPA objection the trigger is the date of the OPG notice, not the date
  the donor signed; for TRS annual updates the trigger is any date in the
  relevant tax year.
- **Check the alternatives and exceptions.** `iht400-delivery` computes the
  twelve-month date only; the statute allows the later of that date and three
  months from the personal representatives first acting. The LPA objection
  period is computed as 35 days from the notice date; confirm the inclusive
  day-count for the actual notice date. TRS rules differ for trusts created
  before 6 April 2021 and for trusts that become liable to tax later.
- **Do not treat a null as "no deadline".** `lpa-registration` and
  `probate-application` return `null` because there is no fixed statutory
  period; other timing pressures (tax, IHT account, limitation, client
  expectations) still apply.
- **Re-check the law.** Authority ids are recorded as slug strings so this
  module does not depend on the authority register. Check the current version
  of each provision and any transitional rules before relying on a date.
- **Professional judgement.** Every suggested date, status and LEAN state is a
  draft requiring review by a qualified practitioner. No output is legal or tax
  advice and no output is an approval.

## Sources checked on 2027-01-01

- GOV.UK bank holidays JSON: <https://www.gov.uk/bank-holidays.json>
- GOV.UK, How to value an estate for Inheritance Tax and report its value:
  <https://www.gov.uk/valuing-estate-of-someone-who-died/inheritance-tax-to-pay>
- GOV.UK, Pay your Inheritance Tax bill: <https://www.gov.uk/paying-inheritance-tax>
- Inheritance Tax Act 1984 ss 216, 217, 226:
  <https://www.legislation.gov.uk/ukpga/1984/51/section/216>,
  <https://www.legislation.gov.uk/ukpga/1984/51/section/217>,
  <https://www.legislation.gov.uk/ukpga/1984/51/section/226>
- Inheritance (Provision for Family and Dependants) Act 1975 s 4:
  <https://www.legislation.gov.uk/ukpga/1975/63/section/4>
- HMRC Trust Registration Service Manual TRSM40010:
  <https://www.gov.uk/hmrc-internal-manuals/trust-registration-service-manual/trsm40010>
- GOV.UK, Register a trust: <https://www.gov.uk/guidance/register-a-trust>
- GOV.UK, Stopping a probate application:
  <https://www.gov.uk/stop-probate-application>
- GOV.UK, Search probate records (standing search):
  <https://www.gov.uk/search-will-probate>
- Lasting Powers of Attorney, Enduring Powers of Attorney and Public Guardian
  Regulations 2007, reg 14: <https://www.legislation.gov.uk/uksi/2007/1253/regulation/14/made>
- Mental Capacity Act 2005, Sch 1 para 13:
  <https://www.legislation.gov.uk/ukpga/2005/9/schedule/1>
- GOV.UK, Make, register or end a lasting power of attorney:
  <https://www.gov.uk/power-of-attorney>
