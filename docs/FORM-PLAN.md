# Form plan

`lib/form-plan.ts` turns the facts recorded on a `Matter` into a deterministic,
review-gated list of the official forms and channels that are likely required, with the
reason for each conclusion, the fields or evidence it rests on, and any gap that
prevents the form being completed.

It is a practice aid only. It does not decide entitlement, capacity, tax treatment or
validity, makes no network calls, mutates nothing and never approves a form for
submission. Every plan carries a `note` stating that human review is required and that
the output is not legal advice.

## Contract

```ts
export type FormPlanItem = {
  formId: string;            // always resolves through formById() in lib/forms.ts
  title: string;             // the register title for that form
  reason: string;            // why this matter points to it, naming the matter fields
  state: "required" | "consider" | "not indicated";
  dependsOn: string[];       // matter fields or evidence ids the conclusion rests on
  gap?: string;              // what is missing before the form can be completed
};

export type FormPlan = {
  matterId: string;
  module: Module;
  items: FormPlanItem[];
  gaps: string[];            // missing facts that block a reliable plan
  note: string;              // human review required; not legal advice
};

export function buildFormPlan(m: Matter): FormPlan;
export function formPlanToText(plan: FormPlan): string;
export function formPlanToMarkdown(plan: FormPlan): string;
```

`buildFormPlan` is pure: it copies nothing from the input and returns fresh objects.
Items are sorted by state (`required`, then `consider`, then `not indicated`), then by
`formId`, then by `reason`. Two calls on the same matter therefore produce identical
output, and a cloned matter produces an equal plan. A form id that does not resolve in
`lib/forms.ts` is never emitted.

## How facts map to forms

### Probate

| Recorded fact | Plan effect |
| --- | --- |
| `probateRoute = "testate"` | `PA1P` **required**; `PA1A` not indicated |
| `probateRoute = "intestate"` | `PA1A` **required**; `PA1P` not indicated |
| `probateRoute = "unknown"` | both `PA1P` and `PA1A` **consider**, each with a gap, plus a plan gap |
| `grantRoute = "letters of administration with will annexed"` or `"renunciation or other (review)"` | gap on the application form; `PA15` **consider** for a recorded renunciation |
| grant already recorded (`administrationStage` at or after `Grant recorded` **and** a valid `grantDate`) | `PA1P` and `PA1A` **not indicated**, with a reason; online route dropped; `ESTATE-ACCOUNTS` **consider** |
| `taxRoute = "full account (reviewed)"` | `IHT400` and `IHT422` **required**; `IHT400-NOTES` and `IHT400-CALC` **consider** |
| `taxRoute = "excepted (reviewed)"` | `IHT205`: **required** only where `deathDate` is on or before 31 December 2021, otherwise **consider** with a gap explaining that IHT205 is legacy and the death date must be confirmed; `IHT400` not indicated |
| `taxRoute = "unreviewed"` | `IHT400` and `IHT205` **consider**, each with a gap; plan gap for the unreviewed route |

Schedules under a reviewed full account are included only where their subject is
evidenced in the inventory:

| Evidenced in the matter | Schedule (`consider`) |
| --- | --- |
| an asset label matching property, land, house, flat, farm, freehold or leasehold | `IHT405` |
| an asset label matching shares, stock, equity, investment, portfolio, fund, ISA or bond | `IHT411` |
| an asset label matching pension, annuity, retirement or SIPP | `IHT409` |
| an asset label matching life assurance, life insurance, life policy or endowment | `IHT410` |
| an asset label matching household goods, furniture, jewellery or contents | `IHT407` |
| an asset label matching business, partnership or sole trader | `IHT413` |
| an asset label matching foreign, overseas or abroad | `IHT417` |
| an asset label matching bank, savings, building society, NS&I, premium bond, account or deposit | `IHT406` |
| an asset with ownership `joint tenants` or `tenants in common` | `IHT404` |
| a liability asset (`liability = true`) | `IHT419` |
| one or more recorded `gifts` | `IHT403` |

`PA1P-ONLINE` is listed as **consider** while the grant is not yet recorded, as the
alternative channel to the paper application. `PA11` / `PA12` appear as **consider**
only where an executor or administrator role is recorded that does not match the
recorded route. Renunciation-driven `PA15`/`PA17` are never guessed beyond a recorded
renunciation grant route.

### LPA

- `m.lpaType = "LP1F"` → `LP1F` **required** (or **not indicated** where
  `registration = "registered"`); `LP1H` not indicated. `m.lpaType = "LP1H"` is the
  mirror.
- `LP12` is always **consider** as OPG guidance, not a form.
- `continuationSheets > 0` → `LPC` **required**.
- `LP3`: **required** where `notification` is `"unreviewed"` or `"notified"` (with a gap)
  or a person to notify is recorded; **not indicated** when `notification = "not required"`
  and no person to notify is recorded; a plan gap is recorded when notification is
  unreviewed.
- LP1F/LP1H carries a gap when `formVersion` is blank or no confirmed `LPA pack`
  evidence exists.
- Registration with no recorded `registrationRef` produces a plan gap.

### Wills

- There is **no prescribed will form** in England and Wales. The plan lists a single
  `WILL-S9-REF` item as **consider**, stating the Wills Act 1837 s 9 execution
  requirements and citing the authority id `wa1837-s9` only where that id resolves in
  `lib/authorities.ts` (it does in the shipped register). No form code is invented.
- The plan gap records that no prescribed form exists, and the item carries a gap where
  execution (`willInstructions.executionDate`, `witness1`, `witness2`) is not recorded.

### Trusts

- `trsStatus = "update required"` → `TRS` **required**, plus a gap for a missing
  `trsRef`.
- `trsStatus = "registered"` → `TRS` **consider**; `"not registerable (reviewed)"` →
  `TRS` not indicated; `"unreviewed"` → `TRS` **consider** with a gap.
- `IHT100` is **consider** only where the matter records a gift (taxable-event evidence),
  with a gap noting that IHT100a–IHT100e event form selection is review-only. No
  IHT100 event form is asserted without a recorded event.
- A registered trust with no `trsRef` produces a plan gap.

### Accounts

- No prescribed form. `ESTATE-ACCOUNTS` is **consider** as the GOV.UK guidance
  reference entry, with a plan gap stating that no form is prescribed.

## Renderers

- `formPlanToText`: plain-text report with the note, one block per item (state, code,
  title, reason, dependency list, gap) and a gaps section. Blank gaps are omitted.
- `formPlanToMarkdown`: heading, blockquote note, a six-column items table and a gaps
  list. Cell values escape `\`, `|` and `"`, and replace newlines with spaces, so
  quotes or pipes in a matter id, reason or gap cannot break the table. Each rendered
  row always has six columns.

## Usage

```ts
import { fixtures } from "./lib/fixtures.ts";
import { buildFormPlan, formPlanToMarkdown } from "./lib/form-plan.ts";

const plan = buildFormPlan(fixtures[0]);
console.log(formPlanToMarkdown(plan));
```

Example for `EP-001` (testate, excepted route, death on 12 October 2026):

- `PA1P` — **required**
- `IHT205` — **consider**, with a gap that IHT205 is withdrawn for deaths after
  31 December 2021
- `PA1P-ONLINE` — **consider**
- `IHT400` — not indicated
- `PA1A` — not indicated

## Limits

- The plan is derived only from fields on `Matter` and the registers in
  `lib/forms.ts`, `lib/authorities.ts` and `lib/domain.ts`. It does not read external
  sources and has no knowledge of the law beyond those entries.
- Schedule selection uses a label keyword match on the recorded inventory. A
  differently named asset may not match; the IHT400 notes direct the practitioner to
  the triggers on pages 5–6 of the form, which remain authoritative.
- `taxRoute`, `probateRoute`, `grantRoute`, `trsStatus`, `notification` and `lpaType`
  are taken as recorded. The plan does not re-review or certify those decisions.
- No form version, fee, deadline or threshold is asserted here; the register entries
  and their landing pages remain the reference.
- Out of scope: contentious probate forms, Scotland and Northern Ireland.
