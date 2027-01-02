import {test} from "node:test";
import assert from "node:assert/strict";
import {fixtures} from "../lib/fixtures.ts";
import {buildWill, exportWillHtml} from "../lib/will.ts";
import {exportWillDocx,DOCX_MIME} from "../lib/will-docx.ts";
import {findings,revise} from "../lib/domain.ts";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";

const will=()=>structuredClone(fixtures.find(m=>m.module==="Wills")!);
test("will is built from actual instructions with named appointments, gifts and separate notes",()=>{
  const m=will(), doc=buildWill(m), html=exportWillHtml(m);
  assert.equal(doc.title,"Last Will and Testament");
  for(const expected of ["Nora Lake","Finn Lake","Luca Lake","Ava Lake","Harbour at Dusk","50%","Revocation","Witness 1","Witness 2","Drafting notes","DO NOT SIGN"]) assert.ok(html.includes(expected),expected);
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(!html.includes("undefined"));
});
test("edited instructions and missing data are visible and escaped; never silently resolve a missing gift",()=>{
  const m=will();m.gifts[0].instruction='<img src=x onerror="alert(1)">';m.gifts[0].beneficiary="missing";m.gifts[1].share=null;
  m.willInstructions.revocation="unreviewed";
  const html=exportWillHtml(m);
  assert.ok(html.includes("&lt;img"));
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("[beneficiary to be confirmed]"));
  assert.ok(html.includes("[Share to be confirmed]"));
  assert.ok(findings(m).some(f=>f.id==="will-revocation"));
  assert.ok(findings(m).some(f=>f.id==="residue"));
});
test("real DOCX is a valid Office Open XML package and contains the same content",async()=>{
  const dir=mkdtempSync(join(tmpdir(),"estatepilot-docx-"));
  try{
    const m=will(), file=join(dir,"sample.docx");
    writeFileSync(file,new Uint8Array(await exportWillDocx(m)));
    assert.equal(DOCX_MIME,"application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    execFileSync("unzip",["-t",file]);
    const xml=execFileSync("unzip",["-p",file,"word/document.xml"],{encoding:"utf8"});
    for(const val of ["Last Will and Testament","Nora Lake","Harbour at Dusk","50%","Witness 1","Witness 2","DO NOT SIGN","Drafting notes"]) assert.ok(xml.includes(val),val);
    assert.ok(execFileSync("unzip",["-p",file,"[Content_Types].xml".replaceAll("[","\\[").replaceAll("]","\\]")],{encoding:"utf8"}).includes("wordprocessingml.document.main+xml"));
  }finally{rmSync(dir,{recursive:true,force:true});}
});
test("trust gifts, conditions and substitutes appear in the draft; execution conflict is flagged",()=>{
  const m=will();
  m.gifts.push({id:"g4",beneficiary:"b1",kind:"trust",instruction:"my share portfolio",share:null,condition:"held for the grandchildren",substitute:"the other child"});
  m.willInstructions.executionDate="2026-12-01";
  m.willInstructions.witness1="Luca Lake";
  m.willInstructions.witness2="Ava Lake";
  const html=exportWillHtml(m);
  assert.ok(html.includes("on trust subject to: held for the grandchildren"));
  assert.ok(html.includes("If this gift fails, it is replaced by: the other child"));
  assert.ok(findings(m).some(f=>f.id==="will-execution-witness"));
  m.willInstructions.witness1="Friend One";
  m.willInstructions.witness2="Friend Two";
  assert.ok(!findings(m).some(f=>f.id==="will-execution"));
});
test("will instructions reopen review and beneficiary witness conflict is flagged",()=>{
  const m=will();m.checks=m.checks.map(c=>({...c,done:true}));
  const next=revise(m,{willInstructions:{...m.willInstructions,fallback:"Changed instructions"}});
  assert.ok(next.checks.every(c=>!c.done));
  next.people.push({...next.people.find(p=>p.role==="Beneficiary")!,id:"witness",role:"Witness"});
  assert.ok(findings(next).some(f=>f.id==="will-witness-witness"));
});
