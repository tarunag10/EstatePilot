export type Module = "Probate" | "LPA" | "Wills" | "Accounts" | "Trusts";
export type Person = {
  id: string;
  name: string;
  role: string;
  relationship: string;
  address: string;
};
export type Evidence = {
  id: string;
  title: string;
  kind: string;
  date: string;
  excerpt: string;
  confirmed: boolean;
};
export type ValuationRecord = {
  id: string;
  date: string;
  pence: number | null;
  note: string;
};
export type Asset = {
  id: string;
  label: string;
  holder: string;
  ownership: "sole" | "joint tenants" | "tenants in common" | "unknown";
  sharePct: number | null;
  pence: number | null;
  date: string;
  evidence: string;
  liability: boolean;
  history: ValuationRecord[];
};
export type Signer = {
  id: string;
  name: string;
  role:
    | "donor"
    | "certificate provider"
    | "attorney"
    | "replacement attorney"
    | "section 5"
    | "continuation"
    | "applicant";
  date: string;
  witness: string;
  witnessAddress: string;
  evidence: string;
};
export type Ledger = {
  id: string;
  description: string;
  kind: "realisation" | "receipt" | "income" | "expense" | "tax" | "distribution";
  pence: number | null;
  date: string;
  evidence: string;
  account: string;
  beneficiary: string;
};
export type BalanceRecord = {
  id: string;
  date: string;
  balancePence: number | null;
  note: string;
};
export type TrusteeEvent = {
  id: string;
  name: string;
  event: "appointed" | "retired";
  date: string;
  note: string;
};
export type Lp3Entry = {
  id: string;
  recipient: string;
  date: string;
  method: string;
  note: string;
};
export type Distribution = {
  id: string;
  beneficiary: string;
  entitlement: string;
  status: "planned" | "paid" | "held";
  note: string;
};
export type Deadline = {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
  note: string;
};
export type Check = {
  id: string;
  label: string;
  done: boolean;
  evidence: string;
};
export type Gift = {
  id: string;
  beneficiary: string;
  kind: "specific" | "residue" | "trust";
  instruction: string;
  share: number | null;
  condition: string;
  substitute: string;
};
export type WillInstructions = {
  revocation: "unreviewed" | "revoke previous" | "retain / review";
  fallback: string;
  guardian: string;
  additional: string;
  willSearch: string;
  capacityNotes: string;
  executionDate: string;
  witness1: string;
  witness2: string;
};
export const blankWillInstructions = (): WillInstructions => ({
  revocation:"unreviewed",fallback:"",guardian:"",additional:"",
  willSearch:"",capacityNotes:"",executionDate:"",witness1:"",witness2:"",
});
export type HistoryChange = { field: string; before: string; after: string };
export type HistoryEntry = {
  id: string;
  revision: number;
  at: string;
  kind: "edit" | "approval" | "restore" | "reopen" | "created";
  summary: string;
  changes: HistoryChange[];
};
export type GrantRoute =
  | "not confirmed"
  | "probate of will"
  | "letters of administration"
  | "letters of administration with will annexed"
  | "renunciation or other (review)";
export type AppointmentMethod = "jointly" | "jointly and severally" | "not recorded";
export type TrsStatus = "unreviewed" | "not registerable (reviewed)" | "registered" | "update required";
export type Review = {
  id: string;
  reviewer: string;
  at: string;
  note: string;
  revision: number;
};
export type Matter = {
  id: string;
  title: string;
  module: Module;
  subtitle: string;
  description: string;
  people: Person[];
  evidence: Evidence[];
  deceased: string;
  deathDate: string;
  administrationStage:
    | "Intake"
    | "Evidence gathering"
    | "Grant preparation"
    | "Grant recorded"
    | "Asset realisation"
    | "Debts and tax"
    | "Distribution"
    | "Final accounts";
  probateRoute: "testate" | "intestate" | "unknown";
  grantRoute: GrantRoute;
  grantDate: string;
  taxRoute: "unreviewed" | "excepted (reviewed)" | "full account (reviewed)";
  hmrcCode: string;
  assets: Asset[];
  distributions: Distribution[];
  lpaType: "LP1F" | "LP1H";
  formVersion: string;
  appointmentMethod: AppointmentMethod;
  continuationSheets: number;
  signers: Signer[];
  pages: Check[];
  sameDayConfirmed: boolean;
  notification: "unreviewed" | "not required" | "notified";
  notificationDate: string;
  notificationEvidence: string;
  notificationOrderConfirmed: boolean;
  lp3Log: Lp3Entry[];
  registration: "not submitted" | "submitted" | "registered";
  registrationRef: string;
  checks: Check[];
  gifts: Gift[];
  willInstructions: WillInstructions;
  ledger: Ledger[];
  openingPence: number | null;
  statementPence: number | null;
  reservePence: number | null;
  balanceHistory: BalanceRecord[];
  trusteeEvents: TrusteeEvent[];
  trustTerms: string;
  beneficiaryClasses: string;
  trsStatus: TrsStatus;
  trsRef: string;
  reviewDate: string;
  deadlines: Deadline[];
  history: HistoryEntry[];
  notes: string;
  revision: number;
  reviews: Review[];
};
export type Finding = {
  id: string;
  level: "blocker" | "review";
  title: string;
  detail: string;
  refs: string[];
  source: string;
};
export const sources: Record<string, { name: string; url: string }> = {
  probate: {
    name: "HMCTS · Applying for probate",
    url: "https://www.gov.uk/government/publications/myhmcts-how-to-apply-for-probate-online/apply-for-probate-with-myhmcts",
  },
  valuation: {
    name: "HMRC · Identify assets and debts",
    url: "https://www.gov.uk/valuing-estate-of-someone-who-died/identify-assets-debts",
  },
  tax: {
    name: "HMRC · Inheritance Tax reporting",
    url: "https://www.gov.uk/valuing-estate-of-someone-who-died/inheritance-tax-to-pay",
  },
  intestacy: {
    name: "Administration of Estates Act 1925 · s46",
    url: "https://www.legislation.gov.uk/ukpga/Geo5/15-16/23/section/46",
  },
  lpa: {
    name: "OPG · LP12 (sections 5, 9–11, 15)",
    url: "https://www.gov.uk/government/publications/lasting-power-of-attorney-forms/lp12-make-and-register-your-lasting-power-of-attorney-a-guide-web-version",
  },
  capacity: {
    name: "Mental Capacity Act 2005 · s9",
    url: "https://www.legislation.gov.uk/ukpga/2005/9/section/9",
  },
  will: {
    name: "Wills Act 1837 · s9",
    url: "https://www.legislation.gov.uk/ukpga/Will4and1Vict/7/26/section/9",
  },
  accounts: {
    name: "GOV.UK · Distribution and estate accounts",
    url: "https://www.gov.uk/probate-estate/distribute-the-estate",
  },
  trust: {
    name: "HMRC · Register a trust",
    url: "https://www.gov.uk/guidance/register-a-trust",
  },
  internal: { name: "EstatePilot · prototype quality gate", url: "" },
};
export function money(p: number | null): string {
  if (p === null || !Number.isSafeInteger(p)) return "Unknown";
  const abs = BigInt(Math.abs(p)), hundred = BigInt(100);
  const pounds = new Intl.NumberFormat("en-GB", {style:"currency", currency:"GBP", minimumFractionDigits:0, maximumFractionDigits:0}).format(abs / hundred);
  return (p < 0 ? "-" : "") + pounds + "." + String(abs % hundred).padStart(2, "0");
}
export function parsePence(s: string): number | null {
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(s.trim())) return null;
  const [a, b = ""] = s.trim().split(".");
  const p = Number(a) * 100 + Number(b.padEnd(2, "0"));
  return Number.isSafeInteger(p) ? p : null;
}
export function validDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === s;
}
const norm = (x: string) => x.trim().toLowerCase().replace(/\s+/g, " ");
export const validAmount = (p: number | null): p is number =>
  p !== null && Number.isSafeInteger(p) && p >= 0 && p <= 999999999999;
// Retain precision in the accumulator and refuse figures outside safe integer range.
function safeSum(values: number[]): number | null {
  const n = values.reduce((sum, value) => sum + BigInt(value), BigInt(0));
  return n <= BigInt(Number.MAX_SAFE_INTEGER) && n >= BigInt(Number.MIN_SAFE_INTEGER) ? Number(n) : null;
}
// Add optional amounts without losing precision. Any unknown value makes the
// subtotal unknown, so an incomplete list is never shown as a wrong total.
export function sumPence(...values: (number | null | undefined)[]): number | null {
  if (values.some((value) => !validAmount(value ?? null))) return null;
  return safeSum(values as number[]);
}
export function confirmedEvidence(e: Evidence): boolean {
  return !!(e.confirmed && e.title.trim() && e.excerpt.trim() && validDate(e.date));
}
export function totals(m: Matter) {
  const known = m.assets.filter((a) => validAmount(a.pence));
  const assetPence = safeSum(known.filter(a => !a.liability).map(a => a.pence!));
  const debtPence = safeSum(known.filter(a => a.liability).map(a => a.pence!));
  return {
    assetPence,
    debtPence,
    netPence: assetPence === null || debtPence === null ? null : safeSum([assetPence, -debtPence]),
    unknown: m.assets.length - known.length,
  };
}
export function reconcile(m: Matter) {
  const unknownTransactions = m.ledger.filter(l => !validAmount(l.pence)).length;
  const sum = (k: Ledger["kind"]) => {
    const rows = m.ledger.filter(l => l.kind === k);
    return rows.some(l => !validAmount(l.pence)) ? null : safeSum(rows.map(l => l.pence!));
  };
  const realisations = sum("realisation"), receipts = sum("receipt"), income = sum("income"), expenses = sum("expense"), tax = sum("tax"), distributions = sum("distribution");
  const balance = validAmount(m.openingPence) && realisations !== null && receipts !== null && income !== null && expenses !== null && tax !== null && distributions !== null
    ? safeSum([m.openingPence, realisations, receipts, income, -expenses, -tax, -distributions]) : null;
  const difference = balance !== null && validAmount(m.statementPence) ? safeSum([balance, -m.statementPence]) : null;
  return {realisations, receipts, income, expenses, tax, distributions, balance, difference, unknownTransactions};
}
export function findings(m: Matter): Finding[] {
  const f: Finding[] = [];
  const add = (
    id: string,
    title: string,
    detail: string,
    source = "internal",
    refs: string[] = [],
    level: Finding["level"] = "blocker",
  ) =>
    f.push({
      id,
      title,
      detail,
      source,
      refs: [
        ...new Set(refs.filter((r) => m.evidence.some((e) => e.id === r))),
      ],
      level,
    });
  const confirmed = (id: string) =>
    m.evidence.some(
      (e) => e.id === id && confirmedEvidence(e),
    );
  const doc = (kind: string) =>
    m.evidence.some((e) => e.kind === kind && confirmed(e.id));
  const duplicate = (items: string[]) =>
    items.some((v, i) => v !== "" && items.indexOf(v) !== i);
  if (
    duplicate(m.people.map((p) => p.id)) ||
    duplicate(m.people.map((p) => norm(p.name) + "|" + norm(p.role)))
  )
    add(
      "people-dup",
      "Possible duplicate person",
      "Review identical person and role records.",
    );
  if (
    duplicate(m.evidence.map((e) => e.id)) ||
    duplicate(m.evidence.map((e) => norm(e.title)))
  )
    add(
      "evidence-dup",
      "Duplicate evidence title",
      "Identify the authoritative record.",
    );
  for (const e of m.evidence)
    if (e.confirmed && !confirmedEvidence(e))
      add(
        "e-" + e.id,
        "Incomplete confirmed evidence",
        (e.title || "Untitled evidence") + " requires a title and dated excerpt.",
        "internal",
        [e.id],
      );
  for (const p of m.people)
    if (!p.name.trim() || !p.role.trim())
      add(
        "p-" + p.id,
        "Incomplete person record",
        "Name and role are required.",
      );
  if (!m.title.trim()) add("matter-title", "Matter name missing", "Record a fictional matter name.");
  if (m.module === "Probate" || m.module === "Trusts") {
    if (totals(m).netPence === null) add("financial-overflow", "Recorded totals exceed supported range", "Review the inventory; totals cannot safely be calculated.", "valuation");
  }
  if (m.module === "Probate") {
    if (!m.deceased.trim() || !validDate(m.deathDate))
      add(
        "death",
        "Missing deceased details",
        "Record the full name and valid date of death.",
        "probate",
      );
    if (m.evidence.some(e => e.kind === "Will" && confirmedEvidence(e) && validDate(m.deathDate) && e.date > m.deathDate))
      add("will-date", "Will record dated after death", "Check the document date against the recorded date of death; do not assume the will date is correct.", "probate", m.evidence.filter(e=>e.kind==="Will").map(e=>e.id));
    if (!doc("Death certificate"))
      add(
        "death-cert",
        "Death certificate not confirmed",
        "Record and review the certificate.",
        "probate",
      );
    if (m.probateRoute === "unknown")
      add(
        "route",
        "Unconfirmed application route",
        "Establish whether a will exists.",
        "probate",
      );
    if (m.probateRoute === "testate" && !doc("Will"))
      add(
        "will-doc",
        "Will not confirmed",
        "Locate and review the original will and any codicils.",
        "probate",
      );
    if (
      m.probateRoute === "intestate" &&
      !m.checks.some(
        (x) => x.id === "entitlement" && x.done && confirmed(x.evidence),
      )
    )
      add(
        "intestacy",
        "Intestacy entitlement review outstanding",
        "Practitioner must confirm applicants and beneficiaries; no automated entitlement calculation.",
        "intestacy",
      );
    if (
      !m.people.some((p) => p.name.trim() && (m.probateRoute === "testate" ? p.role === "Executor" : m.probateRoute === "intestate" ? p.role === "Administrator" : ["Executor","Administrator"].includes(p.role)))
    )
      add(
        "applicant",
        "No proposed personal representative",
        "Identify the proposed applicant for the recorded route. Grants with will annexed and other exceptions need separate practitioner review.",
        "probate",
      );
    if (!m.assets.length)
      add(
        "assets",
        "Inventory not started",
        "Record assets and debts, including nil or unknown values.",
        "valuation",
      );
    if (
      duplicate(m.assets.map((a) => a.id)) ||
      duplicate(m.assets.map((a) => norm(a.label) + "|" + norm(a.holder)))
    )
      add(
        "asset-dup",
        "Possible duplicated inventory entry",
        "Confirm holder and asset identity.",
        "valuation",
      );
    for (const a of m.assets) {
      if (!a.label.trim() || !a.holder.trim() || !validAmount(a.pence))
        add(
          "value-" + a.id,
          "Missing or invalid valuation",
          a.label + ": obtain a confirmed value; unknown is not zero.",
          "valuation",
          [a.evidence],
        );
      if (!confirmed(a.evidence) || !m.evidence.some(e=>e.id===a.evidence && ["Valuation","Statement"].includes(e.kind)))
        add(
          "ev-" + a.id,
          "Valuation evidence missing",
          a.label + ": link a confirmed valuation or statement.",
          "valuation",
          [a.evidence],
        );
      if (a.date !== m.deathDate || !validDate(a.date))
        add(
          "date-" + a.id,
          "Valuation date mismatch",
          a.label + ": confirm value at the date of death.",
          "valuation",
          [a.evidence],
        );
      if (a.ownership === "unknown")
        add(
          "ownership-" + a.id,
          "Ownership unresolved",
          a.label + ": confirm ownership and relevant interest.",
          "valuation",
          [a.evidence],
        );
      if (
        a.ownership === "joint tenants" ||
        a.ownership === "tenants in common"
      )
        add(
          "joint-" + a.id,
          "Joint ownership review",
          a.label +
            ": gross recorded figure is not a probate or IHT determination.",
          "valuation",
          [a.evidence],
          "review",
        );
      if (a.ownership === "tenants in common" && (a.sharePct === null || !Number.isFinite(a.sharePct) || a.sharePct <= 0 || a.sharePct > 100))
        add("share-" + a.id, "Tenancy in common share missing", a.label + ": record the deceased’s percentage share for practitioner review.", "valuation", [a.evidence]);
      for (const h of a.history)
        if (!validDate(h.date) || !validAmount(h.pence))
          add("valhist-" + h.id, "Incomplete valuation history record", a.label + ": an earlier valuation needs a valid date and recorded amount.", "valuation", [a.evidence], "review");
    }
    if (m.taxRoute === "unreviewed")
      add(
        "tax",
        "Inheritance Tax reporting route unreviewed",
        "Practitioner must decide reporting route after checking gifts, reliefs and other factors.",
        "tax",
      );
    if (m.taxRoute === "full account (reviewed)" && !m.hmrcCode.trim())
      add(
        "hmrc",
        "HMRC reference pending",
        "Confirm the required HMRC code before application where applicable.",
        "probate",
      );
    if (m.grantRoute === "not confirmed")
      add("grant-route", "Grant route not confirmed", "Record the grant type after reviewing the will, intestacy and any renunciation.", "probate");
    else if (["letters of administration with will annexed", "renunciation or other (review)"].includes(m.grantRoute))
      add("grant-variant", "Grant variant needs practitioner review", "Grants with will annexed and renunciation need separate review outside the standard prototype route.", "probate", [], "review");
    if (["Grant recorded", "Asset realisation", "Debts and tax", "Distribution", "Final accounts"].includes(m.administrationStage) && !validDate(m.grantDate))
      add("grant-date", "Grant date not recorded", "Record the fictional grant date for stages after grant preparation.", "probate", [], "review");
    for (const d of m.distributions)
      if (!d.beneficiary.trim() || !d.entitlement.trim())
        add("dist-" + d.id, "Incomplete distribution plan entry", "Record the beneficiary and the intended entitlement or note for review.", "probate", [], "review");
  }
  if (m.module === "LPA") {
    if (!doc("LPA pack"))
      add(
        "pack",
        "Original LPA pack not reviewed",
        "Confirm document and relevant form version.",
        "lpa",
      );
    if (!m.formVersion.trim())
      add("form-version", "LPA form version not recorded", "Confirm the applicable form and version.", "lpa");
    if (m.appointmentMethod === "not recorded")
      add("appointment-method", "Attorney appointment method not recorded", "Confirm whether attorneys act jointly or jointly and severally.", "lpa");
    if (m.continuationSheets > 0 && !m.signers.some(s => s.role === "continuation"))
      add("continuation-sheets", "Continuation sheet signature missing", "A continuation sheet is recorded but no continuation signature entry is present.", "lpa");
    if (m.people.filter(p=>p.role==="Donor").length!==1)
      add("donor", "Single donor record required", "Check that the supported LPA file has exactly one donor.", "lpa");
    if (!m.people.some((p) => p.role === "Attorney"))
      add(
        "attorneys",
        "No attorney recorded",
        "At least one attorney record is required.",
        "lpa",
      );
    if (m.people.filter(p=>p.role==="Certificate provider").length!==1)
      add("cp", "Single certificate provider required", "Record exactly one certificate provider for this LPA.", "lpa");
    const donorNames = m.people.filter(p=>p.role==="Donor").map(p=>norm(p.name)).filter(Boolean);
    const attorneyNames = m.people.filter(p=>["Attorney","Replacement attorney"].includes(p.role)).map(p=>norm(p.name)).filter(Boolean);
    for (const p of m.people.filter(p=>p.role==="Certificate provider"))
      if (donorNames.includes(norm(p.name)) || attorneyNames.includes(norm(p.name)))
        add("cp-conflict-"+p.id, "Certificate provider role conflict", "The recorded name matches the donor or an attorney. Resolve identity and eligibility before approval.", "lpa");
    if (attorneyNames.some(name=>donorNames.includes(name)))
      add("donor-attorney-conflict", "Donor and attorney name conflict", "Resolve possible role or identity conflict before review.", "lpa");
    for (const p of m.people)
      if (!p.address.trim())
        add(
          "address-" + p.id,
          "Missing address",
          p.name + " has no recorded address.",
          "lpa",
        );
    const by = (r: Signer["role"]) => m.signers.filter((s) => s.role === r);
    const one = (r: Signer["role"]) => by(r)[0];
    const donor = one("donor"),
      cp = one("certificate provider");
    const apps = by("applicant");
    const app = apps[0];
    if (
      duplicate(m.signers.map((s) => s.id)) ||
      duplicate(
        m.signers.map((s) => norm(s.name) + "|" + s.role + "|" + s.date),
      )
    )
      add(
        "signature-duplicate",
        "Possible duplicate signature",
        "Verify the signature register.",
        "lpa",
      );
    for (const s of m.signers.filter(s => ["donor", "certificate provider", "attorney", "replacement attorney"].includes(s.role)))
      if (
        !m.people.some(
          (p) => norm(p.name) === norm(s.name) && norm(p.role) === s.role,
        )
      )
        add(
          "party-" + s.id,
          "Signature and person record conflict",
          s.name + " does not match the recorded " + s.role + ".",
          "lpa",
          [s.evidence],
        );
    for (const a of apps)
      if (
        !m.people.some(
          (p) =>
            norm(p.name) === norm(a.name) &&
            ["Donor", "Attorney"].includes(p.role),
        )
      )
        add(
          apps.length === 1 ? "applicant-mismatch" : "applicant-mismatch-" + a.id,
          "Registration applicant mismatch",
          "Applicant not recorded as donor or attorney.",
          "lpa",
          [a.evidence],
        );
    for (const role of ["donor", "certificate provider"] as const)
      if (by(role).length !== 1)
        add(
          "role-" + role,
          "Missing or multiple " + role + " signatures",
          "Review the supported signing scenario.",
          "lpa",
        );
    if (!apps.length)
      add("role-applicant", "Missing registration applicant signature", "At least one registration applicant signature is required.", "lpa");
    for (const p of m.people.filter((p) =>
      ["Attorney", "Replacement attorney"].includes(p.role),
    ))
      if (
        !m.signers.some(
          (s) =>
            norm(s.name) === norm(p.name) && s.role === p.role.toLowerCase(),
        )
      )
        add(
          "sign-" + p.id,
          "Attorney signature missing",
          p.name + " has no section 11 signature.",
          "lpa",
        );
    for (const s of m.signers) {
      if (!s.name.trim() || !validDate(s.date) || !confirmed(s.evidence) || !m.evidence.some(e=>e.id===s.evidence && e.kind==="LPA pack"))
        add(
          "sig-" + s.id,
          "Incomplete signature record",
          s.role + ": name, date and confirmed LPA-pack evidence are needed.",
          "lpa",
          [s.evidence],
        );
      if (
        ["donor", "section 5", "attorney", "replacement attorney"].includes(
          s.role,
        ) &&
        (!s.witness.trim() || !s.witnessAddress.trim())
      )
        add(
          "witness-" + s.id,
          "Missing witness details",
          s.role + " signature requires witness information.",
          "lpa",
          [s.evidence],
        );
      if (
        ["donor","section 5"].includes(s.role) &&
        !!s.witness.trim() && attorneyNames.includes(norm(s.witness))
      )
        add(
          "donor-witness-" + s.id,
          "Donor witness conflict",
          "An attorney or replacement attorney is recorded as witness for the donor or section 5.",
          "lpa",
          [s.evidence],
        );
      if (["attorney","replacement attorney"].includes(s.role) && s.witness.trim() && donorNames.includes(norm(s.witness)))
        add("attorney-witness-"+s.id, "Attorney witness conflict", "The donor is recorded as an attorney witness. Check the recorded name and correct the signing record.", "lpa", [s.evidence]);
      if (s.role==="section 5" && !donorNames.includes(norm(s.name)))
        add("section5-party-"+s.id, "Section 5 signatory needs review", "The recorded name is not the donor. Signing by direction is outside this prototype.", "lpa", [s.evidence]);
      if (s.witness.trim() && norm(s.witness) === norm(s.name))
        add(
          "self-" + s.id,
          "Self-witnessing recorded",
          "Check actual signatory and witness.",
          "lpa",
          [s.evidence],
        );
    }
    const before = (
      a: Signer | undefined,
      b: Signer | undefined,
      label: string,
    ) => {
      if (!a || !b || !validDate(a.date) || !validDate(b.date)) return;
      if (a.date > b.date)
        add(
          "order-" + a.id + "-" + b.id,
          "Signing order conflict",
          label + ": " + a.date + " is after " + b.date + ".",
          "lpa",
          [a.evidence, b.evidence],
        );
      else if (a.date === b.date && !m.sameDayConfirmed)
        add(
          "same-" + a.id + "-" + b.id,
          "Same-day signing order unconfirmed",
          label + ": dates alone do not prove sequence.",
          "lpa",
          [a.evidence, b.evidence],
        );
    };
    if (m.lpaType === "LP1H" && by("section 5").length!==1)
      add(
        "s5",
        "Health and welfare section 5 missing or duplicated",
        "Review life-sustaining treatment decision and witnessed signature.",
        "lpa",
      );
    if (m.lpaType === "LP1F" && by("section 5").length) add("section5-type", "Section 5 signature in LP1F file", "Check form type and signature record; life-sustaining treatment section 5 applies to LP1H.", "lpa");
    for (const s of [...by("section 5"), ...by("continuation")])
      before(s, donor, "Preliminary sections before donor section 9");
    before(donor, cp, "Donor section 9 before certificate provider section 10");
    for (const s of [...by("attorney"), ...by("replacement attorney")]) {
      before(cp, s, "Certificate provider before attorney");
      for (const a of apps) before(s, a, "Attorney before registration applicant");
    }
    if (["p1", "p5", "p9", "p12"].some(id => !m.pages.some(p => p.id === id)))
      add("page-register", "Section checklist incomplete", "Restore all four prototype section groups before review.", "lpa");
    if (duplicate(m.pages.map(p => p.id)))
      add("page-duplicate", "Duplicate section checklist record", "Review the section register.", "lpa");
    for (const p of m.pages)
      if (!p.done || !confirmed(p.evidence))
        add("page-" + p.id, "Page or field not confirmed", p.label, "lpa", [
          p.evidence,
        ]);
    if (m.notification === "not required" && m.people.some(p=>p.role==="Person to notify"))
      add("notification-conflict", "Notification status conflicts with person record", "A person to notify is recorded; review section 6 and the LP3 requirement.", "lpa");
    if (m.notification === "unreviewed")
      add(
        "notify",
        "Notification status unreviewed",
        "Confirm section 6 and LP3 notification before registration signature.",
        "lpa",
      );
    if (m.notification === "notified") {
      if (!validDate(m.notificationDate) || !confirmed(m.notificationEvidence))
        add(
          "notification-evidence",
          "Notification record incomplete",
          "Record notification date and reviewed evidence.",
          "lpa",
          [m.notificationEvidence],
        );
      else if (app && validDate(app.date) && m.notificationDate > app.date)
        add(
          "notification-order",
          "LP3 notification after applicant signature",
          "Review registration signature and notification sequence.",
          "lpa",
          [m.notificationEvidence, app.evidence],
        );
      else if (app && validDate(app.date) && m.notificationDate === app.date && !m.notificationOrderConfirmed)
        add("notification-same-day", "Same-day notification order unconfirmed", "Confirm LP3 notification took place before the registration signature; dates alone do not show sequence.", "lpa", [m.notificationEvidence, app.evidence]);
    }
    if (m.registration !== "not submitted" && !m.registrationRef.trim())
      add(
        "reg",
        "Registration reference missing",
        "Record submission or registration evidence reference.",
        "lpa",
      );
    for (const entry of m.lp3Log)
      if (!entry.recipient.trim() || !validDate(entry.date))
        add("lp3-log-" + entry.id, "Incomplete LP3 notification log entry", "Record the recipient and a valid notification date.", "lpa", [m.notificationEvidence], "review");
  }
  if (m.module === "Wills") {
    if (m.people.filter(p=>p.role==="Testator").length!==1)
      add(
        "testator",
        "Single testator record required",
        "Capture testator and instructions.",
        "will",
      );
    if (!m.people.some((p) => p.role === "Executor"))
      add(
        "executor",
        "Executor missing",
        "Record proposed appointment.",
        "will",
      );
    const testator = m.people.find(p=>p.role==="Testator");
    if (testator && !testator.address.trim()) add("address-"+testator.id,"Testator address missing","Record the testator’s address.","will");
    if (m.willInstructions.revocation !== "revoke previous") add("will-revocation","Revocation instructions need review","Confirm whether earlier wills should be revoked; retaining an earlier will requires bespoke drafting.","will");
    if (!m.willInstructions.fallback.trim()) add("will-fallback","Substitute gift instructions missing","Record instructions for gifts that fail or beneficiaries who die first.","will");
    if (m.people.some(p=>p.role==="Guardian") && !m.willInstructions.guardian.trim()) add("will-guardian","Guardianship instructions missing","Record which children and appointment circumstances the solicitor should review.","will");
    const recipients = m.people.filter(p=>p.role==="Beneficiary").map(p=>norm(p.name)).filter(Boolean);
    for (const w of m.people.filter(p=>p.role==="Witness")) if(recipients.includes(norm(w.name)) || norm(w.name) === norm(testator?.name ?? "")) add("will-witness-"+w.id,"Witness conflict","A proposed witness is also the testator or a beneficiary. Review witness eligibility, including spouses and civil partners.","will");
    const residue = m.gifts.filter((g) => g.kind === "residue");
    if (
      !residue.length ||
      residue.some(
        (g) =>
          g.share === null ||
          !Number.isFinite(g.share) ||
          g.share <= 0 ||
          g.share > 100,
      ) ||
      Math.abs(residue.reduce((n, g) => n + (g.share ?? 0), 0) - 100) > 0.00001
    )
      add(
        "residue",
        "Residuary shares do not total 100%",
        "Review drafting instructions, not legal entitlement.",
        "will",
      );
    if (duplicate(m.gifts.map(g=>g.id))) add("gift-duplicate", "Duplicate gift record ID", "Review gift identifiers.", "will");
    for (const g of m.gifts)
      if (
        !g.instruction.trim() ||
        !m.people.some((p) => p.id === g.beneficiary && p.role==="Beneficiary" && p.name.trim())
      )
        add(
          "gift-" + g.id,
          "Incomplete gift instruction",
          "Link a beneficiary and instruction.",
          "will",
        );
    const wi = m.willInstructions;
    if (wi.executionDate || wi.witness1.trim() || wi.witness2.trim()) {
      if (!validDate(wi.executionDate) || !wi.witness1.trim() || !wi.witness2.trim())
        add("will-execution", "Will execution record incomplete", "Record the execution date and both witness names, or clear the record.", "will");
      else if ([...recipients, norm(testator?.name ?? "")].filter(Boolean).includes(norm(wi.witness1)) || [...recipients, norm(testator?.name ?? "")].filter(Boolean).includes(norm(wi.witness2)) || norm(wi.witness1) === norm(wi.witness2))
        add("will-execution-witness", "Will execution witness conflict", "A recorded execution witness matches the testator, a beneficiary or the other witness.", "will");
    }
  }
  if (m.module === "Accounts") {
    if (!validAmount(m.openingPence) || !validAmount(m.statementPence))
      add(
        "balances",
        "Invalid balance",
        "Record non-negative integer pence.",
        "accounts",
      );
    if (
      duplicate(m.ledger.map((x) => x.id)) ||
      duplicate(
        m.ledger.map((x) => norm(x.description) + "|" + x.date + "|" + x.pence),
      )
    )
      add(
        "ledger-dup",
        "Possible duplicate ledger entry",
        "Check source and transaction identity.",
        "accounts",
      );
    for (const l of m.ledger)
      if (
        !validAmount(l.pence) ||
        !validDate(l.date) ||
        !confirmed(l.evidence) ||
        !l.description.trim()
      )
        add(
          "ledger-" + l.id,
          "Incomplete transaction",
          l.description + ": amount, date and confirmed evidence required.",
          "accounts",
          [l.evidence],
        );
    if (m.reservePence !== null && !validAmount(m.reservePence))
      add("reserve", "Invalid reserve amount", "Record the reserve as non-negative integer pence or leave it blank.", "accounts");
    for (const b of m.balanceHistory)
      if (!validDate(b.date) || !validAmount(b.balancePence))
        add("balhist-" + b.id, "Incomplete balance history record", "Record a valid date and balance for each history entry.", "accounts", [], "review");
    const r = reconcile(m);
    if (r.balance === null || r.difference === null)
      add("reconcile-incomplete", "Reconciliation not yet calculable", "Record all valid cash amounts and both balances; no unknown value is treated as zero.", "accounts");
    else if (r.difference !== 0)
      add(
        "reconcile",
        "Reconciliation discrepancy",
        "Book balance differs from statement by " + money(r.difference) + ".",
        "accounts",
      );
    if (validAmount(m.reservePence) && r.balance !== null && m.reservePence > r.balance)
      add("reserve-exceeds", "Recorded reserve exceeds book balance", "Review the reserve and available cash before distribution.", "accounts", [], "review");
  }
  if (m.module === "Trusts") {
    if (!m.people.some((p) => p.role === "Trustee"))
      add(
        "trustee",
        "No trustee recorded",
        "Identify trustees and lead contact.",
        "trust",
      );
    if (m.trsStatus === "unreviewed")
      add("trs-status", "Trust registration status unreviewed", "Review TRS applicability and record the outcome.", "trust");
    if (m.trsStatus === "registered" && !m.trsRef.trim())
      add("trs-ref", "TRS reference missing", "Record the fictional registration reference.", "trust");
    if (m.trsStatus === "update required")
      add("trs-update", "Trust registration update required", "Complete the recorded TRS update before review.", "trust");
    for (const e of m.trusteeEvents)
      if (!e.name.trim() || !validDate(e.date))
        add("trustee-event-" + e.id, "Incomplete trustee event", "Record the trustee name and a valid event date.", "trust", [], "review");
    for (const a of m.assets)
      if (
        !a.label.trim() ||
        !validAmount(a.pence) ||
        !confirmed(a.evidence) ||
        !validDate(a.date) ||
        a.ownership === "unknown"
      )
        add(
          "trust-asset-" + a.id,
          "Trust asset evidence or valuation incomplete",
          a.label + ": confirm asset records.",
          "trust",
          [a.evidence],
        );
  }
  for (const d of m.deadlines)
    if (!d.title.trim() || !validDate(d.dueDate))
      add("deadline-" + d.id, "Incomplete key date", "A key date needs a title and a valid due date.", "internal", [], "review");
  const requiredCheckIds: Record<Module,string[]> = {
    Probate:["originals","entitlement","tax-context","admin-plan"],
    LPA:["capacity","eligibility","same-original"],
    Wills:["capacity","witness","contingency"],
    Accounts:["liab"], Trusts:["trs","deed","accounts"]
  };
  if (requiredCheckIds[m.module].some(id=>!m.checks.some(c=>c.id===id)) || duplicate(m.checks.map(c=>c.id)))
    add("check-register","Workflow checkpoint register incomplete or duplicated","Restore each required prototype checkpoint exactly once.");
  for (const c of m.checks)
    if (!c.done || !confirmed(c.evidence))
      add(
        "check-" + c.id,
        "Practitioner checkpoint outstanding",
        c.label,
        m.module === "LPA"
          ? "capacity"
          : m.module === "Probate"
            ? "probate"
            : m.module === "Wills"
              ? "will"
              : m.module === "Trusts"
                ? "trust"
                : "accounts",
        [c.evidence],
      );
  return f;
}
export function approved(m: Matter) {
  return (
    m.reviews.some((r) => r.revision === m.revision && r.reviewer.trim() && r.note.trim() && Number.isFinite(Date.parse(r.at))) &&
    !findings(m).some((f) => f.level === "blocker")
  );
}
const CHANGE_LABELS: Record<string, string> = {
  title: "Matter name", subtitle: "Subtitle", description: "Description", notes: "Matter notes",
  deceased: "Deceased", deathDate: "Date of death", administrationStage: "Administration stage",
  probateRoute: "Application route", grantRoute: "Grant route", grantDate: "Grant date",
  taxRoute: "IHT reporting route", hmrcCode: "HMRC reference",
  lpaType: "LPA form", formVersion: "Form version", appointmentMethod: "Attorney appointment method",
  continuationSheets: "Continuation sheets", sameDayConfirmed: "Same-day signing confirmation",
  notification: "Notification status", notificationDate: "LP3 notification date",
  notificationEvidence: "Notification evidence", notificationOrderConfirmed: "Notification order confirmation",
  registration: "Registration status", registrationRef: "Registration reference",
  openingPence: "Opening cash", statementPence: "Statement closing cash", reservePence: "Reserve held",
  trsStatus: "TRS status", trsRef: "TRS reference", reviewDate: "Next trust review",
  trustTerms: "Trust terms", beneficiaryClasses: "Beneficiary classes",
};
const CHANGE_ARRAYS: Record<string, string> = {
  people: "People", evidence: "Evidence", assets: "Assets & liabilities", signers: "Signatures",
  pages: "Page checks", checks: "Review checkpoints", gifts: "Gifts", ledger: "Ledger",
  reviews: "Review history", distributions: "Distribution plan", deadlines: "Key dates",
  balanceHistory: "Balance history", trusteeEvents: "Trustee events", lp3Log: "LP3 notification log",
};
const CHANGE_WILL_KEYS = ["revocation", "fallback", "guardian", "additional", "willSearch", "capacityNotes", "executionDate", "witness1", "witness2"] as const;
function changeValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "Not recorded";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (field.endsWith("Pence")) return money(typeof value === "number" ? value : null);
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value.length > 90 ? value.slice(0, 87) + "…" : value;
  return "Changed";
}
function arrayRecordLabel(item: unknown): string {
  if (!item || typeof item !== "object") return "record";
  const record = item as Record<string, unknown>;
  for (const key of ["label", "title", "name", "description", "beneficiary", "recipient", "reviewer"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return typeof record.id === "string" ? record.id : "record";
}
function describeArray(before: unknown, after: unknown): string {
  const oldList = Array.isArray(before) ? before : [];
  const newList = Array.isArray(after) ? after : [];
  const toMap = (list: unknown[]) => new Map(list.map((item, index) => {
    const id = item && typeof item === "object" && typeof (item as Record<string, unknown>).id === "string"
      ? ((item as Record<string, unknown>).id as string) : "index-" + index;
    return [id, item] as const;
  }));
  const oldMap = toMap(oldList), newMap = toMap(newList);
  const added: string[] = [], removed: string[] = [], edited: string[] = [];
  for (const [id, item] of newMap) {
    if (!oldMap.has(id)) added.push(arrayRecordLabel(item));
    else if (JSON.stringify(oldMap.get(id)) !== JSON.stringify(item)) edited.push(arrayRecordLabel(item));
  }
  for (const [id, item] of oldMap) if (!newMap.has(id)) removed.push(arrayRecordLabel(item));
  const parts: string[] = [];
  if (added.length) parts.push("Added " + added.slice(0, 3).join(", ") + (added.length > 3 ? " +" + (added.length - 3) : ""));
  if (removed.length) parts.push("Removed " + removed.slice(0, 3).join(", ") + (removed.length > 3 ? " +" + (removed.length - 3) : ""));
  if (edited.length) parts.push("Edited " + edited.slice(0, 3).join(", ") + (edited.length > 3 ? " +" + (edited.length - 3) : ""));
  return (parts.join("; ") || oldList.length + " → " + newList.length + " record(s)").slice(0, 220);
}
// Describe what changed between two revisions for the local activity log.
export function describeChanges(before: Matter, after: Matter): HistoryChange[] {
  const changes: HistoryChange[] = [];
  const left = before as unknown as Record<string, unknown>;
  const right = after as unknown as Record<string, unknown>;
  for (const [field, label] of Object.entries(CHANGE_LABELS)) {
    if (JSON.stringify(left[field]) !== JSON.stringify(right[field]))
      changes.push({ field: label, before: changeValue(field, left[field]), after: changeValue(field, right[field]) });
  }
  for (const key of CHANGE_WILL_KEYS) {
    if (before.willInstructions[key] !== after.willInstructions[key])
      changes.push({
        field: "Will instructions · " + key,
        before: changeValue(key, before.willInstructions[key]),
        after: changeValue(key, after.willInstructions[key]),
      });
  }
  for (const [field, label] of Object.entries(CHANGE_ARRAYS)) {
    if (JSON.stringify(left[field]) !== JSON.stringify(right[field]))
      changes.push({
        field: label,
        before: (Array.isArray(left[field]) ? (left[field] as unknown[]).length : 0) + " record(s)",
        after: describeArray(left[field], right[field]),
      });
  }
  return changes;
}
export function appendHistory(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [...history, entry].slice(-100);
}
export function historyEntry(
  kind: HistoryEntry["kind"],
  revision: number,
  at: string,
  summary: string,
  changes: HistoryChange[] = [],
  existingCount = 0,
): HistoryEntry {
  return { id: kind + "-" + revision + "-" + (existingCount + 1), revision, at, kind, summary, changes };
}
export function revise(m: Matter, patch: Partial<Matter>, at = ""): Matter {
  // Identity, module, revision number and review history are never client-editable.
  const next = {
    ...m,
    ...patch,
    id: m.id,
    module: m.module,
    revision: m.revision + 1,
    reviews: m.reviews,
    history: m.history,
  };
  // Changing a checkpoint's evidence link requires the practitioner to reconfirm it.
  if (patch.checks) next.checks = next.checks.map(c=>m.checks.some(old=>old.id===c.id && old.evidence!==c.evidence) ? {...c,done:false}:c);
  if (patch.pages) next.pages = next.pages.map(c=>m.pages.some(old=>old.id===c.id && old.evidence!==c.evidence) ? {...c,done:false}:c);
  // Evidence changes supersede earlier check confirmations linked to that record.
  // Confirming a replacement extract is not equivalent to reperforming the checkpoint.
  if (patch.evidence) {
    const changed = new Set(m.evidence.filter(old => {
      const current = next.evidence.find(e => e.id === old.id);
      return !current || !current.confirmed ||
        old.title !== current.title || old.kind !== current.kind ||
        old.date !== current.date || old.excerpt !== current.excerpt;
    }).map(e => e.id));
    next.checks = next.checks.map(c => changed.has(c.evidence) ? {...c, done:false} : c);
    next.pages = next.pages.map(c => changed.has(c.evidence) ? {...c, done:false} : c);
  }
  if (m.module === "Probate" && (patch.assets || patch.evidence || patch.deathDate !== undefined || patch.probateRoute !== undefined)) {
    // The prototype cannot decide legal or tax treatment. Require the practitioner to re-enter the decision.
    next.taxRoute = "unreviewed";
    next.checks = next.checks.map(c => c.id === "tax-context" ? {...c, done:false} : c);
  }
  if (m.module === "Probate" && (patch.people || patch.deceased !== undefined || patch.probateRoute !== undefined || patch.deathDate !== undefined)) {
    next.checks = next.checks.map(c=>["originals","entitlement","admin-plan","tax-context"].includes(c.id)?{...c,done:false}:c);
    next.taxRoute="unreviewed";
  }
  if (m.module === "Probate" && patch.assets) next.checks=next.checks.map(c=>c.id==="admin-plan"?{...c,done:false}:c);
  if (m.module === "Wills" && (patch.people || patch.gifts || patch.willInstructions)) next.checks=next.checks.map(c=>({...c,done:false}));
  if (m.module === "Trusts" && (patch.people || patch.assets)) next.checks=next.checks.map(c=>({...c,done:false}));
  if (m.module === "Accounts" && (patch.ledger || patch.people || patch.openingPence !== undefined || patch.statementPence !== undefined)) next.checks=next.checks.map(c=>({...c,done:false}));
  if (m.module === "LPA") {
    if (patch.notification !== undefined || patch.notificationDate !== undefined || patch.notificationEvidence !== undefined || patch.signers || patch.people || patch.evidence || patch.lpaType)
      next.notificationOrderConfirmed=false;
    if (patch.notification !== undefined || patch.notificationDate !== undefined || patch.notificationEvidence !== undefined)
      next.pages=next.pages.map(c=>["p5","p12"].includes(c.id)?{...c,done:false}:c);
    if (patch.signers || patch.people || patch.evidence || (patch.lpaType && patch.lpaType !== m.lpaType))
      next.sameDayConfirmed = false;
    if (patch.signers || patch.people) {
      next.checks = next.checks.map(c => (patch.people || ["eligibility","same-original"].includes(c.id)) ? {...c,done:false} : c);
      next.pages = next.pages.map(c => c.id === "p9" ? {...c,done:false} : c);
    }
    if (patch.lpaType && patch.lpaType !== m.lpaType) {
      next.pages = next.pages.map(p => ({...p, done: false}));
      next.checks = next.checks.map(c => ({...c, done: false}));
    }
  }
  const changes = describeChanges(m, next);
  next.history = appendHistory(m.history, historyEntry(
    "edit",
    next.revision,
    at,
    changes.length
      ? "Edited " + changes.slice(0, 3).map(c => c.field).join(", ") + (changes.length > 3 ? " and " + (changes.length - 3) + " more" : "")
      : "Record saved",
    changes,
    m.history.length,
  ));
  return next;
}
export function approve(
  m: Matter,
  reviewer: string,
  note: string,
  at: string,
): Matter {
  if (
    !reviewer.trim() ||
    !note.trim() ||
    !Number.isFinite(Date.parse(at)) ||
    approved(m) ||
    findings(m).some((f) => f.level === "blocker")
  )
    throw new Error("Resolve blockers and provide reviewer and rationale.");
  return {
    ...m,
    reviews: [
      ...m.reviews,
      {
        id: "review-" + m.reviews.length,
        reviewer: reviewer.trim(),
        note: note.trim(),
        at,
        revision: m.revision,
      },
    ],
    history: appendHistory(m.history, historyEntry(
      "approval",
      m.revision,
      at,
      "Demo approval recorded by " + reviewer.trim(),
      [],
      m.history.length,
    )),
  };
}
export function reopen(m: Matter, reviewer: string, note: string, at: string): Matter {
  if (!approved(m)) throw new Error("Only an approved matter can be reopened.");
  if (!reviewer.trim() || !note.trim() || !Number.isFinite(Date.parse(at)))
    throw new Error("Provide a reviewer and a reopen reason.");
  const next = { ...m, revision: m.revision + 1, reviews: m.reviews };
  next.history = appendHistory(m.history, historyEntry(
    "reopen",
    next.revision,
    at,
    "Reopened by " + reviewer.trim() + ": " + note.trim(),
    [],
    m.history.length,
  ));
  return next;
}
export function draftLetter(m: Matter, a: Asset) {
  return (
    "DRAFT | FICTIONAL MATTER\n\nTo: " +
    a.holder +
    "\nRe: Estate of " +
    m.deceased +
    " / " +
    m.id +
    "\n\nDear Sir or Madam,\n\nPlease confirm the value of " +
    a.label +
    " as at " +
    (m.deathDate || "[date of death]") +
    ", including any relevant accrued amounts or liabilities and the recorded ownership. Please let us know what documents you require to release this information.\n\nYours faithfully,\nPrivate client team"
  );
}
export function missingValuationAssets(m: Matter) {
  return m.assets.filter((a) =>
    !a.label.trim() ||
    !a.holder.trim() ||
    !validAmount(a.pence) ||
    a.date !== m.deathDate ||
    a.ownership === "unknown" ||
    !m.evidence.some((e) => e.id === a.evidence && confirmedEvidence(e) && ["Valuation", "Statement"].includes(e.kind))
  );
}
export function chaserLetters(m: Matter) {
  const missing = missingValuationAssets(m);
  if (!missing.length) return "";
  return [
    "DRAFT | FICTIONAL MATTER — CHASER LETTERS",
    "Matter: " + m.title + " (" + m.id + ")",
    "",
    ...missing.map((a, i) => "--- LETTER " + (i + 1) + " OF " + missing.length + " ---\n\n" + draftLetter(m, a)),
  ].join("\n\n");
}
export function exportMatter(m: Matter) {
  return JSON.stringify(
    {
      schema: "estatepilot.matter.v2",
      fictional: true,
      authority: "Draft for review; not legal or tax advice",
      matter: m,
      findings: findings(m),
      totals:
        m.module === "Probate" || m.module === "Trusts"
          ? totals(m)
          : m.module === "Accounts"
            ? reconcile(m)
            : undefined,
      approved: approved(m),
    },
    null,
    2,
  );
}
const csvCell = (v: string | number) =>
  '"' +
  String(v)
    .replace(/^[\s]*[=+\-@\t\r\n]/, "'$&")
    .replaceAll('"', '""') +
  '"';
const csv = (headers: string[], rows: (string | number)[][]) =>
  [headers.join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\r\n");
const pounds = (p: number | null) => (validAmount(p) ? (p / 100).toFixed(2) : "");
export function ledgerCsv(m: Matter) {
  return csv(
    ["Description", "Type", "Date", "Amount GBP", "Evidence", "Account", "Beneficiary"],
    m.ledger.map((l) => [l.description, l.kind, l.date, pounds(l.pence), l.evidence, l.account, l.beneficiary]),
  );
}
export function assetsCsv(m: Matter) {
  return csv(
    ["Description", "Holder", "Type", "Ownership", "Share %", "Value GBP", "Valuation date", "Evidence ID"],
    m.assets.map((a) => [
      a.label, a.holder, a.liability ? "Liability" : "Asset", a.ownership,
      a.sharePct === null ? "" : a.sharePct, pounds(a.pence), a.date, a.evidence,
    ]),
  );
}
export function evidenceCsv(m: Matter) {
  return csv(
    ["ID", "Title", "Type", "Date", "Status", "Excerpt"],
    m.evidence.map((e) => [e.id, e.title, e.kind, e.date, confirmedEvidence(e) ? "Confirmed" : "Unconfirmed", e.excerpt]),
  );
}
export function reviewsCsv(m: Matter) {
  return csv(
    ["Reviewer", "Date", "Revision", "Status", "Rationale"],
    m.reviews.map((r) => [r.reviewer, r.at, r.revision, r.revision === m.revision ? "Current" : "Superseded", r.note]),
  );
}
export function historyCsv(m: Matter) {
  return csv(
    ["Revision", "Date", "Kind", "Summary", "Changes"],
    m.history.map((h) => [h.revision, h.at, h.kind, h.summary, h.changes.map((c) => c.field + ": " + c.before + " -> " + c.after).join(" | ")]),
  );
}
