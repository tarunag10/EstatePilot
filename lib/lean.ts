import type { Finding, Matter } from "./domain.ts";
import { approved, confirmedEvidence, findings, money, reconcile, totals, validDate } from "./domain.ts";
import { dueState, evidenceChecklist } from "./workspace.ts";

// LEAN operating standard record: Locate, Evidence, Assess, Next steps.
//
// The record is derived deterministically from the matter on the given date.
// It never mutates the matter, never invokes a model and never approves a
// matter. Every ref is an evidence id, finding id or key-date id taken from the
// matter or from findings(matter).

export type LeanStep = "Locate" | "Evidence" | "Assess" | "Next steps";
export type LeanState = "complete" | "open" | "blocked";

export type LeanEntry = {
  step: LeanStep;
  state: LeanState;
  summary: string;
  prompts: string[];
  facts: string[];
  refs: string[];
};

export type LeanRecord = {
  matterId: string;
  generatedFor: string;
  entries: LeanEntry[];
  complete: number;
  blocked: number;
  note: string;
};

const STEPS: LeanStep[] = ["Locate", "Evidence", "Assess", "Next steps"];

const LOCATE_EXACT = new Set([
  "matter-title",
  "people-dup",
  "death",
  "route",
  "applicant",
  "donor",
  "attorneys",
  "cp",
  "testator",
  "executor",
  "trustee",
  "grant-route",
  "grant-variant",
  "donor-attorney-conflict",
]);

const EVIDENCE_EXACT = new Set([
  "evidence-dup",
  "death-cert",
  "will-doc",
  "will-date",
  "pack",
  "assets",
  "asset-dup",
  "balances",
]);

const NEXT_EXACT = new Set([
  "grant-date",
  "reg",
  "trs-update",
  "will-execution",
  "will-execution-witness",
]);

function stepForFinding(finding: Finding): LeanStep {
  const id = finding.id;
  if (
    LOCATE_EXACT.has(id) ||
    /^(p-|address-|cp-conflict-|applicant-mismatch)/.test(id)
  )
    return "Locate";
  if (
    EVIDENCE_EXACT.has(id) ||
    /^(e-|value-|ev-|date-|ownership-|share-|valhist-|trust-asset-|ledger-|financial-overflow)/.test(
      id,
    )
  )
    return "Evidence";
  if (
    NEXT_EXACT.has(id) ||
    /^(deadline-|dist-|lp3-log-)/.test(id)
  )
    return "Next steps";
  return "Assess";
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.length > 0))];
}

function deadlinePhrase(state: ReturnType<typeof dueState>): string {
  switch (state.state) {
    case "done":
      return "done";
    case "overdue":
      return `overdue by ${state.days} day(s)`;
    case "today":
      return "due today";
    case "upcoming":
      return `due in ${state.days} day(s)`;
    default:
      return "date not valid";
  }
}

function residuePercent(m: Matter): string {
  const total = m.gifts
    .filter((g) => g.kind === "residue")
    .reduce((sum, g) => sum + (g.share ?? 0), 0);
  return String(Math.round(total * 100) / 100);
}

function locateFacts(m: Matter): string[] {
  const facts: string[] = [];
  facts.push(`Module: ${m.module}. ${m.title.trim() || "Untitled matter"} (${m.id}).`);
  if (m.module === "Probate") {
    facts.push(
      `Deceased: ${m.deceased.trim() || "not recorded"}; date of death: ${
        validDate(m.deathDate) ? m.deathDate : "not recorded"
      }.`,
    );
    facts.push(
      `Application route: ${m.probateRoute}; grant route: ${m.grantRoute}; administration stage: ${m.administrationStage}.`,
    );
  } else if (m.module === "LPA") {
    const donor = m.people.find((p) => p.role === "Donor");
    facts.push(
      `Donor: ${donor?.name.trim() || "not recorded"}; form: ${m.lpaType}; form version: ${
        m.formVersion.trim() || "not recorded"
      }.`,
    );
    facts.push(
      `Appointment method: ${m.appointmentMethod}; notification: ${m.notification}; registration: ${m.registration}.`,
    );
  } else if (m.module === "Wills") {
    const testator = m.people.find((p) => p.role === "Testator");
    facts.push(
      `Testator: ${testator?.name.trim() || "not recorded"}; revocation instruction: ${
        m.willInstructions.revocation
      }.`,
    );
    facts.push(`Gifts recorded: ${m.gifts.length}.`);
  } else if (m.module === "Accounts") {
    facts.push(
      `Opening cash: ${money(m.openingPence)}; statement closing cash: ${money(m.statementPence)}.`,
    );
    facts.push(`Ledger entries: ${m.ledger.length}.`);
  } else {
    facts.push(
      `Trust terms recorded: ${m.trustTerms.trim() ? "yes" : "no"}; beneficiary classes recorded: ${
        m.beneficiaryClasses.trim() ? "yes" : "no"
      }; TRS status: ${m.trsStatus}.`,
    );
  }
  facts.push(
    `People: ${m.people.length}; evidence records: ${m.evidence.length}; key dates: ${m.deadlines.length}.`,
  );
  return facts;
}

function evidenceFacts(m: Matter): string[] {
  const confirmed = m.evidence.filter((e) => confirmedEvidence(e)).length;
  const unconfirmed = m.evidence.length - confirmed;
  const facts: string[] = [
    `Evidence records: ${m.evidence.length} total; ${confirmed} confirmed; ${unconfirmed} unconfirmed.`,
  ];
  for (const e of m.evidence) {
    facts.push(
      `${e.id}: ${e.title.trim() || "Untitled"} (${e.kind.trim() || "unclassified"}), dated ${
        validDate(e.date) ? e.date : "not recorded"
      }, ${confirmedEvidence(e) ? "confirmed" : "not confirmed"}.`,
    );
  }
  const missing = evidenceChecklist(m)
    .filter((item) => item.required && !item.present)
    .map((item) => item.kind);
  facts.push(`Required evidence not present: ${missing.length ? missing.join(", ") : "none"}.`);
  if (m.module === "Probate" || m.module === "Trusts") {
    facts.push(
      `Recorded assets and liabilities: ${m.assets.length}; unknown values: ${totals(m).unknown}.`,
    );
  }
  return facts;
}

function assessFacts(m: Matter, blockerCount: number, reviewCount: number, findingCount: number): string[] {
  const facts: string[] = [
    `Findings: ${blockerCount} blocker(s), ${reviewCount} review item(s).`,
  ];
  if (blockerCount > 0) {
    facts.push(`Approval gate: blocked by ${blockerCount} blocker finding(s).`);
  } else if (findingCount > 0) {
    facts.push("Approval gate: review items remain for practitioner judgement.");
  } else {
    facts.push("Approval gate: no findings recorded; practitioner review and approval are still required.");
  }
  facts.push(
    `Approval status: ${
      approved(m) ? "a practitioner approval is recorded for the current revision" : "no approval recorded for the current revision"
    }.`,
  );
  if (m.module === "Probate") {
    const t = totals(m);
    facts.push(
      `Recorded assets ${money(t.assetPence)}; debts ${money(t.debtPence)}; net ${money(t.netPence)}; unknown values ${t.unknown}.`,
    );
    facts.push(`Inheritance Tax reporting route: ${m.taxRoute}; HMRC reference: ${m.hmrcCode.trim() || "not recorded"}.`);
  } else if (m.module === "LPA") {
    const pagesDone = m.pages.filter((p) => p.done).length;
    facts.push(
      `Signatures recorded: ${m.signers.length}; sections confirmed: ${pagesDone}/${m.pages.length}; notification: ${m.notification}.`,
    );
  } else if (m.module === "Wills") {
    facts.push(`Gifts recorded: ${m.gifts.length}; residue shares total ${residuePercent(m)}%.`);
  } else if (m.module === "Accounts") {
    const r = reconcile(m);
    facts.push(
      `Book balance ${money(r.balance)}; statement ${money(m.statementPence)}; difference ${money(r.difference)}; unknown transactions ${r.unknownTransactions}.`,
    );
  } else {
    facts.push(`Trust assets recorded: ${m.assets.length}; TRS status: ${m.trsStatus}.`);
  }
  return facts;
}

function nextStepsFacts(m: Matter, today: string): string[] {
  const facts: string[] = [];
  let overdue = 0;
  let dueToday = 0;
  let upcoming = 0;
  let done = 0;
  let invalid = 0;
  for (const d of m.deadlines) {
    const state = dueState(d.dueDate, today, d.done);
    if (state.state === "overdue") overdue += 1;
    else if (state.state === "today") dueToday += 1;
    else if (state.state === "upcoming") upcoming += 1;
    else if (state.state === "done") done += 1;
    else invalid += 1;
    facts.push(
      `${d.id}: ${d.title.trim() || "Untitled"} due ${
        validDate(d.dueDate) ? d.dueDate : "not recorded"
      } (${deadlinePhrase(state)}).`,
    );
  }
  if (!m.deadlines.length) facts.push("No key dates recorded.");
  facts.push(
    `Key dates: ${m.deadlines.length}; overdue ${overdue}; due today ${dueToday}; upcoming ${upcoming}; done ${done}; invalid ${invalid}.`,
  );
  if (overdue > 0) facts.push("Overdue key date(s) require immediate practitioner attention.");
  if (m.module === "Probate") {
    facts.push(
      `Grant date: ${validDate(m.grantDate) ? m.grantDate : "not recorded"}; distribution entries: ${m.distributions.length}.`,
    );
  } else if (m.module === "LPA") {
    facts.push(
      `Registration: ${m.registration}; reference: ${m.registrationRef.trim() || "not recorded"}; LP3 notifications logged: ${m.lp3Log.length}.`,
    );
  } else if (m.module === "Trusts") {
    facts.push(
      `TRS status: ${m.trsStatus}; next review: ${validDate(m.reviewDate) ? m.reviewDate : "not recorded"}.`,
    );
  } else if (m.module === "Wills") {
    facts.push(
      `Execution date: ${
        validDate(m.willInstructions.executionDate) ? m.willInstructions.executionDate : "not recorded"
      }.`,
    );
  } else {
    facts.push(`Reserve: ${m.reservePence === null ? "not recorded" : money(m.reservePence)}.`);
  }
  return facts;
}

const PROMPTS: Record<LeanStep, string[]> = {
  Locate: [
    "Who is the client, who are the parties, and what is the scope of the engagement?",
    "Are the key dates and application route confirmed from primary documents?",
    "Is every person's role, address and authority recorded?",
  ],
  Evidence: [
    "Does every recorded fact have confirmed, dated evidence linked to it?",
    "Is any required evidence missing, unconfirmed or inconsistent with the matter record?",
    "Do the excerpts support the recorded values and dates?",
  ],
  Assess: [
    "Do the recorded facts support the practitioner's conclusion on route, tax and entitlement?",
    "Have capacity, validity, tax and conflicts been reviewed independently?",
    "Are all blocker findings resolved before any approval decision?",
  ],
  "Next steps": [
    "What is the next action, who owns it, and by what date?",
    "Are any statutory or internal deadlines overdue or at risk?",
    "What review or approval step is required before the matter can progress?",
  ],
};

export function buildLeanRecord(m: Matter, today: string): LeanRecord {
  const allFindings = findings(m);
  const blockers = allFindings.filter((f) => f.level === "blocker");
  const reviewItems = allFindings.filter((f) => f.level === "review");
  const byStep = new Map<LeanStep, Finding[]>(STEPS.map((step) => [step, []]));
  for (const finding of allFindings) byStep.get(stepForFinding(finding))!.push(finding);

  const confirmedCount = m.evidence.filter((e) => confirmedEvidence(e)).length;

  const baseComplete: Record<Exclude<LeanStep, "Assess">, boolean> = {
    Locate:
      m.title.trim().length > 0 &&
      (m.module === "Accounts" || m.people.length > 0) &&
      (m.module !== "Probate" || (m.deceased.trim().length > 0 && validDate(m.deathDate))),
    Evidence: m.evidence.length > 0,
    "Next steps": m.deadlines.length > 0 && m.deadlines.every((d) => d.done),
  };

  const entries: LeanEntry[] = STEPS.map((step) => {
    const assigned = byStep.get(step) ?? [];
    const assignedBlockers = assigned.filter((f) => f.level === "blocker").length;

    let state: LeanState;
    if (step === "Assess") {
      state = blockers.length > 0 ? "blocked" : allFindings.length > 0 ? "open" : "complete";
    } else {
      const base = baseComplete[step];
      state = assignedBlockers > 0 ? "blocked" : assigned.length > 0 || !base ? "open" : "complete";
    }

    let summary: string;
    if (step === "Locate") {
      summary =
        state === "blocked"
          ? `Locate blocked: ${assignedBlockers} blocker finding(s) affect the matter scope or parties.`
          : state === "open"
            ? `Locate open: ${assigned.length} finding(s) or missing core details require review.`
            : "Locate complete: matter, parties and scope recorded; no findings assigned to this step.";
    } else if (step === "Evidence") {
      summary =
        state === "blocked"
          ? `Evidence blocked: ${assignedBlockers} blocker finding(s) affect the evidence record.`
          : state === "open"
            ? `Evidence open: ${assigned.length} finding(s) or missing evidence records require review.`
            : `Evidence complete: ${m.evidence.length} record(s), ${confirmedCount} confirmed; no findings assigned to this step.`;
    } else if (step === "Assess") {
      summary =
        state === "blocked"
          ? `Assess blocked: ${blockers.length} blocker finding(s) remain; the matter is not ready for approval.`
          : state === "open"
            ? `Assess open: ${reviewItems.length} review item(s) remain for practitioner judgement.`
            : "Assess complete on recorded facts: no findings; practitioner approval is still required.";
    } else {
      summary =
        state === "blocked"
          ? `Next steps blocked: ${assignedBlockers} blocker finding(s) affect outstanding actions.`
          : state === "open"
            ? m.deadlines.length
              ? `Next steps open: ${m.deadlines.length} key date(s) recorded, ${
                  m.deadlines.filter((d) => !d.done).length
                } open; ${assigned.length} finding(s) assigned.`
              : "Next steps open: no key dates recorded; next actions require review."
            : `Next steps complete: ${m.deadlines.length} key date(s) recorded and done; no findings assigned to this step.`;
    }

    let facts: string[];
    let refs: string[];
    if (step === "Locate") {
      facts = locateFacts(m);
      refs = unique(assigned.map((f) => f.id));
    } else if (step === "Evidence") {
      facts = evidenceFacts(m);
      refs = unique([...m.evidence.map((e) => e.id), ...assigned.map((f) => f.id)]);
    } else if (step === "Assess") {
      facts = assessFacts(m, blockers.length, reviewItems.length, allFindings.length);
      refs = unique(allFindings.map((f) => f.id));
    } else {
      facts = nextStepsFacts(m, today);
      refs = unique([...m.deadlines.map((d) => d.id), ...assigned.map((f) => f.id)]);
    }

    return { step, state, summary, prompts: [...PROMPTS[step]], facts, refs };
  });

  const complete = entries.filter((entry) => entry.state === "complete").length;
  const blocked = entries.filter((entry) => entry.state === "blocked").length;
  const note =
    blockers.length > 0
      ? `Draft LEAN operating standard record generated for review. ${blockers.length} blocker finding(s) remain: the matter is not ready for approval.`
      : allFindings.length > 0
        ? `Draft LEAN operating standard record generated for review. No blocker findings recorded; ${reviewItems.length} review item(s) remain open.`
        : "Draft LEAN operating standard record generated for review. No findings recorded on the current facts; practitioner review and approval are still required.";

  return {
    matterId: m.id,
    generatedFor: today,
    entries,
    complete,
    blocked,
    note,
  };
}

export function leanToText(record: LeanRecord): string {
  const lines: string[] = [
    "ESTATEPILOT | LEAN OPERATING STANDARD RECORD — DRAFT, REQUIRES REVIEW",
    `Matter: ${record.matterId}`,
    `Generated for: ${record.generatedFor}`,
    `Entries complete: ${record.complete} | Entries blocked: ${record.blocked}`,
    "",
  ];
  for (const entry of record.entries) {
    lines.push(`[${entry.step}] ${entry.state}`);
    lines.push(`Summary: ${entry.summary}`);
    lines.push("Prompts:");
    for (const prompt of entry.prompts) lines.push(`- ${prompt}`);
    lines.push("Facts:");
    for (const fact of entry.facts) lines.push(`- ${fact}`);
    lines.push(`Refs: ${entry.refs.length ? entry.refs.join(", ") : "none"}`);
    lines.push("");
  }
  lines.push(`Note: ${record.note}`);
  lines.push("This record is a draft for practitioner review and is not legal, tax or capacity advice.");
  return lines.join("\n");
}

export function leanToMarkdown(record: LeanRecord): string {
  const lines: string[] = [
    "# LEAN operating standard record — DRAFT, REQUIRES REVIEW",
    "",
    "> **Draft — requires review.** Generated from the recorded matter data. Not legal, tax or capacity advice and not an approval.",
    "",
    `- **Matter:** ${record.matterId}`,
    `- **Generated for:** ${record.generatedFor}`,
    `- **Entries complete:** ${record.complete}`,
    `- **Entries blocked:** ${record.blocked}`,
    "",
  ];
  for (const entry of record.entries) {
    lines.push(`## ${entry.step} — ${entry.state}`);
    lines.push("");
    lines.push(`**Summary:** ${entry.summary}`);
    lines.push("");
    lines.push("**Prompts**");
    lines.push("");
    for (const prompt of entry.prompts) lines.push(`- ${prompt}`);
    lines.push("");
    lines.push("**Facts**");
    lines.push("");
    for (const fact of entry.facts) lines.push(`- ${fact}`);
    lines.push("");
    lines.push(`**Refs:** ${entry.refs.length ? entry.refs.join(", ") : "none"}`);
    lines.push("");
  }
  lines.push("---");
  lines.push("");
  lines.push(`**Note:** ${record.note}`);
  lines.push("");
  lines.push("This record is a draft for practitioner review and is not legal, tax or capacity advice.");
  return lines.join("\n");
}
