import type { Matter } from "./domain.ts";

// Illustrative drafting prompts only. Not a precedent or legal wording.
export type WillClause = {
  id: string;
  title: string;
  summary: string;
  wording: string;
  target: "additional" | "fallback" | "guardian";
  source: string;
};

export const WILL_CLAUSES: WillClause[] = [
  {
    id: "revocation",
    title: "Revocation of earlier wills",
    summary: "Confirms that earlier wills and codicils should be revoked.",
    wording: "I revoke all earlier wills and codicils made by me. [Confirm scope and any exception with the practitioner.]",
    target: "additional",
    source: "will",
  },
  {
    id: "guardian-appointment",
    title: "Guardian appointment",
    summary: "Records the proposed guardians and the children covered.",
    wording: "I appoint [proposed guardian] to be guardian of my minor children [names]. [Confirm parental responsibility, consent and conditions.]",
    target: "guardian",
    source: "will",
  },
  {
    id: "residue-equal",
    title: "Residuary shares equally",
    summary: "Drafts equal shares of the residue for named beneficiaries.",
    wording: "I give the residue of my estate in equal shares to [beneficiary names], subject to review of any substitution or contingency.",
    target: "additional",
    source: "will",
  },
  {
    id: "substitution",
    title: "Substitute beneficiaries",
    summary: "Records what should happen if a beneficiary dies before the testator.",
    wording: "If a beneficiary dies before me, that share is to pass to [substitute beneficiary]. [Confirm per stirpes or per capita wording.]",
    target: "fallback",
    source: "will",
  },
  {
    id: "trustee-powers",
    title: "Trustee powers (review)",
    summary: "Prompts review of administrative powers for any trusts in the will.",
    wording: "My trustees may exercise the administrative powers recorded in [source to be confirmed], subject to practitioner review and applicable law.",
    target: "additional",
    source: "will",
  },
  {
    id: "digital-assets",
    title: "Digital assets memorandum",
    summary: "Records instructions for online accounts and digital records.",
    wording: "My executors should review the separate memorandum of digital accounts and access arrangements, which is not part of this will.",
    target: "additional",
    source: "will",
  },
];

export function applyWillClause(instructions: Matter["willInstructions"], clause: WillClause): Matter["willInstructions"] {
  const existing = instructions[clause.target].trim();
  const added = clause.title + ": " + clause.wording;
  return { ...instructions, [clause.target]: existing ? existing + "\n\n" + added : added };
}
