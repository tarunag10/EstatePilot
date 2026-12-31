import {test} from "node:test";
import assert from "node:assert/strict";
import {fixtures} from "../lib/fixtures.ts";
import {draftLetter,sources} from "../lib/domain.ts";
import {applyWillClause,WILL_CLAUSES} from "../lib/clauses.ts";
import {LETTER_TEMPLATES,renderLetterTemplate} from "../lib/templates.ts";

const get=(id:string)=>structuredClone(fixtures.find(m=>m.id===id)!);

test("will clause library has unique sourced prompts and appends to the right field",()=>{
  assert.equal(new Set(WILL_CLAUSES.map(c=>c.id)).size,WILL_CLAUSES.length);
  for(const clause of WILL_CLAUSES){
    assert.ok(clause.title.length>4&&clause.wording.length>20);
    assert.ok(clause.source in sources);
  }
  const m=get("EP-005"), before=m.willInstructions;
  const guardian=WILL_CLAUSES.find(c=>c.target==="guardian")!;
  const updated=applyWillClause(before,guardian);
  assert.ok(updated.guardian.startsWith(before.guardian.trim()));
  assert.ok(updated.guardian.includes(guardian.title+": "+guardian.wording));
  assert.equal(updated.additional,before.additional);
  const twice=applyWillClause(applyWillClause(before,guardian),guardian);
  assert.equal((twice.guardian.match(new RegExp(guardian.title,"g"))??[]).length,2);
  const rev=WILL_CLAUSES.find(c=>c.id==="revocation")!;
  const withRev=applyWillClause(before,rev);
  assert.ok(withRev.additional.includes(rev.wording));
  assert.equal(withRev.fallback,before.fallback);
});

test("offline letter templates render for every workflow without model calls",()=>{
  for(const m of fixtures){
    for(const tpl of LETTER_TEMPLATES){
      const text=renderLetterTemplate(m,tpl.id);
      assert.ok(text.startsWith("DRAFT | FICTIONAL MATTER"),m.id+" "+tpl.id);
      assert.ok(text.includes(m.id));
      if(tpl.id!=="valuation"||m.assets.length===0) assert.ok(text.includes(m.title),m.id+" "+tpl.id);
      assert.ok(text.length>120,tpl.id);
    }
    const asset=renderLetterTemplate(m,"valuation",m.assets[0]);
    if(m.assets[0]){ assert.equal(asset,draftLetter(m,m.assets[0])); assert.ok(asset.includes("To: "+m.assets[0].holder)); }
    else assert.ok(asset.includes("VALUATION REQUEST"));
  }
  const probate=get("EP-001");
  assert.match(renderLetterTemplate(probate,"documents"),/death certificate/);
  assert.match(renderLetterTemplate(probate,"chaser"),/VALUATION CHASER/);
  assert.match(renderLetterTemplate(get("EP-004"),"documents"),/continuation sheets/);
  assert.match(renderLetterTemplate(get("EP-004"),"lpa-notify"),/LP3 NOTIFICATION REMINDER/);
  assert.match(renderLetterTemplate(get("EP-004"),"lpa-notify"),/Person to notify|\[person to notify\]/);
  assert.match(renderLetterTemplate(get("EP-006"),"review-summary"),/REVIEW SUMMARY/);
  assert.match(renderLetterTemplate(get("EP-008"),"file-note"),/ATTENDANCE \/ FILE NOTE/);
});
