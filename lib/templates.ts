import type { Asset, Matter } from "./domain.ts";
import { draftLetter, findings, money, totals } from "./domain.ts";

export type LetterTemplate = { id: string; title: string; description: string };
export const LETTER_TEMPLATES: LetterTemplate[] = [
  { id: "valuation", title: "Valuation request", description: "Ask an asset holder to confirm a date-of-death value." },
  { id: "chaser", title: "Valuation chaser", description: "Follow up an outstanding valuation request." },
  { id: "documents", title: "Document request", description: "Ask for certificates, will records or statements." },
  { id: "lpa-notify", title: "LP3 notification reminder", description: "Prompt a person to notify about the LP3 process." },
  { id: "file-note", title: "Attendance / file note", description: "Record a fictional attendance or review note." },
  { id: "review-summary", title: "Review summary to supervisor", description: "Summarise readiness and outstanding findings." },
];

const head = (m: Matter, title: string) =>
  "DRAFT | FICTIONAL MATTER | " + title + "\n\nMatter: " + m.title + " (" + m.id + ")\nRevision: " + m.revision;

export function renderLetterTemplate(m: Matter, id: string, asset?: Asset): string {
  const firstAsset = asset ?? m.assets[0];
  switch (id) {
    case "valuation":
      if (firstAsset) return draftLetter(m, firstAsset);
      return head(m, "VALUATION REQUEST") + "\n\nDear Sir or Madam,\n\nPlease confirm the value of [asset] as at " + (m.deathDate || "[date of death]") + ", including any accrued amounts, liabilities and ownership information. Please tell us which documents you need to release this information.\n\nYours faithfully,\nPrivate client team";
    case "chaser":
      return head(m, "VALUATION CHASER") + "\n\nDear " + (firstAsset?.holder || "[holder]") + ",\n\nWe wrote to you about " + (firstAsset?.label || "[asset]") + " for the estate of " + (m.deceased || "[deceased]") + ". Our records show that the date-of-death valuation is still outstanding. Please provide an update by [follow-up date].\n\nYours faithfully,\nPrivate client team";
    case "documents": {
      const wanted = m.module === "Probate"
        ? ["the death certificate", "the original will and any codicils", "date-of-death valuations and statements"]
        : m.module === "LPA"
          ? ["the original signed LPA and all continuation sheets", "the LP3 notification records"]
          : m.module === "Accounts"
            ? ["bank statements", "receipts and payment records"]
            : m.module === "Trusts"
              ? ["the trust deed and any variations", "trustee appointment records"]
              : ["the latest instructions", "details of earlier wills"];
      return head(m, "DOCUMENT REQUEST") + "\n\nDear [recipient],\n\nTo progress the file we need to review:\n" + wanted.map(w => "- " + w).join("\n") + "\n\nPlease send copies or tell us where the originals are held. Do not send original documents by post unless agreed.\n\nYours faithfully,\nPrivate client team";
    }
    case "lpa-notify": {
      const person = m.people.find(p => p.role === "Person to notify")?.name || "[person to notify]";
      const donor = m.people.find(p => p.role === "Donor")?.name || "[donor]";
      return head(m, "LP3 NOTIFICATION REMINDER") + "\n\nDear " + person + ",\n\nThe recorded LPA for " + donor + " names you as a person to notify. Please review the LP3 notification guidance before the registration signature. This letter is a fictional reminder, not the official LP3 form.\n\nYours faithfully,\nPrivate client team";
    }
    case "file-note": {
      const blockers = findings(m).filter(f => f.level === "blocker");
      return head(m, "ATTENDANCE / FILE NOTE") + "\n\nDate: [date]\nPresent: [attendees]\n\nWe reviewed the fictional file and recorded revision " + m.revision + ". There are " + blockers.length + " outstanding blocker(s). " + (blockers.length ? "Open items include: " + blockers.slice(0, 3).map(b => b.title).join("; ") + "." : "No prototype blockers are recorded.") + "\n\nNext steps: [actions and owner]\n\nDrafted by: [author]";
    }
    case "review-summary": {
      const t = totals(m);
      const blockers = findings(m).filter(f => f.level === "blocker");
      return head(m, "REVIEW SUMMARY") + "\n\nStatus: " + (blockers.length ? blockers.length + " outstanding blocker(s)" : "No prototype blockers; practitioner review still required.") + "\n" + (m.module === "Probate" || m.module === "Trusts" ? "Recorded net figure: " + money(t.netPence) + " (not a tax or grant valuation).\n" : "") + "\nOutstanding items:\n" + (blockers.length ? blockers.map((b, i) => (i + 1) + ". " + b.title + " — " + b.detail).join("\n") : "None recorded.") + "\n\nFor supervisor review. This is a fictional demonstration only.";
    }
    default:
      return head(m, "CORRESPONDENCE DRAFT") + "\n\nDear Sir or Madam,\n\n[Body to be drafted].\n\nYours faithfully,\nPrivate client team";
  }
}
