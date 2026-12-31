import { blankWillInstructions } from "./domain.ts";
import type {
  Matter,
  Person,
  Evidence,
  Check,
  Asset,
  Signer,
} from "./domain.ts";
const ev = (
  id: string,
  title: string,
  kind: string,
  date: string,
  excerpt: string,
): Evidence => ({ id, title, kind, date, excerpt, confirmed: true });
const person = (
  id: string,
  name: string,
  role: string,
  relationship: string,
): Person => ({
  id,
  name,
  role,
  relationship,
  address: "Fictional address • Example Lane",
});
const check = (
  id: string,
  label: string,
  evidence: string,
  done = true,
): Check => ({ id, label, evidence, done });
const date = "2026-10-12";
function base(
  id: string,
  title: string,
  module: Matter["module"],
  subtitle: string,
  description: string,
): Matter {
  return {
    id,
    title,
    module,
    subtitle,
    description,
    people: [],
    evidence: [],
    deceased: "",
    deathDate: "",
    administrationStage: "Intake",
    probateRoute: "unknown",
    grantRoute: "not confirmed",
    grantDate: "",
    taxRoute: "unreviewed",
    hmrcCode: "",
    assets: [],
    distributions: [],
    lpaType: "LP1F",
    formVersion: "",
    appointmentMethod: "not recorded",
    continuationSheets: 0,
    signers: [],
    pages: [],
    sameDayConfirmed: false,
    notification: "unreviewed",
    notificationDate: "",
    notificationEvidence: "",
    notificationOrderConfirmed: false,
    lp3Log: [],
    registration: "not submitted",
    registrationRef: "",
    checks: [],
    gifts: [],
    willInstructions: blankWillInstructions(),
    ledger: [],
    openingPence: 0,
    statementPence: 0,
    reservePence: null,
    balanceHistory: [],
    trusteeEvents: [],
    trustTerms: "",
    beneficiaryClasses: "",
    trsStatus: "unreviewed",
    trsRef: "",
    reviewDate: "",
    deadlines: [],
    history: [],
    notes: "",
    revision: 0,
    reviews: [],
  };
}
const probate = (
  id: string,
  name: string,
  route: Matter["probateRoute"],
  complex = false,
): Matter => {
  const m = base(
    id,
    name + " estate",
    "Probate",
    route === "testate" ? "Testate estate" : "Intestate estate",
    complex
      ? "Outstanding property evidence and tax route"
      : "Collect evidence and prepare a reviewed grant readiness pack.",
  );
  const evidence = [
    ev(
      "death",
      "Death certificate extract",
      "Death certificate",
      date,
      "Fictional certificate records death on 12 October 2026.",
    ),
    ev(
      "bank",
      "Northbridge Bank valuation",
      "Valuation",
      date,
      "Balance at date of death: £84,250, sole account.",
    ),
    ev(
      "debt",
      "Final utilities statement",
      "Valuation",
      date,
      "Outstanding balance at date of death £1,280.",
    ),
    ev(
      "review",
      "File review note",
      "Review note",
      "2026-11-10",
      "Fictional practitioner note: identity, route, evidence and administration plan reviewed.",
    ),
  ];
  if (route === "testate")
    evidence.push(
      ev(
        "will",
        "Original will register entry",
        "Will",
        "2024-03-03",
        "Fictional original will located; executor named. No operative clauses supplied.",
      ),
    );
  const assets: Asset[] = [
    {
      id: "bank-a",
      label: "Savings account",
      holder: "Northbridge Bank (fictional)",
      ownership: "sole",
      sharePct: null,
      pence: 8425000,
      date,
      evidence: "bank",
      liability: false,
      history: [],
    },
    {
      id: "debt-a",
      label: "Utility liability",
      holder: "Example Utilities (fictional)",
      ownership: "sole",
      sharePct: null,
      pence: 128000,
      date,
      evidence: "debt",
      liability: true,
      history: [],
    },
  ];
  if (complex)
    assets.push({
      id: "property",
      label: "Family property",
      holder: "Example surveyor",
      ownership: "unknown",
      sharePct: null,
      pence: null,
      date: "",
      evidence: "",
      liability: false,
      history: [],
    });
  return {
    ...m,
    deceased: name,
    deathDate: date,
    administrationStage: "Evidence gathering",
    probateRoute: route,
    grantRoute: route === "testate" ? "probate of will" : route === "intestate" ? "letters of administration" : "not confirmed",
    deadlines: complex ? [
      { id: "d1", title: "Chase fictional property valuation", dueDate: "2026-12-20", done: false, note: "Send chaser to the fictional surveyor." },
      { id: "d2", title: "Confirm IHT reporting route", dueDate: "2027-01-15", done: false, note: "Review gifts, reliefs and joint interests with the practitioner." },
    ] : [],
    taxRoute:
      complex || route === "intestate" ? "unreviewed" : "excepted (reviewed)",
    people: [
      person(
        "p1",
        "Amelia Vale",
        route === "testate" ? "Executor" : "Administrator",
        "Niece",
      ),
      person("p2", "Rowan Vale", "Beneficiary", "Nephew"),
    ],
    evidence,
    assets,
    checks: [
      check(
        "originals",
        "Identity, authority and original documents reviewed",
        "review",
        !complex,
      ),
      check(
        "entitlement",
        "Beneficiary and applicant entitlement verified",
        "review",
        route === "testate" && !complex,
      ),
      check(
        "tax-context",
        "Gifts, reliefs, joint and overseas interests considered",
        "review",
        !complex && route === "testate",
      ),
      check(
        "admin-plan",
        "Administration, debts and distribution plan reviewed",
        "review",
        !complex,
      ),
    ],
  };
};
const lpa = (id: string, kind: Matter["lpaType"], bad: boolean): Matter => {
  const pack = ev(
    "pack",
    "Fictional LPA signature pack",
    "LPA pack",
    "2026-11-08",
    "Synthetic record of sections 1–15, signatories and dates. Not an OPG form.",
  );
  const review = ev(
    "review",
    "Practitioner file note",
    "Review note",
    "2026-11-08",
    "Fictional note: interview, identity, suitability and capacity concerns reviewed independently.",
  );
  const sign = (
    id: string,
    name: string,
    role: Signer["role"],
    d: string,
    witness = "",
  ): Signer => ({
    id,
    name,
    role,
    date: d,
    witness,
    witnessAddress: witness ? "Example Lane (fictional)" : "",
    evidence: "pack",
  });
  const signers: Signer[] = [
    sign("d", "Iris Fen", "donor", "2026-11-04", "Casey Hart"),
    sign(
      "c",
      "Morgan Ash",
      "certificate provider",
      bad ? "2026-11-03" : "2026-11-05",
    ),
    sign("a", "Lea Fen", "attorney", "2026-11-06", bad ? "" : "Casey Hart"),
    sign("r", "Jo Fen", "replacement attorney", "2026-11-06", "Casey Hart"),
    sign("reg", "Iris Fen", "applicant", "2026-11-08"),
  ];
  if (kind === "LP1H")
    signers.unshift(
      sign("s5", "Iris Fen", "section 5", "2026-11-03", "Casey Hart"),
    );
  return {
    ...base(
      id,
      "Iris Fen · " + kind,
      "LPA",
      kind === "LP1F" ? "Property and financial affairs" : "Health and welfare",
      bad
        ? "Incorrect signing sequence and missing witness information"
        : "Complete synthetic signing pack",
    ),
    lpaType: kind,
    formVersion: "2023 version",
    appointmentMethod: "jointly and severally",
    continuationSheets: 0,
    people: [
      person("donor", "Iris Fen", "Donor", "Self"),
      person(
        "cp",
        "Morgan Ash",
        "Certificate provider",
        "Independent professional",
      ),
      person("at", "Lea Fen", "Attorney", "Daughter"),
      person("rep", "Jo Fen", "Replacement attorney", "Son"),
    ],
    evidence: [pack, review],
    signers,
    pages: [
      check(
        "p1",
        "Sections 1–4: donor, attorneys and appointment terms",
        "pack",
      ),
      check(
        "p5",
        "Sections 5–8: applicable choices, notification and instructions",
        "pack",
        !bad,
      ),
      check(
        "p9",
        "Sections 9–11: all signature pages and continuations",
        "pack",
      ),
      check("p12", "Sections 12–15: registration pack and fee details", "pack"),
    ],
    notification: bad ? "unreviewed" : "not required",
    checks: [
      check(
        "capacity",
        "Practitioner reviewed decision-specific capacity and voluntariness",
        "review",
      ),
      check(
        "eligibility",
        "Certificate provider and witnesses independently checked",
        "review",
      ),
      check(
        "same-original",
        "Same original, applicable forms and all pages checked",
        "review",
        !bad,
      ),
    ],
  };
};
export const fixtures: Matter[] = [
  probate("EP-001", "Eleanor Vale", "testate"),
  probate("EP-002", "Arthur Finch", "intestate"),
  probate("EP-003", "Mabel Rowan", "testate", true),
  lpa("EP-004", "LP1F", true),
  lpa("EP-007", "LP1H", false),
  {
    ...base(
      "EP-005",
      "Nora Lake · will instructions",
      "Wills",
      "Multiple beneficiaries",
      "Specific gift and equal shares of the estate.",
    ),
    people: [
      {...person("t", "Nora Lake", "Testator", "Self"),address:"12 Sample Lane, Exampleton"},
      {...person("e", "Finn Lake", "Executor", "Sibling"),address:"8 Sample Lane, Exampleton"},
      {...person("b1", "Luca Lake", "Beneficiary", "Child"),address:"12 Sample Lane, Exampleton"},
      {...person("b2", "Ava Lake", "Beneficiary", "Child"),address:"12 Sample Lane, Exampleton"},
      {...person("g", "Mina Lake", "Guardian", "Sibling"),address:"4 Sample Lane, Exampleton"},
      {...person("tr", "Finn Lake", "Trustee", "Sibling"),address:"8 Sample Lane, Exampleton"},
    ],
    evidence: [
      ev(
        "notes",
        "Fictional instruction interview",
        "Review note",
        "2026-11-11",
        "Client requests a painting for Luca, equal residue shares for both children and revocation of earlier wills. If either child dies first, solicitor to discuss substitution; guardianship instructions require review.",
      ),
    ],
    willInstructions: {revocation:"revoke previous",fallback:"Discuss substitute beneficiaries if either child dies before the testator.",guardian:"Proposed guardian Mina Lake; confirm children, parental responsibility and appointment circumstances.",additional:"",willSearch:"",capacityNotes:"",executionDate:"",witness1:"",witness2:""},
    gifts: [
      {
        id: "g1",
        beneficiary: "b1",
        kind: "specific",
        instruction: "my painting entitled Harbour at Dusk",
        share: null,
        condition: "",
        substitute: "",
      },
      {
        id: "g2",
        beneficiary: "b1",
        kind: "residue",
        instruction: "Residue",
        share: 50,
        condition: "",
        substitute: "",
      },
      {
        id: "g3",
        beneficiary: "b2",
        kind: "residue",
        instruction: "Residue",
        share: 50,
        condition: "",
        substitute: "",
      },
    ],
    checks: [
      check(
        "capacity",
        "Capacity and undue influence reviewed privately",
        "notes",
        false,
      ),
      check(
        "witness",
        "Execution plan: independent witnesses and contemporaneous notes",
        "notes",
        false,
      ),
      check(
        "contingency",
        "Substitute beneficiaries and contingencies reviewed",
        "notes",
        false,
      ),
    ],
  },
  {
    ...base(
      "EP-006",
      "Vale estate · accounts",
      "Accounts",
      "Reconciliation exception",
      "Reconcile synthetic estate cash and distributions.",
    ),
    evidence: [
      ev(
        "statement",
        "Fictional estate bank statement",
        "Statement",
        "2026-12-01",
        "Closing statement £10,500; review unexplained difference.",
      ),
      ev(
        "ledger",
        "Fictional receipts and payment records",
        "Statement",
        "2026-12-01",
        "Realisation £50,000; expense £2,000; distribution £38,000.",
      ),
    ],
    ledger: [
      {
        id: "l1",
        description: "Savings realised",
        kind: "realisation",
        pence: 5000000,
        date: "2026-11-15",
        evidence: "ledger",
        account: "Fictional estate account",
        beneficiary: "",
      },
      {
        id: "l2",
        description: "Administration expenses",
        kind: "expense",
        pence: 200000,
        date: "2026-11-20",
        evidence: "ledger",
        account: "Fictional estate account",
        beneficiary: "",
      },
      {
        id: "l3",
        description: "Interim distribution",
        kind: "distribution",
        pence: 3800000,
        date: "2026-11-30",
        evidence: "ledger",
        account: "Fictional estate account",
        beneficiary: "Amelia Vale and Rowan Vale (fictional)",
      },
    ],
    statementPence: 1050000,
    balanceHistory: [
      { id: "b1", date: "2026-11-30", balancePence: 1000000, note: "Book balance after interim distribution" },
    ],
    checks: [
      check(
        "liab",
        "Debts, tax and reserves reviewed prior to distribution",
        "statement",
        false,
      ),
    ],
  },
  {
    ...base(
      "EP-008",
      "Rowan family trust",
      "Trusts",
      "Administrative review",
      "Basic trust register and review checklist.",
    ),
    people: [
      person("tr", "Avery Rowan", "Trustee", "Lead trustee"),
      person("b", "Alex Rowan", "Beneficiary", "Child"),
    ],
    assets: [
      {
        id: "trust-asset",
        label: "Trust cash",
        holder: "Example Bank",
        ownership: "sole",
        sharePct: null,
        pence: 1250000,
        date: "2026-11-01",
        evidence: "deed",
        liability: false,
        history: [],
      },
    ],
    trustTerms: "Fictional discretionary trust terms: income and capital for beneficiaries at trustee discretion.",
    beneficiaryClasses: "Children and remoter issue of the settlor (fictional).",
    trusteeEvents: [
      { id: "te1", name: "Avery Rowan", event: "appointed", date: "2026-11-01", note: "Lead trustee appointed by deed." },
    ],
    trsStatus: "unreviewed",
    trsRef: "",
    reviewDate: "2027-03-01",
    evidence: [
      ev(
        "deed",
        "Fictional trust file note",
        "Review note",
        "2026-11-01",
        "Trust deed and cash holding recorded; registration applicability pending.",
      ),
    ],
    checks: [
      check(
        "trs",
        "Check TRS registration applicability and updates",
        "deed",
        false,
      ),
      check("deed", "Review deed, trustee appointments and powers", "deed"),
      check(
        "accounts",
        "Review assets, accounts and tax obligations",
        "deed",
        false,
      ),
    ],
  },
];
