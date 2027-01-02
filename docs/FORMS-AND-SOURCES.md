# Forms and sources

This note explains what the EstatePilot form library (`lib/forms.ts`), authority register
(`lib/authorities.ts`) and rule register (`lib/rules.ts`) contain, what was checked against an
official page, and what is deliberately left out. It is a practice aid for England and Wales
private-client work. It is not legal advice, and nothing here is a substitute for checking the
current form version, fee or rule before it is used.

All three modules are pure, offline and deterministic. They make no network calls at runtime and
store no client data.

## What is in the registers

| Register | Entries | Checked | Notes |
| --- | --- | --- | --- |
| `lib/forms.ts` | 142 forms and reference entries | 2027-01-01 to 2027-01-02 | 69 landing pages fetched 2027-01-01; 72 added and one (EX160) re-pointed after a GOV.UK collection review on 2027-01-02 (`status: "verified"`). |
| `lib/authorities.ts` | 84 authorities | 2027-01-01 to 2027-01-02 | 72 verified from the page; 12 indexed because legislation.gov.uk returned 503 or the page could not be fetched. |
| `lib/rules.ts` | 70 rules | 2027-01-01 | 47 deterministic, 23 review-only; `validateRuleRegister()` returns `[]`. |

"Verified" means the official GOV.UK, legislation.gov.uk, OPG, SRA, ICO or STEP page was fetched
during this build and its title, purpose and (where relevant) publication date were read. It does
not mean the form itself has been reviewed field by field, that the version is the one the court
will accept on any given day, or that the law has not changed since the check date.

"Indexed" means the citation and URL were located from an official citation or the official site
index, but the page could not be fetched at the time of checking, so the entry needs re-verification
before it is relied on. `validateRuleRegister()` and the tests both accept indexed entries.

### Indexed entries

`legislation.gov.uk` was intermittently returning HTTP 503 ("scheduled maintenance") during the
build on 2027-01-01. The following entries are therefore `indexed`:

- `tca2013` — Trusts (Capital and Income) Act 2013
- `tda1999-s1` — Trustee Delegation Act 1999, s 1
- `ipfda1975-s1` — Inheritance (Provision for Family and Dependants) Act 1975, s 1
- `poca2002-s330` — Proceeds of Crime Act 2002, s 330
- `probate-fees-order-2004` — Non-Contentious Probate Fees Order 2004 (SI 2004/3120)
- `ico-storage-limitation` — ICO guidance, Principle (e): Storage limitation (ICO returned HTTP 403)

Every other legislative entry was fetched on 2027-01-01, including Wills Act 1837 ss 9, 15, 18 and
33; Administration of Estates Act 1925 ss 46 and 47; Inheritance Tax Act 1984 ss 4, 7, 8A, 18, 23,
38 and 106; Mental Capacity Act 2005 ss 1, 2, 3 and 9; Trustee Act 1925 s 36; Trustee Act 2000
ss 1, 3 and 4; the LPA Regulations 2007 (SI 2007/1253); the Court of Protection Rules 2017
(SI 2017/1035); the Non-Contentious Probate Rules 1987 (SI 1987/2024); the Money Laundering
Regulations 2017 (SI 2017/692); and the Excepted Estates Regulations 2004 (SI 2004/2543).

## Coverage by area

### Forms (`lib/forms.ts`)

| Area | Entries | What is covered |
| --- | --- | --- |
| Probate | 15 | PA1P, PA1A, the online route (PA1P-ONLINE), PA11, PA12, PA13, PA14, PA15, PA16, PA17, PA19, PA8A, PA8B, PA1S, PA7A |
| IHT | 30 | IHT400, IHT400 calculation, IHT400 notes, IHT401–IHT420 schedules, IHT421, IHT422, IHT435, IHT436, IHT437, IHT205, IHT207 |
| LPA | 6 | LP1F, LP1H, LP3, LP12, LPC continuation sheets, LPA120 |
| Court of Protection | 8 | COP1, COP1A, COP1C, COP3, COP4, COP24, COP44A, COP GN8 |
| Trusts | 7 | TRS registration guidance, IHT100, IHT100a, IHT100b, IHT100c, IHT100d, IHT100e |
| Wills | 2 | WILL-S9-REF (statutory requirements, no prescribed form), PA7ENV (will storage envelope label) |
| Estate accounts | 1 | ESTATE-ACCOUNTS (no prescribed form; GOV.UK distribution guidance as the reference point) |
| **Total** | **69** | |

Each entry records the official title, provider, landing page, when it is used, the channel
(paper, online, or no prescribed form), 3–6 preparation points, companion form ids, status and the
date checked.

`formsForModule` maps modules to areas and returns:

| Module | Areas returned | Forms |
| --- | --- | --- |
| Probate | Probate, IHT, Estate accounts | 46 |
| LPA | LPA, Court of Protection | 14 |
| Wills | Wills, Court of Protection | 10 |
| Accounts | Estate accounts, IHT | 31 |
| Trusts | Trusts | 7 |

### Authorities (`lib/authorities.ts`)

| Kind | Entries |
| --- | --- |
| statute | 26 |
| statutory-instrument | 4 |
| court-rule | 2 |
| guidance | 27 |
| regulator | 5 |
| professional | 2 |
| form | 2 |
| **Total** | **68** |

Coverage spans Wills Act 1837, Administration of Estates Act 1925, Inheritance Tax Act 1984,
Mental Capacity Act 2005, Trustee Act 1925 and 2000, Trusts (Capital and Income) Act 2013, Trustee
Delegation Act 1999, Inheritance (Provision for Family and Dependants) Act 1975, Proceeds of Crime
Act 2002, the LPA Regulations 2007, Court of Protection Rules 2017, Non-Contentious Probate Rules
1987, Money Laundering Regulations 2017, Excepted Estates Regulations 2004, the probate fees order,
HMCTS and GOV.UK probate and Court of Protection guidance, HMRC IHT and TRS guidance and manuals,
OPG LPA guidance, SRA Accounts Rules 2019 and Code of Conduct, Law Society private-client
guidance, ICO lawful basis and storage limitation guidance, and STEP technical guidance.

`authoritiesForModule` returns the cross-cutting `["All"]` entries plus those tagged for the module:
Probate 35, LPA 22, Wills 22, Accounts 11, Trusts 22.

### Rules (`lib/rules.ts`)

| Module | Rules | Deterministic | Review-only |
| --- | --- | --- | --- |
| Probate | 24 | 14 | 10 |
| LPA | 16 | 14 | 2 |
| Wills | 12 | 9 | 3 |
| Accounts | 7 | 5 | 2 |
| Trusts | 7 | 5 | 2 |
| All | 4 | 0 | 4 |
| **Total** | **70** | **47** | **23** |

Deterministic rules are limited to checks that can be made mechanically from matter fields:
missing or invalid values, dates, ownership and share fields, signature counts, signing order,
same-day sequence confirmation, witness name conflicts, residue shares totalling 100%, ledger
completeness, reconciliation, reserve exceeding the book balance, and TRS status fields.
Statutory entitlement, capacity, tax, reliefs, exemptions, trust registerability and IHT100 event
selection are `review-only`.

Every rule cites at least one authority id, and every authority id resolves. 52 of the 68
authorities are cited by at least one rule; the remainder support the workflow and forms without a
coded rule yet.

## What is deliberately excluded

- **No form facsimiles.** The library records titles, landing pages, preparation points and
  procedural notes. It does not reproduce form wording, box numbers, field lists or layout. The
  handful of references to IHT400 pages or boxes (pages 5–6 to find the schedules, box 104 for
  gifts with reservation, box 109 for the calculation) are signposts to the official guidance, not
  a copy of the form.
- **No fee amounts.** Probate fees, LPA fees and Court of Protection fees change. The LPA120 entry,
  the probate fees order entry and the COP44 entry all point to the official page and state that no
  amount is recorded here. The OPG page was last updated on 3 November 2026 and its update history
  records fee changes; always confirm the current fee before advising.
- **No thresholds, rates or allowances.** Nil rate band, residence nil rate band, excepted estate
  limits, intestacy statutory legacy and fixed net sums are not reproduced. The relevant entries
  point to the current HMRC guidance or rates and tables.
- **No deadlines beyond those read from the official guidance.** The only periods stated are those
  read in the IHT400 notes (12 months to deliver IHT400, interest from the first day of the seventh
  month after the month of death, 24 months for an IHT402 claim, at least 3 weeks for an IHT422
  reference) and the IHT100 guidance (6 months to pay, at least 3 weeks for a payment reference),
  together with the TRS guidance (90 days to supply missing information after registration). No
  other period is asserted.
- **No capacity, entitlement or tax determination.** These remain practitioner decisions and are
  marked review-only in the rule register.
- **No contentious probate forms.** The N2 claim form and related contentious forms were left out
  to keep the library on the non-contentious private-client route.
- **No legacy or superseded forms beyond IHT205.** IHT205 is included because it still applies to
  deaths on or before 31 December 2021 and is often needed for legacy matters; IHT217 (its
  companion claim form) is mentioned in notes but is not a separate entry.
- **Forms that could not be confirmed.** PA2, PA1C, LP2, LP10, LP1C, IHT438, IHT100g and COP42
  were not found as current official forms. IHT423, IHT430, IHT38, IHT30 and IHT217 are current
  forms outside the core grant and administration route and were left out to stay within the
  45–70 entry limit. IHT100b (death) and IHT100h are published separately and are mentioned in
  notes rather than listed.

## Verification method and limits

- GOV.UK pages and publication metadata were fetched on 2027-01-01, together with the IHT400
  notes, the IHT400 calculation, the LP12 guide and the IHT100 guidance.
- legislation.gov.uk was fetched where available; where it returned 503 the entry is `indexed`
  with a note saying so.
- `lib/forms.ts` entries that share an OPG publication page (LP1F, LP1H, LP3, LPC, LPA120) all
  point at the same official page. The note on each entry identifies the document concerned.
- Several forms have citizen and probate practitioner versions on the same landing page (PA1P,
  PA1A); the notes record this rather than duplicating entries.

## Maintenance

Re-check each entry before relying on it, and at least quarterly:

1. Fetch the official page and confirm the form is still current and the version date has not moved.
2. Update `checkedOn` only when the page has actually been fetched; otherwise leave the date and
   change the status to `indexed` or `unverified`.
3. If a form is withdrawn or replaced, say so in `notes` and set `status: "indexed"`.
4. Run `npx tsc --noEmit` and `node --experimental-strip-types --test tests/forms.test.ts
   tests/authorities.test.ts tests/rules.test.ts`. The tests check unique ids, https URLs,
   companion and authority resolution, module coverage, case-insensitive search, ISO dates that are
   not in the future, and that `validateRuleRegister()` returns `[]`.

## Using the registers

```ts
import { FORMS, formById, formsForModule, formSearch } from "./lib/forms.ts";
import { authoritiesForModule, authorityById, authoritySearch } from "./lib/authorities.ts";
import { RULES, ruleById, rulesByAuthority, rulesForModule, validateRuleRegister } from "./lib/rules.ts";

formById("PA1P");                 // one form, or undefined
formsForModule("Probate");        // 62 forms across Probate, IHT and Estate accounts
formSearch("residence nil");      // case-insensitive over id, title, area and usedWhen
authoritySearch("wills act");     // case-insensitive over id, title, topic, citation and issuer
rulesByAuthority("wa1837-s15");   // rules citing Wills Act 1837 s 15
validateRuleRegister();           // [] on the shipped data
```

Blank queries return an empty list, not the whole register.

## Status

- Registers implemented: forms, authorities and rules, with tests.
- Checked on: 2027-01-01.
- Next review: before reliance on any entry, and no later than 1 April 2027.
- Out of scope: fees, thresholds, form facsimiles, contentious probate, Scotland and Northern
  Ireland (except IHT421 and IHT207 as cross-border references).
