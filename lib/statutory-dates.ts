import type { Matter } from "./domain.ts";
import { addCalendarDays, addMonths } from "./calendar.ts";

// England & Wales statutory and procedural deadline rules.
//
// Every numeric rule below was checked against a primary source on 2027-01-01
// (legislation.gov.uk, GOV.UK or the HMRC Trust Registration Service Manual).
// Rules with no fixed statutory period return null from compute and carry a
// note explaining why. Nothing here is legal advice: each date is a prompt for
// practitioner review, not a substitute for checking the current law and the
// facts of the matter.
//
// authorityIds are slug strings in the form used by lib/authorities.ts
// (e.g. "ihta84-s226"). They are recorded as plain strings so this module does
// not depend on the authority register being present.

export type DeadlineRule = {
  id: string;
  title: string;
  area: "Probate" | "IHT" | "LPA" | "Trusts" | "Wills" | "Court of Protection";
  trigger: string;
  rule: string;
  authorityIds: string[];
  compute: (triggerDate: string) => string | null;
  note?: string;
};

export type SuggestedDeadline = {
  ruleId: string;
  title: string;
  triggerDate: string;
  dueDate: string;
  rule: string;
  authorityIds: string[];
};

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

// Last day of the month that is `months` months after the month of `date`.
// Example: 2026-01-15 + 6 months -> 2026-07-31.
function endOfMonthAfter(date: string, months: number): string | null {
  if (!isValidDate(date)) return null;
  const firstOfMonth = date.slice(0, 8) + "01";
  const nextMonthFirst = addMonths(firstOfMonth, months + 1);
  if (!nextMonthFirst) return null;
  const due = addCalendarDays(nextMonthFirst, -1);
  return isValidDate(due) ? due : null;
}

// 31 January following the end of the tax year (6 April - 5 April) in which
// the trigger date falls.
function januaryAfterTaxYear(date: string): string | null {
  if (!isValidDate(date)) return null;
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  const beforeSixApril = month < 4 || (month === 4 && day <= 5);
  const taxYearEndYear = beforeSixApril ? year : year + 1;
  return `${String(taxYearEndYear + 1).padStart(4, "0")}-01-31`;
}

function addDaysRule(days: number): (triggerDate: string) => string | null {
  return (triggerDate: string) => {
    if (!isValidDate(triggerDate)) return null;
    const due = addCalendarDays(triggerDate, days);
    return isValidDate(due) ? due : null;
  };
}

function addMonthsRule(months: number): (triggerDate: string) => string | null {
  return (triggerDate: string) => {
    if (!isValidDate(triggerDate)) return null;
    const due = addMonths(triggerDate, months);
    return isValidDate(due) ? due : null;
  };
}

const noStatutoryDeadline = (): null => null;

export const DEADLINE_RULES: DeadlineRule[] = [
  {
    id: "iht-payment",
    title: "Inheritance Tax payment due",
    area: "IHT",
    trigger: "Date of death",
    rule:
      "Tax on the value transferred on death is due six months after the end of the month in which the death occurred. For example, a death in January gives a due date of 31 July. Interest runs on unpaid tax from the day after the due date.",
    authorityIds: ["ihta1984-s226", "govuk-iht-reporting"],
    compute: (triggerDate) => endOfMonthAfter(triggerDate, 6),
  },
  {
    id: "iht400-delivery",
    title: "IHT account (form IHT400) delivery",
    area: "IHT",
    trigger: "Date of death",
    rule:
      "The personal representatives' Inheritance Tax account must be delivered before the end of the period of twelve months from the end of the month in which the death occurred. Where that period has expired, the statute allows the later of that date and three months from the date the personal representatives first act as such.",
    authorityIds: ["ihta1984-s216", "govuk-iht-reporting"],
    compute: (triggerDate) => endOfMonthAfter(triggerDate, 12),
    note:
      "compute returns the twelve-month date from the end of the month of death. The later three-month alternative from first acting as personal representatives is not modelled.",
  },
  {
    id: "iht-corrective-account",
    title: "Corrective Inheritance Tax account",
    area: "IHT",
    trigger: "Date the personal representatives discover the delivered account is defective in a material respect",
    rule:
      "A person who discovers that a delivered Inheritance Tax account is defective in a material respect must deliver a further (corrective) account within six months of that time.",
    authorityIds: ["ihta1984-s217"],
    compute: addMonthsRule(6),
  },
  {
    id: "iht-land-loss-relief",
    title: "Claim relief on land or buildings sold at a loss",
    area: "IHT",
    trigger: "Date of death",
    rule:
      "GOV.UK guidance states that sales of land or buildings at a loss must usually be made within 3 years of the date of death (some within 4 years), with a claim for relief made using form IHT38 within 4 years of the person dying.",
    authorityIds: ["govuk-iht-reporting"],
    compute: addMonthsRule(48),
    note:
      "The 4-year claim date shown is computed from the date of death per GOV.UK guidance; the page also states that most qualifying sales must be made within 3 years of death (some within 4). Check the statutory conditions in IHTA 1984 s 191 for the specific sale.",
  },
  {
    id: "iht-shares-loss-relief",
    title: "Claim relief on shares sold at a loss",
    area: "IHT",
    trigger: "Date of death",
    rule:
      "GOV.UK guidance states that relief for shares sold at a loss is claimed within 12 months of the person dying, using form IHT35.",
    authorityIds: ["govuk-iht-reporting"],
    compute: addMonthsRule(12),
    note:
      "The 12-month period is stated in GOV.UK guidance; the statutory conditions in IHTA 1984 s 179 should be checked for the specific sale.",
  },
  {
    id: "ipfda-claim",
    title: "Inheritance (Provision for Family and Dependants) Act 1975 claim",
    area: "Probate",
    trigger: "Date on which representation with respect to the estate is first taken out (date of grant)",
    rule:
      "An application for an order under section 2 must not be made after the end of the period of six months from the date on which representation with respect to the estate of the deceased is first taken out, except with the permission of the court. Nothing prevents an application before representation is first taken out.",
    authorityIds: ["ipfda1975-s4"],
    compute: addMonthsRule(6),
  },
  {
    id: "trs-register-non-taxable",
    title: "TRS registration: non-taxable trust",
    area: "Trusts",
    trigger: "Date the trust becomes registrable (non-taxable express trust)",
    rule:
      "A registrable non-taxable express trust must be registered on the Trust Registration Service within 90 days of becoming registrable.",
    authorityIds: ["hmrc-trs-manual", "hmrc-trs-register"],
    compute: addDaysRule(90),
  },
  {
    id: "trs-register-taxable",
    title: "TRS registration: taxable trust created on or after 6 April 2021",
    area: "Trusts",
    trigger: "Date the trustees become liable to a relevant UK tax",
    rule:
      "A registrable taxable trust created on or after 6 April 2021 must register within 90 days of the trustees becoming liable to tax (or by 1 September 2022, whichever is later).",
    authorityIds: ["hmrc-trs-manual"],
    compute: addDaysRule(90),
    note:
      "The 1 September 2022 transitional date is historical and is not modelled by compute.",
  },
  {
    id: "trs-annual-update",
    title: "TRS annual declaration for a taxable trust",
    area: "Trusts",
    trigger: "A date within the tax year in which the trust has a tax liability",
    rule:
      "A taxable trust must declare its record up to date on an annual basis by 31 January following the end of each tax year in which a tax liability arises.",
    authorityIds: ["hmrc-trs-manual"],
    compute: januaryAfterTaxYear,
    note:
      "The trigger is any date within the relevant tax year (6 April to 5 April); compute returns the 31 January after that tax year ends.",
  },
  {
    id: "trs-change-update",
    title: "TRS update after a change (non-taxable trust)",
    area: "Trusts",
    trigger: "Date the trustees become aware of a change to trust details or beneficial ownership",
    rule:
      "For a non-taxable trust, the Trust Registration Service record must be updated within 90 days of the date the trustees become aware of changes to the trust details or beneficial ownership.",
    authorityIds: ["hmrc-trs-manual"],
    compute: addDaysRule(90),
  },
  {
    id: "probate-caveat",
    title: "Probate caveat duration",
    area: "Probate",
    trigger: "Date the caveat is entered",
    rule:
      "A caveat lasts for 6 months and stops all applications for probate on the estate being granted during that time. It can be extended for a further 6 months, and an extension can only be applied for in the last month before the caveat expires.",
    authorityIds: ["govuk-probate-caveat"],
    compute: addMonthsRule(6),
  },
  {
    id: "standing-search",
    title: "Standing search duration",
    area: "Probate",
    trigger: "Date the standing search is applied for",
    rule:
      "A standing search asks for a copy of a probate if it is granted in the next 6 months. It can be extended after 6 months.",
    authorityIds: ["govuk-standing-search"],
    compute: addMonthsRule(6),
  },
  {
    id: "lpa-objection",
    title: "Objection to registration of an LPA",
    area: "LPA",
    trigger: "Date of the notice of intention to register the LPA given to a person entitled to notice",
    rule:
      "A person entitled to notice who objects to registration on a ground in paragraph 13(1) of Schedule 1 to the Mental Capacity Act 2005 must give notice of objection to the Public Guardian before the end of the period of 5 weeks beginning with the date on which the notice is given. An application to the court on the grounds in paragraph 13(2) must be made within the same 5-week period.",
    authorityIds: ["lpa-regs-2007", "mca2005-sch1-para13"],
    compute: addDaysRule(35),
    note:
      "5 weeks is computed as 35 calendar days from the notice date. Confirm the inclusive day-count and the actual notice date before relying on the last day.",
  },
  {
    id: "lpa-registration",
    title: "Registration of an LPA",
    area: "LPA",
    trigger: "Date the donor signs the LPA",
    rule:
      "There is no statutory deadline for applying to register an LPA. GOV.UK guidance says registration takes 8 to 10 weeks if there are no mistakes in the application.",
    authorityIds: ["govuk-lpa-register"],
    compute: noStatutoryDeadline,
    note:
      "No statutory deadline: compute returns null. The 8 to 10 week processing time in guidance is not a legal deadline.",
  },
  {
    id: "probate-application",
    title: "Application for probate",
    area: "Probate",
    trigger: "Date of death",
    rule:
      "There is no maximum time limit within which a personal representative must obtain a grant of probate in England and Wales. Inheritance Tax payment and account delivery deadlines run independently.",
    authorityIds: ["gov-applying-probate", "moj-probate-time-limits"],
    compute: noStatutoryDeadline,
    note:
      "No statutory deadline: compute returns null. The Ministry of Justice confirmed in a written answer of 3 November 2025 that there is currently no maximum time limit to obtain a grant.",
  },
];

export function computeDeadline(id: string, triggerDate: string): string | null {
  if (!isValidDate(triggerDate)) return null;
  const rule = DEADLINE_RULES.find((item) => item.id === id);
  if (!rule) return null;
  const due = rule.compute(triggerDate);
  return due && isValidDate(due) ? due : null;
}

export function suggestedDeadlines(m: Matter): SuggestedDeadline[] {
  const suggestions: SuggestedDeadline[] = [];
  const add = (ruleId: string, triggerDate: string) => {
    if (!isValidDate(triggerDate)) return;
    const rule = DEADLINE_RULES.find((item) => item.id === ruleId);
    if (!rule) return;
    const dueDate = rule.compute(triggerDate);
    if (!dueDate || !isValidDate(dueDate)) return;
    suggestions.push({
      ruleId: rule.id,
      title: rule.title,
      triggerDate,
      dueDate,
      rule: rule.rule,
      authorityIds: [...rule.authorityIds],
    });
  };
  if (m.module === "Probate") {
    if (isValidDate(m.deathDate)) {
      add("iht-payment", m.deathDate);
      add("iht400-delivery", m.deathDate);
    }
    if (isValidDate(m.grantDate)) add("ipfda-claim", m.grantDate);
  }
  return suggestions;
}
