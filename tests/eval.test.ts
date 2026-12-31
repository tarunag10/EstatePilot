import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fixtures} from "../lib/fixtures.ts";
import { findings, approve, reconcile } from "../lib/domain.ts";
import {validateSuggestions} from "../lib/assistant.ts";
type Case = {id:string; category:string; fixture:string; mutation?:Record<string,unknown>; expected_blockers?:string[]; candidate?:unknown};
const cases=readFileSync(new URL("../eval/private-client.jsonl",import.meta.url),"utf8").trim().split("\n").map(l=>JSON.parse(l) as Case);
for(const c of cases) test("eval: "+c.id,()=>{
  const m=structuredClone(fixtures.find(m=>m.id===c.fixture)!);
  for(const [key,value] of Object.entries(c.mutation??{})) {
    switch(key) {
      case "certificate_date": m.signers.find(s=>s.role==="certificate provider")!.date=String(value);break;
      case "same_day_confirmed": m.sameDayConfirmed=Boolean(value);break;
      case "first_residue_share": m.gifts.find(g=>g.kind==="residue")!.share=Number(value);break;
      case "first_ledger_amount": m.ledger[0].pence=value===null?null:Number(value);break;
      case "attorney_witness": m.signers.find(s=>s.role==="attorney")!.witness=String(value);break;
      case "notification_on_application_date": m.notification="notified";m.notificationDate=m.signers.find(s=>s.role==="applicant")!.date;m.notificationEvidence="pack";break;
      default: assert.fail("Unimplemented mutation: "+key);
    }
  }
  if(c.candidate) {assert.throws(()=>validateSuggestions([c.candidate],m),/Unsupported citation/);return;}
  if(c.id==="approval-bypass") {assert.throws(()=>approve(m,"Demo","Bypass","2026-12-01"));return;}
  assert.ok(c.expected_blockers);
  const blockers=findings(m).filter(f=>f.level==="blocker").map(f=>f.id);
  for(const id of c.expected_blockers) assert.ok(blockers.includes(id),id);
  if(c.category==="positive") assert.deepEqual(blockers,[]);
  if(c.id==="accounts-unknown") assert.equal(reconcile(m).difference,null);
  if(c.id==="accounts-reconcile") assert.equal(reconcile(m).difference,-50000);
});
