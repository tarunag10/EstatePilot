import type { Matter, Module } from "./domain.ts";
import { confirmedEvidence, reconcile, validAmount, validDate } from "./domain.ts";

// Stage model for each practice module. Stage names for Probate mirror the
// Matter.administrationStage union exactly. formIds are restricted to form
// codes that are expected in the official form library; ruleIds are left empty
// so this module does not depend on the rule register being present.
//
// stageProgress derives progress only from matter fields. It never mutates the
// matter and treats unknown values as not done.

export type Stage = {
  id: string;
  name: string;
  purpose: string;
  deliverables: string[];
  evidenceKinds: string[];
  formIds: string[];
  ruleIds: string[];
  exitGate: string;
};

export type Workflow = { module: Module; summary: string; stages: Stage[] };

export type StageProgress = {
  stageId: string;
  name: string;
  total: number;
  done: number;
  open: number;
  state: "complete" | "in progress" | "not started";
};

export const WORKFLOWS: Record<Module, Workflow> = {
  Probate: {
    module: "Probate",
    summary:
      "Administration of an estate from intake to final accounts, aligned to the matter administration stage. Each stage records the evidence and review checks a practitioner must confirm.",
    stages: [
      {
        id: "intake",
        name: "Intake",
        purpose:
          "Open the file, identify the deceased and establish the application route and proposed personal representatives.",
        deliverables: [
          "Matter name and file reference",
          "Deceased details and date of death",
          "Confirmed application route (testate or intestate)",
          "Proposed executor or administrator identified",
        ],
        evidenceKinds: ["Death certificate", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate:
          "Deceased details, application route and at least one proposed personal representative are recorded.",
      },
      {
        id: "evidence-gathering",
        name: "Evidence gathering",
        purpose:
          "Collect and confirm the documents that support the estate inventory and the entitlement review.",
        deliverables: [
          "Confirmed death certificate",
          "Original will (testate) or entitlement review (intestate)",
          "Date-of-death valuations for every recorded asset and liability",
          "Review of identity, authority and original documents",
        ],
        evidenceKinds: ["Death certificate", "Will", "Valuation", "Statement", "Review note"],
        formIds: ["IHT205", "IHT400"],
        ruleIds: [],
        exitGate:
          "Every recorded asset and liability has a confirmed valuation and the originals review is signed off.",
      },
      {
        id: "grant-preparation",
        name: "Grant preparation",
        purpose:
          "Confirm the grant route and Inheritance Tax reporting route, and prepare the application papers.",
        deliverables: [
          "Grant route confirmed",
          "Inheritance Tax reporting route reviewed",
          "HMRC reference recorded where a full account is required",
          "Gifts, reliefs and joint interests considered",
        ],
        evidenceKinds: ["Review note", "Valuation"],
        formIds: ["PA1P", "PA1A", "IHT400"],
        ruleIds: [],
        exitGate:
          "Grant route and tax reporting route are recorded and the tax context checkpoint is complete.",
      },
      {
        id: "grant-recorded",
        name: "Grant recorded",
        purpose: "Record the grant once issued and confirm the authority of the personal representatives.",
        deliverables: ["Grant type recorded", "Grant date recorded", "Stage advanced to grant recorded"],
        evidenceKinds: ["Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "A valid grant date is recorded and the administration stage has reached Grant recorded.",
      },
      {
        id: "asset-realisation",
        name: "Asset realisation",
        purpose: "Realise or transfer the estate assets and keep the inventory up to date.",
        deliverables: [
          "Every asset has a confirmed value and ownership position",
          "Realisation entries recorded in the ledger",
          "Stage advanced to asset realisation",
        ],
        evidenceKinds: ["Valuation", "Statement"],
        formIds: [],
        ruleIds: [],
        exitGate:
          "All recorded assets and liabilities have confirmed values and known ownership, and the stage has reached Asset realisation.",
      },
      {
        id: "debts-and-tax",
        name: "Debts and tax",
        purpose: "Settle liabilities and Inheritance Tax, keeping reserves and evidence in step.",
        deliverables: [
          "Tax reporting route confirmed",
          "Liabilities quantified",
          "Tax context checkpoint complete",
          "Stage advanced to debts and tax",
        ],
        evidenceKinds: ["Valuation", "Statement", "Review note"],
        formIds: ["IHT400"],
        ruleIds: [],
        exitGate:
          "Tax route is reviewed, liabilities are recorded, and the stage has reached Debts and tax.",
      },
      {
        id: "distribution",
        name: "Distribution",
        purpose: "Record the distribution plan and pay or hold each beneficiary's entitlement.",
        deliverables: [
          "Distribution plan entries with beneficiary and entitlement",
          "Payments made or funds held with a recorded reason",
          "Stage advanced to distribution",
        ],
        evidenceKinds: ["Statement", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate:
          "Every distribution entry is complete, none remains planned, and the stage has reached Distribution.",
      },
      {
        id: "final-accounts",
        name: "Final accounts",
        purpose: "Close the administration with final accounts, a reviewed administration plan and cleared key dates.",
        deliverables: [
          "Final accounts prepared and reconciled",
          "Administration, debts and distribution plan reviewed",
          "All key dates cleared",
        ],
        evidenceKinds: ["Statement", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate:
          "The administration stage is Final accounts, the administration plan checkpoint is complete and no distribution or key date remains open.",
      },
    ],
  },
  LPA: {
    module: "LPA",
    summary:
      "Preparation and registration of a lasting power of attorney, from intake through signing, notification and registration.",
    stages: [
      {
        id: "intake",
        name: "Intake",
        purpose: "Identify the donor, attorneys and certificate provider, and confirm the form type and version.",
        deliverables: [
          "Single donor record",
          "At least one attorney",
          "Single certificate provider",
          "Form type and version recorded",
        ],
        evidenceKinds: ["LPA pack", "Review note"],
        formIds: ["LP1F", "LP1H"],
        ruleIds: [],
        exitGate: "Donor, attorney and certificate provider records are present and the form version is recorded.",
      },
      {
        id: "preparation",
        name: "Preparation",
        purpose: "Complete the appointment terms, addresses and the preliminary sections of the form.",
        deliverables: [
          "Appointment method recorded",
          "Addresses recorded for every person",
          "Sections 1-4 checked",
          "Sections 5-8 checked",
        ],
        evidenceKinds: ["LPA pack", "Review note"],
        formIds: ["LP1F", "LP1H"],
        ruleIds: [],
        exitGate: "Appointment method and addresses are recorded and the preliminary page groups are confirmed.",
      },
      {
        id: "signing",
        name: "Signing",
        purpose: "Confirm the signing sequence, witness details and that the same original was used.",
        deliverables: [
          "Donor signature recorded",
          "Certificate provider signature recorded",
          "Every attorney signature recorded",
          "Same original and all pages checked",
        ],
        evidenceKinds: ["LPA pack", "Review note"],
        formIds: ["LP1F", "LP1H"],
        ruleIds: [],
        exitGate:
          "Required signatures are recorded for the donor, certificate provider and attorneys, and the same-original checkpoint is complete.",
      },
      {
        id: "notification",
        name: "Notification",
        purpose: "Review whether people must be notified and record any LP3 notifications and the application signature.",
        deliverables: [
          "Notification status reviewed",
          "Notification date and evidence where notified",
          "LP3 log entries complete",
          "Registration applicant signature recorded",
        ],
        evidenceKinds: ["LPA pack", "Review note"],
        formIds: ["LP3"],
        ruleIds: [],
        exitGate:
          "Notification status is recorded, any required notification is evidenced and an applicant signature is present.",
      },
      {
        id: "registration",
        name: "Registration",
        purpose: "Submit the application to the Office of the Public Guardian and record the outcome.",
        deliverables: [
          "Registration status recorded",
          "Registration reference recorded",
          "Sections 12-15 registration pack checked",
        ],
        evidenceKinds: ["LPA pack", "Review note"],
        formIds: ["LP1F", "LP1H"],
        ruleIds: [],
        exitGate: "Registration has been submitted or registered and a reference is recorded.",
      },
    ],
  },
  Wills: {
    module: "Wills",
    summary:
      "Taking instructions for a will, reviewing the drafting instructions and recording execution. No prescribed form; the statutory execution requirements apply.",
    stages: [
      {
        id: "intake",
        name: "Intake",
        purpose: "Identify the testator, proposed executor and the instruction record.",
        deliverables: [
          "Single testator with address",
          "At least one proposed executor",
          "Instruction evidence on file",
        ],
        evidenceKinds: ["Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "Testator, address and proposed executor are recorded and the instruction record exists.",
      },
      {
        id: "instructions",
        name: "Instructions",
        purpose: "Record revocation, gifts, substitution and guardianship instructions for review.",
        deliverables: [
          "Revocation instruction recorded",
          "Substitute gift instructions recorded",
          "Guardianship instructions where a guardian is proposed",
          "Gift instructions linked to beneficiaries",
        ],
        evidenceKinds: ["Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "Revocation, substitution, guardianship and gift instructions are complete on the recorded facts.",
      },
      {
        id: "review",
        name: "Review",
        purpose: "Complete the capacity, execution-plan and contingency checkpoints and confirm the residue shares.",
        deliverables: [
          "Capacity review complete",
          "Execution plan reviewed",
          "Contingency review complete",
          "Residuary shares total 100%",
        ],
        evidenceKinds: ["Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "All three practitioner checkpoints are complete and the residue shares total 100%.",
      },
      {
        id: "execution",
        name: "Execution",
        purpose: "Record the execution date and both witnesses, and check witness eligibility.",
        deliverables: [
          "Execution date recorded",
          "Both witness names recorded",
          "Witness eligibility checked",
        ],
        evidenceKinds: ["Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "Execution date and two eligible witnesses are recorded without a conflict.",
      },
    ],
  },
  Accounts: {
    module: "Accounts",
    summary:
      "Estate cash accounts from opening balances through transaction records and reconciliation to the final review.",
    stages: [
      {
        id: "intake",
        name: "Intake",
        purpose: "Record the opening and closing balances and confirm the statement evidence.",
        deliverables: ["Opening cash recorded", "Statement closing cash recorded", "Statement evidence confirmed"],
        evidenceKinds: ["Statement", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "Both balances are recorded as valid pence amounts and statement evidence is confirmed.",
      },
      {
        id: "transactions",
        name: "Transactions",
        purpose: "Record every receipt, payment, realisation, tax entry and distribution with evidence.",
        deliverables: [
          "Ledger populated",
          "Every transaction has a valid amount, date and description",
          "Every transaction links to confirmed evidence",
        ],
        evidenceKinds: ["Statement", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "Every ledger entry is complete and linked to confirmed evidence.",
      },
      {
        id: "reconciliation",
        name: "Reconciliation",
        purpose: "Reconcile the book balance to the statement and explain any difference.",
        deliverables: ["Book balance calculable", "Difference calculable", "Book balance agrees to statement"],
        evidenceKinds: ["Statement", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "The book balance and statement difference can both be calculated and the difference is zero.",
      },
      {
        id: "review-and-distribution",
        name: "Review and distribution",
        purpose: "Confirm the liabilities and reserve review and that distributions identify a beneficiary.",
        deliverables: [
          "Debts, tax and reserves checkpoint complete",
          "Reserve amount valid or blank",
          "Distribution entries identify a beneficiary",
        ],
        evidenceKinds: ["Statement", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "The liabilities checkpoint is complete, the reserve is valid and every distribution names a beneficiary.",
      },
    ],
  },
  Trusts: {
    module: "Trusts",
    summary:
      "Trust administration from intake through records, Trust Registration Service status and periodic review.",
    stages: [
      {
        id: "intake",
        name: "Intake",
        purpose: "Identify the trustees, trust terms and beneficiary classes, and open the file record.",
        deliverables: [
          "At least one trustee",
          "Trust terms recorded",
          "Beneficiary classes recorded",
          "Trust deed or file note on file",
        ],
        evidenceKinds: ["Trust deed", "Review note"],
        formIds: [],
        ruleIds: [],
        exitGate: "Trustee, trust terms, beneficiary classes and file evidence are recorded.",
      },
      {
        id: "trust-records",
        name: "Trust records",
        purpose: "Maintain the asset register and trustee event history.",
        deliverables: [
          "Trust assets recorded with values and evidence",
          "Asset ownership known",
          "Trustee events complete",
        ],
        evidenceKinds: ["Trust deed", "Valuation", "Statement"],
        formIds: [],
        ruleIds: [],
        exitGate: "Every trust asset and trustee event is complete and evidenced.",
      },
      {
        id: "trs",
        name: "TRS",
        purpose: "Review Trust Registration Service applicability and keep the registration up to date.",
        deliverables: [
          "TRS status reviewed",
          "TRS reference recorded where registered",
          "TRS checkpoint complete",
        ],
        evidenceKinds: ["Review note"],
        formIds: ["TRS"],
        ruleIds: [],
        exitGate: "TRS status is reviewed, a reference exists where registered and the TRS checkpoint is complete.",
      },
      {
        id: "review",
        name: "Review",
        purpose: "Complete the deed and accounts review and set the next review date.",
        deliverables: [
          "Deed and trustee review complete",
          "Assets, accounts and tax review complete",
          "Next review date recorded",
        ],
        evidenceKinds: ["Review note", "Statement"],
        formIds: [],
        ruleIds: [],
        exitGate: "Both review checkpoints are complete and a valid next review date is recorded.",
      },
    ],
  },
};

export function workflowFor(module: Module): Workflow {
  return WORKFLOWS[module];
}

const PROBATE_STAGE_ORDER: Matter["administrationStage"][] = [
  "Intake",
  "Evidence gathering",
  "Grant preparation",
  "Grant recorded",
  "Asset realisation",
  "Debts and tax",
  "Distribution",
  "Final accounts",
];

function stageAtOrAfter(stage: Matter["administrationStage"], target: Matter["administrationStage"]): boolean {
  return PROBATE_STAGE_ORDER.indexOf(stage) >= PROBATE_STAGE_ORDER.indexOf(target);
}

function hasConfirmedEvidence(m: Matter, id: string): boolean {
  return m.evidence.some((e) => e.id === id && confirmedEvidence(e));
}

function hasConfirmedKind(m: Matter, kind: string): boolean {
  return m.evidence.some((e) => e.kind === kind && confirmedEvidence(e));
}

function checkDone(m: Matter, id: string): boolean {
  return m.checks.some((c) => c.id === id && c.done && hasConfirmedEvidence(m, c.evidence));
}

function pageDone(m: Matter, id: string): boolean {
  return m.pages.some((p) => p.id === id && p.done && hasConfirmedEvidence(m, p.evidence));
}

const PROBATE_CHECKS: ((m: Matter) => boolean)[][] = [
  [
    (m) => m.title.trim().length > 0,
    (m) => m.deceased.trim().length > 0 && validDate(m.deathDate),
    (m) => m.probateRoute !== "unknown",
    (m) =>
      m.people.some(
        (p) => p.name.trim().length > 0 && (p.role === "Executor" || p.role === "Administrator"),
      ),
  ],
  [
    (m) => hasConfirmedKind(m, "Death certificate"),
    (m) =>
      m.probateRoute === "testate"
        ? hasConfirmedKind(m, "Will")
        : m.probateRoute === "intestate"
          ? checkDone(m, "entitlement")
          : false,
    (m) => m.assets.length > 0,
    (m) =>
      m.assets.every(
        (a) =>
          validAmount(a.pence) &&
          a.ownership !== "unknown" &&
          m.evidence.some((e) => e.id === a.evidence && confirmedEvidence(e)),
      ),
    (m) => checkDone(m, "originals"),
  ],
  [
    (m) => m.grantRoute !== "not confirmed",
    (m) => m.taxRoute !== "unreviewed",
    (m) => m.taxRoute !== "full account (reviewed)" || m.hmrcCode.trim().length > 0,
    (m) => checkDone(m, "tax-context"),
  ],
  [
    (m) => m.grantRoute !== "not confirmed",
    (m) => validDate(m.grantDate),
    (m) => stageAtOrAfter(m.administrationStage, "Grant recorded"),
  ],
  [
    (m) => m.assets.length > 0,
    (m) =>
      m.assets.every(
        (a) =>
          validAmount(a.pence) &&
          a.ownership !== "unknown" &&
          m.evidence.some((e) => e.id === a.evidence && confirmedEvidence(e)),
      ),
    (m) => stageAtOrAfter(m.administrationStage, "Asset realisation"),
  ],
  [
    (m) => m.taxRoute !== "unreviewed",
    (m) => checkDone(m, "tax-context"),
    (m) => m.assets.filter((a) => a.liability).every((a) => validAmount(a.pence)),
    (m) => stageAtOrAfter(m.administrationStage, "Debts and tax"),
  ],
  [
    (m) => m.distributions.length > 0,
    (m) =>
      m.distributions.every(
        (d) => d.beneficiary.trim().length > 0 && d.entitlement.trim().length > 0,
      ),
    (m) => m.distributions.every((d) => d.status !== "planned"),
    (m) => stageAtOrAfter(m.administrationStage, "Distribution"),
  ],
  [
    (m) => m.administrationStage === "Final accounts",
    (m) => checkDone(m, "admin-plan"),
    (m) => m.distributions.every((d) => d.status !== "planned"),
    (m) => m.deadlines.every((d) => d.done),
  ],
];

const LPA_CHECKS: ((m: Matter) => boolean)[][] = [
  [
    (m) => m.people.filter((p) => p.role === "Donor").length === 1,
    (m) => m.people.some((p) => p.role === "Attorney"),
    (m) => m.people.filter((p) => p.role === "Certificate provider").length === 1,
    (m) => m.formVersion.trim().length > 0,
  ],
  [
    (m) => m.appointmentMethod !== "not recorded",
    (m) => m.people.length > 0 && m.people.every((p) => p.address.trim().length > 0),
    (m) => pageDone(m, "p1"),
    (m) => pageDone(m, "p5"),
  ],
  [
    (m) => m.signers.filter((s) => s.role === "donor").length === 1,
    (m) => m.signers.filter((s) => s.role === "certificate provider").length === 1,
    (m) =>
      m.people
        .filter((p) => p.role === "Attorney")
        .every((p) =>
          m.signers.some(
            (s) =>
              s.role === "attorney" &&
              s.name.trim().toLowerCase() === p.name.trim().toLowerCase(),
          ),
        ),
    (m) => checkDone(m, "same-original"),
  ],
  [
    (m) => m.notification !== "unreviewed",
    (m) =>
      m.notification !== "notified" ||
      (validDate(m.notificationDate) && hasConfirmedEvidence(m, m.notificationEvidence)),
    (m) => m.signers.some((s) => s.role === "applicant"),
    (m) => m.lp3Log.every((entry) => entry.recipient.trim().length > 0 && validDate(entry.date)),
  ],
  [
    (m) => m.registration !== "not submitted",
    (m) => m.registrationRef.trim().length > 0,
    (m) => pageDone(m, "p12"),
  ],
];

function willWitnessesEligible(m: Matter): boolean {
  const wi = m.willInstructions;
  const w1 = wi.witness1.trim().toLowerCase();
  const w2 = wi.witness2.trim().toLowerCase();
  if (!w1 || !w2 || w1 === w2) return false;
  const disqualified = new Set<string>();
  const testator = m.people.find((p) => p.role === "Testator");
  if (testator) disqualified.add(testator.name.trim().toLowerCase());
  for (const p of m.people.filter((person) => person.role === "Beneficiary"))
    disqualified.add(p.name.trim().toLowerCase());
  return !disqualified.has(w1) && !disqualified.has(w2);
}

const WILLS_CHECKS: ((m: Matter) => boolean)[][] = [
  [
    (m) => m.people.filter((p) => p.role === "Testator").length === 1,
    (m) => {
      const testator = m.people.find((p) => p.role === "Testator");
      return !!testator && testator.address.trim().length > 0;
    },
    (m) => m.people.some((p) => p.role === "Executor"),
    (m) => m.evidence.length > 0,
  ],
  [
    (m) => m.willInstructions.revocation === "revoke previous",
    (m) => m.willInstructions.fallback.trim().length > 0,
    (m) =>
      !m.people.some((p) => p.role === "Guardian") ||
      m.willInstructions.guardian.trim().length > 0,
    (m) => m.gifts.length > 0,
    (m) =>
      m.gifts.every(
        (g) => g.instruction.trim().length > 0 && m.people.some((p) => p.id === g.beneficiary),
      ),
  ],
  [
    (m) => checkDone(m, "capacity"),
    (m) => checkDone(m, "witness"),
    (m) => checkDone(m, "contingency"),
    (m) => {
      const residue = m.gifts.filter((g) => g.kind === "residue");
      if (!residue.length) return false;
      const sharesValid = residue.every(
        (g) => g.share !== null && Number.isFinite(g.share) && g.share > 0,
      );
      if (!sharesValid) return false;
      const total = residue.reduce((sum, g) => sum + (g.share ?? 0), 0);
      return Math.abs(total - 100) <= 0.00001;
    },
  ],
  [
    (m) => validDate(m.willInstructions.executionDate),
    (m) => m.willInstructions.witness1.trim().length > 0,
    (m) => m.willInstructions.witness2.trim().length > 0,
    (m) => willWitnessesEligible(m),
  ],
];

const ACCOUNTS_CHECKS: ((m: Matter) => boolean)[][] = [
  [
    (m) => validAmount(m.openingPence),
    (m) => validAmount(m.statementPence),
    (m) => hasConfirmedKind(m, "Statement"),
  ],
  [
    (m) => m.ledger.length > 0,
    (m) =>
      m.ledger.every(
        (l) =>
          validAmount(l.pence) &&
          validDate(l.date) &&
          l.description.trim().length > 0 &&
          hasConfirmedEvidence(m, l.evidence),
      ),
  ],
  [
    (m) => reconcile(m).balance !== null,
    (m) => reconcile(m).difference !== null,
    (m) => reconcile(m).difference === 0,
  ],
  [
    (m) => checkDone(m, "liab"),
    (m) => m.reservePence === null || validAmount(m.reservePence),
    (m) =>
      m.ledger
        .filter((l) => l.kind === "distribution")
        .every((l) => l.beneficiary.trim().length > 0),
  ],
];

const TRUSTS_CHECKS: ((m: Matter) => boolean)[][] = [
  [
    (m) => m.people.some((p) => p.role === "Trustee"),
    (m) => m.trustTerms.trim().length > 0,
    (m) => m.beneficiaryClasses.trim().length > 0,
    (m) => m.evidence.length > 0,
  ],
  [
    (m) => m.assets.length > 0,
    (m) =>
      m.assets.every(
        (a) =>
          a.label.trim().length > 0 &&
          validAmount(a.pence) &&
          validDate(a.date) &&
          a.ownership !== "unknown" &&
          hasConfirmedEvidence(m, a.evidence),
      ),
    (m) => m.trusteeEvents.every((e) => e.name.trim().length > 0 && validDate(e.date)),
  ],
  [
    (m) => m.trsStatus !== "unreviewed",
    (m) => m.trsStatus !== "registered" || m.trsRef.trim().length > 0,
    (m) => checkDone(m, "trs"),
  ],
  [
    (m) => checkDone(m, "deed"),
    (m) => checkDone(m, "accounts"),
    (m) => validDate(m.reviewDate),
  ],
];

const PROGRESS_CHECKS: Record<Module, ((m: Matter) => boolean)[][]> = {
  Probate: PROBATE_CHECKS,
  LPA: LPA_CHECKS,
  Wills: WILLS_CHECKS,
  Accounts: ACCOUNTS_CHECKS,
  Trusts: TRUSTS_CHECKS,
};

export function stageProgress(m: Matter): StageProgress[] {
  const workflow = WORKFLOWS[m.module];
  const checks = PROGRESS_CHECKS[m.module];
  return workflow.stages.map((stage, index) => {
    const predicates = checks[index] ?? [];
    const total = predicates.length;
    const done = predicates.filter((predicate) => predicate(m)).length;
    const open = total - done;
    const state: StageProgress["state"] =
      done === 0 ? "not started" : done === total ? "complete" : "in progress";
    return { stageId: stage.id, name: stage.name, total, done, open, state };
  });
}
