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
export type Asset = {
  id: string;
  label: string;
  holder: string;
  ownership: "sole" | "joint tenants" | "tenants in common" | "unknown";
  pence: number | null;
  date: string;
  evidence: string;
  liability: boolean;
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
  kind: "realisation" | "receipt" | "expense" | "distribution";
  pence: number | null;
  date: string;
  evidence: string;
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
  kind: "specific" | "residue";
  instruction: string;
  share: number | null;
};
export type WillInstructions = { revocation: "unreviewed" | "revoke previous" | "retain / review"; fallback: string; guardian: string; additional: string };
export const blankWillInstructions = (): WillInstructions => ({revocation:"unreviewed",fallback:"",guardian:"",additional:""});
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
  taxRoute: "unreviewed" | "excepted (reviewed)" | "full account (reviewed)";
  hmrcCode: string;
  assets: Asset[];
  lpaType: "LP1F" | "LP1H";
  signers: Signer[];
  pages: Check[];
  sameDayConfirmed: boolean;
  notification: "unreviewed" | "not required" | "notified";
  notificationDate: string;
  notificationEvidence: string;
  notificationOrderConfirmed: boolean;
  registration: "not submitted" | "submitted" | "registered";
  registrationRef: string;
  checks: Check[];
  gifts: Gift[];
  willInstructions: WillInstructions;
  ledger: Ledger[];
  openingPence: number | null;
  statementPence: number | null;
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
  const realisations = sum("realisation"), receipts = sum("receipt"), expenses = sum("expense"), distributions = sum("distribution");
  const balance = validAmount(m.openingPence) && realisations !== null && receipts !== null && expenses !== null && distributions !== null
    ? safeSum([m.openingPence, realisations, receipts, -expenses, -distributions]) : null;
  const difference = balance !== null && validAmount(m.statementPence) ? safeSum([balance, -m.statementPence]) : null;
  return {realisations, receipts, expenses, distributions, balance, difference, unknownTransactions};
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
  }
  if (m.module === "LPA") {
    if (!doc("LPA pack"))
      add(
        "pack",
        "Original LPA pack not reviewed",
        "Confirm document and relevant form version.",
        "lpa",
      );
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
      cp = one("certificate provider"),
      app = one("applicant");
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
    if (
      app &&
      !m.people.some(
        (p) =>
          norm(p.name) === norm(app.name) &&
          ["Donor", "Attorney"].includes(p.role),
      )
    )
      add(
        "applicant-mismatch",
        "Registration applicant mismatch",
        "Applicant not recorded as donor or attorney.",
        "lpa",
        [app.evidence],
      );
    for (const role of ["donor", "certificate provider", "applicant"] as const)
      if (by(role).length !== 1)
        add(
          "role-" + role,
          "Missing or multiple " + role + " signatures",
          "Review the supported single-applicant signing scenario.",
          "lpa",
        );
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
      before(s, app, "Attorney before registration applicant");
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
  }
  if (m.module === "Trusts") {
    if (!m.people.some((p) => p.role === "Trustee"))
      add(
        "trustee",
        "No trustee recorded",
        "Identify trustees and lead contact.",
        "trust",
      );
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
export function revise(m: Matter, patch: Partial<Matter>): Matter {
  // Identity, module, revision number and review history are never client-editable.
  const next = {
    ...m,
    ...patch,
    id: m.id,
    module: m.module,
    revision: m.revision + 1,
    reviews: m.reviews,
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
  };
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
export function exportMatter(m: Matter) {
  return JSON.stringify(
    {
      schema: "estatepilot.matter.v1",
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
export function ledgerCsv(m: Matter) {
  return [
    "Description,Type,Date,Amount GBP,Evidence",
    ...m.ledger.map((l) =>
      [l.description, l.kind, l.date, validAmount(l.pence) ? (l.pence / 100).toFixed(2) : "", l.evidence]
        .map(csvCell)
        .join(","),
    ),
  ].join("\r\n");
}
