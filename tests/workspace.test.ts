import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import { approve, approved, revise, findings } from "../lib/domain.ts";
import { portfolio, newPracticeMatter, sortedFindings, undoMatter, findingSection, reviewBrief } from "../lib/workspace.ts";
const get=(id:string)=>structuredClone(fixtures.find(m=>m.id===id)!);
test("portfolio counts derive from domain checks and sort blockers first",()=>{
  const rows=portfolio(fixtures);
  assert.equal(rows.length,8);
  const complex=rows.find(x=>x.matter.id==="EP-003")!;
  assert.equal(complex.blockers,findings(complex.matter).filter(f=>f.level==="blocker").length);
  assert.equal(sortedFindings(complex.matter)[0].level,"blocker");
});
test("blank practice matter has no previous client records, evidence or approval",()=>{
  const m=newPracticeMatter(get("EP-007"),"EP-009","Fictional test");
  assert.equal(m.lpaType,"LP1H");
  assert.equal(m.people.length,0);
  assert.equal(m.evidence.length,0);
  assert.equal(m.signers.length,0);
  assert.ok(m.pages.every(p=>!p.done&&!p.evidence));
  assert.ok(findings(m).length>0);
  assert.equal(approved(m),false);
});
test("undo restores record content as new revision without reviving approval",()=>{
  const approvedMatter=approve(get("EP-001"),"Demo","Review","2026-12-31");
  const edited=revise(approvedMatter,{notes:"changed"});
  const restored=undoMatter(edited,approvedMatter);
  assert.equal(restored.notes,approvedMatter.notes);
  assert.equal(restored.revision,edited.revision+1);
  assert.equal(approved(restored),false);
  assert.equal(restored.reviews.length,1);
  assert.throws(()=>undoMatter(edited,get("EP-003")));
});
test("finding navigates to relevant workflow and brief preserves provenance",()=>{
  const m=get("EP-003");
  assert.equal(findingSection(m,findings(m).find(f=>f.id==="value-property")!),"Inventory");
  assert.equal(findingSection(m,findings(m).find(f=>f.id==="tax")!),"Overview");
  const brief=reviewBrief(m);
  assert.match(brief,/FICTIONAL DEMONSTRATION/);
  assert.match(brief,/Missing or invalid valuation/);
  assert.match(brief,/£82,970\.00/);
  assert.match(brief,/Northbridge Bank valuation/);
  assert.match(brief,/https:\/\//);
});
