import type { Matter, Module } from "./domain.ts";
import { confirmedEvidence, validDate } from "./domain.ts";
import { formById } from "./forms.ts";
import { authorityById } from "./authorities.ts";

// Deterministic, review-gated form plan.
// Maps the facts recorded on a Matter to the official forms and channels that are
// likely required, with reasons and gaps. It is a practice aid only: it never
// decides entitlement, capacity, tax treatment or validity, makes no network calls
// and does not mutate the matter it is given.

export type FormPlanState = "required" | "consider" | "not indicated";

export type FormPlanItem = {
  formId: string; // must exist in lib/forms.ts (formById)
  title: string;
  reason: string; // why this matter points to it, referencing matter fields
  state: FormPlanState;
  dependsOn: string[]; // matter fields or evidence ids the conclusion rests on
  gap?: string; // what is missing before the form can be completed
};

export type FormPlan = {
  matterId: string;
  module: Module;
  items: FormPlanItem[];
  gaps: string[]; // missing facts that block a reliable plan
  note: string; // always states human review required and not legal advice
};

const REVIEW_NOTE =
  "Deterministic draft for human review only; not legal, tax or practice advice. " +
  "Confirm the current form version, channel and fee on the official page before use.";

const STATE_ORDER: Record<FormPlanState, number> = {
  required: 0,
  consider: 1,
  "not indicated": 2,
};

const GRANT_RECORDED_STAGES: readonly Matter["administrationStage"][] = [
  "Grant recorded",
  "Asset realisation",
  "Debts and tax",
  "Distribution",
  "Final accounts",
];

// Item order within a matter: state, then formId, then reason. Purely lexical,
// so the plan is stable regardless of the order rules fire in.
function compareItems(a: FormPlanItem, b: FormPlanItem): number {
  return (
    STATE_ORDER[a.state] - STATE_ORDER[b.state] ||
    (a.formId < b.formId ? -1 : a.formId > b.formId ? 1 : 0) ||
    (a.reason < b.reason ? -1 : a.reason > b.reason ? 1 : 0)
  );
}

const confirmedId = (m: Matter, id: string): boolean =>
  !!id && m.evidence.some((e) => e.id === id && confirmedEvidence(e));

const confirmedKind = (m: Matter, kind: string): boolean =>
  m.evidence.some((e) => e.kind === kind && confirmedEvidence(e));

const hasCheck = (m: Matter, id: string): boolean =>
  m.checks.some((c) => c.id === id && c.done && confirmedId(m, c.evidence));

const hasPeopleRole = (m: Matter, role: string): boolean =>
  m.people.some((p) => p.role === role && p.name.trim().length > 0);

// Grant is treated as recorded only when the stage is past grant preparation AND
// a valid grant date is on file; the stage alone is not enough to say a form is
// no longer needed.
function grantRecorded(m: Matter): boolean {
  return GRANT_RECORDED_STAGES.includes(m.administrationStage) && validDate(m.grantDate);
}

// ---------------------------------------------------------------------------
// Probate
// ---------------------------------------------------------------------------

const ASSET_CLASSES: readonly {
  id: string;
  formId: string;
  matches: (label: string) => boolean;
  gap: string;
}[] = [
  {
    id: "property",
    formId: "IHT405",
    matches: (label) =>
      /(property|house|home|land|building|flat|cottage|bungalow|freehold|leasehold|garden|field|farm|residential)/.test(label),
    gap: "Confirm the date-of-death valuation of the property and the deceased's interest in it.",
  },
  {
    id: "shares",
    formId: "IHT411",
    matches: (label) => /(share|stock|equity|investment|portfolio|fund|isa|bond)/.test(label),
    gap: "Confirm the date-of-death value of the holding.",
  },
  {
    id: "pensions",
    formId: "IHT409",
    matches: (label) => /(pension|annuity|retirement|sipp)/.test(label),
    gap: "Confirm whether a scheme death benefit or pension in payment is involved.",
  },
  {
    id: "life-assurance",
    formId: "IHT410",
    matches: (label) => /(life assurance|life insurance|life policy|endowment)/.test(label),
    gap: "Confirm the policy, the premiums paid and who is entitled to the proceeds.",
  },
  {
    id: "household-goods",
    formId: "IHT407",
    matches: (label) => /(household|furniture|personal goods|jewellery|jewelry|contents)/.test(label),
    gap: "List the items and obtain valuations where the value is uncertain.",
  },
  {
    id: "business",
    formId: "IHT413",
    matches: (label) => /(business|partnership|sole trader|company interest)/.test(label),
    gap: "Confirm the business interest, its valuation and any business relief claimed.",
  },
  {
    id: "foreign-asset",
    formId: "IHT417",
    matches: (label) => /(foreign|overseas|abroad)/.test(label),
    gap: "Confirm the foreign asset value in sterling and any foreign tax paid.",
  },
  {
    id: "bank-account",
    formId: "IHT406",
    matches: (label) => /(bank|savings|current account|building society|ns&i|premium bond|account|deposit)/.test(label),
    gap: "Confirm the date-of-death balance with the institution.",
  },
];

function probateItems(m: Matter, add: (item: FormPlanItem) => void, gap: (text: string) => void): void {
  const grantDone = grantRecorded(m);
  const grantBasis = "administrationStage=" + m.administrationStage + "; grantDate=" + (m.grantDate || "not recorded");
  const unknown = m.probateRoute === "unknown";
  const testate = m.probateRoute === "testate";
  const intestate = m.probateRoute === "intestate";
  const nonStandardGrant =
    m.grantRoute === "letters of administration with will annexed" ||
    m.grantRoute === "renunciation or other (review)";

  // Application forms -------------------------------------------------------
  const appGapFor = (expected: string): string | undefined => {
    if (unknown) return "Application route is unknown: confirm whether a will exists before choosing " + expected + ".";
    if (nonStandardGrant) return "Grant route is '" + m.grantRoute + "': practitioner review needed before relying on " + expected + ".";
    if (!validDate(m.deathDate)) return "Date of death not recorded.";
    if (!confirmedKind(m, "Death certificate")) return "Death certificate not recorded and confirmed.";
    if (expected === "PA1P" && !confirmedKind(m, "Will")) return "Original will not recorded and confirmed.";
    if (expected === "PA1A" && !hasCheck(m, "entitlement")) return "Intestacy entitlement review not recorded as complete.";
    return undefined;
  };

  if (grantDone) {
    add({
      formId: "PA1P",
      title: "",
      reason: "Grant already recorded (" + grantBasis + "): the application form is no longer required on the recorded facts.",
      state: "not indicated",
      dependsOn: ["administrationStage", "grantDate"],
    });
    add({
      formId: "PA1A",
      title: "",
      reason: "Grant already recorded (" + grantBasis + "): the application form is no longer required on the recorded facts.",
      state: "not indicated",
      dependsOn: ["administrationStage", "grantDate"],
    });
  } else if (testate) {
    add({
      formId: "PA1P",
      title: "",
      reason: "probateRoute is 'testate' and grantRoute is '" + m.grantRoute + "': paper probate application where the deceased left a will.",
      state: "required",
      dependsOn: ["probateRoute", "grantRoute"],
      gap: appGapFor("PA1P"),
    });
    add({
      formId: "PA1A",
      title: "",
      reason: "probateRoute is 'testate': letters of administration do not apply on the recorded route.",
      state: "not indicated",
      dependsOn: ["probateRoute"],
    });
  } else if (intestate) {
    add({
      formId: "PA1A",
      title: "",
      reason: "probateRoute is 'intestate' and grantRoute is '" + m.grantRoute + "': paper letters of administration where there is no will.",
      state: "required",
      dependsOn: ["probateRoute", "grantRoute"],
      gap: appGapFor("PA1A"),
    });
    add({
      formId: "PA1P",
      title: "",
      reason: "probateRoute is 'intestate': the will-based probate application does not apply on the recorded route.",
      state: "not indicated",
      dependsOn: ["probateRoute"],
    });
  } else {
    // Unknown route: list both as consider and record the gap rather than guess.
    add({
      formId: "PA1P",
      title: "",
      reason: "probateRoute is 'unknown': PA1P applies if a will is established; the route must be confirmed first.",
      state: "consider",
      dependsOn: ["probateRoute"],
      gap: "Establish whether a will exists before choosing PA1P or PA1A.",
    });
    add({
      formId: "PA1A",
      title: "",
      reason: "probateRoute is 'unknown': PA1A applies if there is no will; the route must be confirmed first.",
      state: "consider",
      dependsOn: ["probateRoute"],
      gap: "Establish whether a will exists before choosing PA1P or PA1A.",
    });
    gap("Application route unknown (probateRoute='unknown'): confirm whether a will exists.");
  }

  // Online route is an alternative channel to the paper application.
  if (!grantDone) {
    add({
      formId: "PA1P-ONLINE",
      title: "",
      reason: "Online HMCTS channel is an alternative to the paper application for this " + m.probateRoute + " estate (see PA1P/PA1A).",
      state: "consider",
      dependsOn: ["probateRoute", "grantRoute"],
      gap: "Confirm with the practitioner whether the application is made online or on paper; do not submit both.",
    });
  }

  // Renunciation / representative forms only where the matter records the fact.
  if (m.grantRoute === "renunciation or other (review)") {
    add({
      formId: "PA15",
      title: "",
      reason: "grantRoute is 'renunciation or other (review)': a renunciation may be recorded by an executor or administrator.",
      state: "consider",
      dependsOn: ["grantRoute"],
      gap: "Confirm who is renouncing and whether PA15 (executor/administrator) or PA17 (practitioner executor) is the right form.",
    });
  }
  if (hasPeopleRole(m, "Executor") && !testate) {
    add({
      formId: "PA11",
      title: "",
      reason: "An executor is recorded (people role 'Executor') but the route is '" + m.probateRoute + "': PA11 may be needed to appoint a representative.",
      state: "consider",
      dependsOn: ["people.role", "probateRoute"],
      gap: "Confirm whether a representative is being appointed and under which route.",
    });
  }
  if (hasPeopleRole(m, "Administrator") && !intestate) {
    add({
      formId: "PA12",
      title: "",
      reason: "An administrator is recorded (people role 'Administrator') but the route is '" + m.probateRoute + "': PA12 may be needed to appoint a representative.",
      state: "consider",
      dependsOn: ["people.role", "probateRoute"],
      gap: "Confirm whether a representative is being appointed and under which route.",
    });
  }

  // Inheritance Tax reporting ----------------------------------------------
  const hasAssets = m.assets.length > 0;
  if (m.taxRoute === "full account (reviewed)") {
    add({
      formId: "IHT400",
      title: "",
      reason: "taxRoute is 'full account (reviewed)': a full Inheritance Tax account is required for the estate.",
      state: "required",
      dependsOn: ["taxRoute"],
      gap: !m.hmrcCode.trim() ? "HMRC reference or unique code not recorded (hmrcCode is blank)." : undefined,
    });
    add({
      formId: "IHT422",
      title: "",
      reason: "taxRoute is 'full account (reviewed)': apply for an Inheritance Tax reference at least 3 weeks before sending IHT400.",
      state: "required",
      dependsOn: ["taxRoute"],
      gap: !m.hmrcCode.trim() ? "HMRC reference or unique code not recorded (hmrcCode is blank)." : undefined,
    });
    add({
      formId: "IHT400-NOTES",
      title: "",
      reason: "taxRoute is 'full account (reviewed)': the IHT400 notes are the HMRC guide to completing IHT400 and its schedules.",
      state: "consider",
      dependsOn: ["taxRoute"],
    });
    add({
      formId: "IHT400-CALC",
      title: "",
      reason: "taxRoute is 'full account (reviewed)': the IHT400 calculation accompanies the account where the simple calculation is not suitable.",
      state: "consider",
      dependsOn: ["taxRoute"],
    });
    // Schedules only where the subject of the schedule is evidenced in the matter.
    const found = new Map<string, { formId: string; labels: string[]; gap: string }>();
    for (const a of m.assets) {
      if (a.liability) continue;
      const label = a.label.trim().toLowerCase();
      for (const cls of ASSET_CLASSES) {
        if (!cls.matches(label)) continue;
        const entry = found.get(cls.id) ?? { formId: cls.formId, labels: [], gap: cls.gap };
        entry.labels.push(a.label.trim());
        found.set(cls.id, entry);
      }
    }
    for (const entry of found.values()) {
      const unnamed = m.assets.some(
        (a) => !a.liability && (!a.label.trim() || a.pence === null) && !entry.labels.includes(a.label.trim()),
      );
      add({
        formId: entry.formId,
        title: "",
        reason: "taxRoute is 'full account (reviewed)' and the inventory records " + entry.labels.join(", ") + ".",
        state: "consider",
        dependsOn: ["taxRoute", "assets"],
        gap: unnamed ? entry.gap : undefined,
      });
    }
    if (m.gifts.length > 0) {
      add({
        formId: "IHT403",
        title: "",
        reason: "taxRoute is 'full account (reviewed)' and the matter records " + m.gifts.length + " lifetime gift(s).",
        state: "consider",
        dependsOn: ["taxRoute", "gifts"],
        gap: "Confirm the value of each gift and the 7-year period before death.",
      });
    }
    if (m.assets.some((a) => a.ownership === "joint tenants" || a.ownership === "tenants in common")) {
      add({
        formId: "IHT404",
        title: "",
        reason: "taxRoute is 'full account (reviewed)' and the inventory records jointly owned assets.",
        state: "consider",
        dependsOn: ["taxRoute", "assets.ownership"],
        gap: "Confirm the deceased's beneficial share and how the asset was held.",
      });
    }
    if (m.assets.some((a) => a.liability)) {
      add({
        formId: "IHT419",
        title: "",
        reason: "taxRoute is 'full account (reviewed)' and the inventory records liabilities.",
        state: "consider",
        dependsOn: ["taxRoute", "assets.liability"],
        gap: "Confirm each liability and that it is deductible.",
      });
    }
    if (hasAssets && !m.assets.some((a) => !a.liability)) {
      gap("No assets recorded: the IHT400 schedules cannot be selected from the inventory.");
    }
  } else if (m.taxRoute === "excepted (reviewed)") {
    const legacy = validDate(m.deathDate) && m.deathDate <= "2021-12-31";
    add({
      formId: "IHT205",
      title: "",
      reason:
        "taxRoute is 'excepted (reviewed)'" +
        (validDate(m.deathDate) ? " with deathDate " + m.deathDate : " (deathDate not recorded)") +
        ": IHT205 is the legacy excepted-estate return and applies only where the death occurred on or before 31 December 2021.",
      state: legacy ? "required" : "consider",
      dependsOn: ["taxRoute", "deathDate"],
      gap: legacy
        ? "Confirm the excepted-estate conditions for the date of death and use the version for the year of death."
        : "IHT205 is withdrawn for deaths after 31 December 2021: report excepted-estate information on the probate application instead, and confirm the deathDate.",
    });
    add({
      formId: "IHT400",
      title: "",
      reason: "taxRoute is 'excepted (reviewed)': a full account is not indicated unless the excepted-estate conditions fail on review.",
      state: "not indicated",
      dependsOn: ["taxRoute"],
    });
  } else {
    // taxRoute unreviewed: do not assert a tax form, list the gap.
    gap("Inheritance Tax reporting route unreviewed (taxRoute='unreviewed'): confirm whether a full account or excepted reporting applies.");
    add({
      formId: "IHT400",
      title: "",
      reason: "taxRoute is 'unreviewed': a full Inheritance Tax account may be needed once the reporting route is reviewed.",
      state: "consider",
      dependsOn: ["taxRoute"],
      gap: "Review the Inheritance Tax reporting route before relying on IHT400.",
    });
    add({
      formId: "IHT205",
      title: "",
      reason: "taxRoute is 'unreviewed': IHT205 applies only to excepted estates with a death on or before 31 December 2021; the route must be reviewed first.",
      state: "consider",
      dependsOn: ["taxRoute", "deathDate"],
      gap: "Review the Inheritance Tax reporting route before relying on IHT205.",
    });
  }

  // Late-stage guidance forms ----------------------------------------------
  if (grantDone) {
    add({
      formId: "ESTATE-ACCOUNTS",
      title: "",
      reason: "Grant is recorded (" + grantBasis + "): estate accounts are prepared in practice; there is no prescribed form.",
      state: "consider",
      dependsOn: ["administrationStage", "grantDate"],
    });
  }
}

// ---------------------------------------------------------------------------
// LPA
// ---------------------------------------------------------------------------

function lpaItems(m: Matter, add: (item: FormPlanItem) => void, gap: (text: string) => void): void {
  const type = m.lpaType === "LP1H" ? "LP1H" : "LP1F";
  const other = type === "LP1H" ? "LP1F" : "LP1H";
  const typeLabel = type === "LP1H" ? "health and welfare" : "property and financial affairs";

  add({
    formId: type,
    title: "",
    reason:
      "lpaType is '" + type + "': " + typeLabel + " lasting power of attorney; the same form is used to make and register the LPA.",
    state: m.registration === "registered" ? "not indicated" : "required",
    dependsOn: ["lpaType", "registration"],
    gap:
      m.registration === "registered"
        ? undefined
        : !m.formVersion.trim()
          ? "LPA form version not recorded (formVersion is blank)."
          : !confirmedKind(m, "LPA pack")
            ? "Original LPA pack not recorded and confirmed."
            : undefined,
  });
  add({
    formId: other,
    title: "",
    reason: "lpaType is '" + type + "': " + other + " is the other LPA type and does not apply on the recorded facts.",
    state: "not indicated",
    dependsOn: ["lpaType"],
  });
  add({
    formId: "LP12",
    title: "",
    reason: "lpaType is '" + type + "': LP12 is the OPG guide to making and registering the LPA (guidance, not a form).",
    state: "consider",
    dependsOn: ["lpaType"],
  });

  if (m.continuationSheets > 0) {
    add({
      formId: "LPC",
      title: "",
      reason: "continuationSheets is " + m.continuationSheets + ": continuation sheets (LPC) are needed where the form has insufficient space.",
      state: "required",
      dependsOn: ["continuationSheets"],
    });
  }

  const personToNotify = hasPeopleRole(m, "Person to notify");
  const needsNotification = m.notification === "unreviewed" || m.notification === "notified" || personToNotify;
  if (m.notification === "unreviewed") {
    gap("Notification status unreviewed (notification='unreviewed'): confirm section 6 and any LP3 notification before the registration signature.");
  }
  if (needsNotification) {
    const given = m.notification === "notified" && m.lp3Log.length > 0;
    add({
      formId: "LP3",
      title: "",
      reason:
        "notification is '" + m.notification + "'" +
        (personToNotify ? " and a person to notify is recorded" : "") +
        ": LP3 is sent to each person named in the LPA before the registration applicant signs.",
      state: given ? "not indicated" : "required",
      dependsOn: personToNotify ? ["notification", "people.role"] : ["notification"],
      gap: given
        ? undefined
        : "Record the LP3 notification date, recipient and evidence before the registration applicant signs.",
    });
  } else {
    add({
      formId: "LP3",
      title: "",
      reason: "notification is '" + m.notification + "': no person to notify is recorded, so LP3 is not indicated on the recorded facts.",
      state: "not indicated",
      dependsOn: ["notification"],
    });
  }

  if (m.registration === "registered") {
    if (!m.registrationRef.trim()) {
      gap("Registration reference missing (registrationRef is blank) although registration is 'registered'.");
    }
  }
}

// ---------------------------------------------------------------------------
// Wills
// ---------------------------------------------------------------------------

function willsItems(m: Matter, add: (item: FormPlanItem) => void, gap: (text: string) => void): void {
  // No prescribed form exists for a will. State that, never invent one.
  gap("No prescribed will form exists in England and Wales: the will is drafted in practice and must meet the Wills Act 1837 s 9 execution requirements.");
  const wi = m.willInstructions;
  const hasExecution = !!wi.executionDate || !!wi.witness1.trim() || !!wi.witness2.trim();
  const authorityNote = authorityById("wa1837-s9")
    ? " Authority wa1837-s9 (Wills Act 1837 s 9) is recorded in the authority register for the execution requirements."
    : "";
  add({
    formId: "WILL-S9-REF",
    title: "",
    reason:
      "Wills module: no prescribed form; the will must be in writing, signed by the testator in the presence of two witnesses present at the same time, each of whom attests and signs (Wills Act 1837 s 9)." +
      authorityNote,
    state: "consider",
    dependsOn: ["willInstructions"],
    gap: hasExecution
      ? undefined
      : "Execution not yet recorded (willInstructions.executionDate, witness1, witness2 are blank).",
  });
  if (hasExecution && !validDate(wi.executionDate)) {
    gap("Will execution date is not a valid ISO date.");
  }
}

// ---------------------------------------------------------------------------
// Trusts
// ---------------------------------------------------------------------------

function trustsItems(m: Matter, add: (item: FormPlanItem) => void, gap: (text: string) => void): void {
  if (m.trsStatus === "unreviewed") {
    gap("Trust registration status unreviewed (trsStatus='unreviewed'): confirm whether the trust must be registered on the TRS.");
  }
  if (m.trsStatus === "registered" && !m.trsRef.trim()) {
    gap("TRS reference missing (trsRef is blank) although trsStatus is 'registered'.");
  }
  if (m.trsStatus === "update required") {
    add({
      formId: "TRS",
      title: "",
      reason: "trsStatus is 'update required': the trust's details must be updated on the Trust Registration Service.",
      state: "required",
      dependsOn: ["trsStatus"],
      gap: m.trsRef.trim() ? undefined : "Record the TRS reference for the trust.",
    });
    if (!m.trsRef.trim()) gap("TRS reference missing (trsRef is blank) for a trust recorded as needing an update.");
  } else if (m.trsStatus === "registered" || m.trsStatus === "not registerable (reviewed)") {
    add({
      formId: "TRS",
      title: "",
      reason: "trsStatus is '" + m.trsStatus + "': " + (m.trsStatus === "registered"
        ? "the trust is registered; keep the TRS details up to date."
        : "the trust is recorded as not registerable; TRS registration is not indicated on the recorded facts."),
      state: m.trsStatus === "registered" ? "consider" : "not indicated",
      dependsOn: ["trsStatus"],
    });
  } else {
    add({
      formId: "TRS",
      title: "",
      reason: "trsStatus is 'unreviewed': TRS registration may be needed once registerability is reviewed.",
      state: "consider",
      dependsOn: ["trsStatus"],
      gap: "Review TRS registerability before relying on the TRS entry.",
    });
  }

  // IHT100 series only where a chargeable event (recorded lifetime gifts) is evident.
  if (m.gifts.length > 0) {
    add({
      formId: "IHT100",
      title: "",
      reason: "The matter records " + m.gifts.length + " gift(s): an IHT100 chargeable-event report may be required.",
      state: "consider",
      dependsOn: ["gifts"],
      gap: "Select the correct IHT100 event form (IHT100a–IHT100e) on review; the event form choice is review-only.",
    });
  }
}

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

function accountsItems(m: Matter, add: (item: FormPlanItem) => void, gap: (text: string) => void): void {
  gap("No prescribed form of estate accounts exists in England and Wales: accounts are prepared in practice and approved by the personal representatives.");
  add({
    formId: "ESTATE-ACCOUNTS",
    title: "",
    reason: "Accounts module: no prescribed form; the GOV.UK estate-accounts guidance is the reference point for preparing and approving the accounts.",
    state: "consider",
    dependsOn: ["ledger"],
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function buildFormPlan(m: Matter): FormPlan {
  const raw: FormPlanItem[] = [];
  const gaps: string[] = [];
  const add = (item: FormPlanItem): void => {
    // Only ever emit a form that resolves in the register.
    const form = formById(item.formId);
    if (!form) return;
    raw.push({
      formId: form.id,
      title: form.title,
      reason: item.reason,
      state: item.state,
      dependsOn: item.dependsOn,
      ...(item.gap ? { gap: item.gap } : {}),
    });
  };
  const gap = (text: string): void => {
    if (!gaps.includes(text)) gaps.push(text);
  };

  switch (m.module) {
    case "Probate":
      probateItems(m, add, gap);
      break;
    case "LPA":
      lpaItems(m, add, gap);
      break;
    case "Wills":
      willsItems(m, add, gap);
      break;
    case "Trusts":
      trustsItems(m, add, gap);
      break;
    case "Accounts":
      accountsItems(m, add, gap);
      break;
  }

  const items = raw.slice().sort(compareItems);
  return {
    matterId: m.id,
    module: m.module,
    items,
    gaps,
    note: REVIEW_NOTE,
  };
}

const STATE_LABEL: Record<FormPlanState, string> = {
  required: "Required",
  consider: "Consider",
  "not indicated": "Not indicated",
};

const markdownCell = (value: string): string =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, " ")
    .trim();

export function formPlanToText(plan: FormPlan): string {
  const lines: string[] = [];
  lines.push("FORM PLAN | " + plan.matterId + " | " + plan.module);
  lines.push(plan.note);
  lines.push("");
  lines.push("ITEMS (" + plan.items.length + ")");
  for (const item of plan.items) {
    lines.push("- [" + STATE_LABEL[item.state] + "] " + item.formId + " — " + item.title);
    lines.push("    reason: " + item.reason);
    if (item.dependsOn.length) lines.push("    depends on: " + item.dependsOn.join(", "));
    if (item.gap) lines.push("    gap: " + item.gap);
  }
  lines.push("");
  lines.push("GAPS (" + plan.gaps.length + ")");
  if (plan.gaps.length === 0) lines.push("- none recorded");
  else for (const g of plan.gaps) lines.push("- " + g);
  return lines.join("\n");
}

export function formPlanToMarkdown(plan: FormPlan): string {
  const lines: string[] = [];
  lines.push("# Form plan — " + markdownCell(plan.matterId) + " (" + markdownCell(plan.module) + ")");
  lines.push("");
  lines.push("> " + markdownCell(plan.note));
  lines.push("");
  lines.push("## Items");
  lines.push("");
  lines.push("| State | Form | Title | Reason | Depends on | Gap |");
  lines.push("| --- | --- | --- | --- | --- | --- |");
  for (const item of plan.items) {
    lines.push(
      "| " +
        STATE_LABEL[item.state] +
        " | " +
        markdownCell(item.formId) +
        " | " +
        markdownCell(item.title) +
        " | " +
        markdownCell(item.reason) +
        " | " +
        markdownCell(item.dependsOn.join(", ")) +
        " | " +
        markdownCell(item.gap ?? "") +
        " |",
    );
  }
  lines.push("");
  lines.push("## Gaps");
  lines.push("");
  if (plan.gaps.length === 0) lines.push("- none recorded");
  else for (const g of plan.gaps) lines.push("- " + markdownCell(g));
  return lines.join("\n");
}
