import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {fixtures} from "../lib/fixtures.ts";
import {buildCoverSheet,buildReport,exportCoverSheet,exportReport,reportTitle} from "../lib/report.ts";
import {exportCoverSheetDocx,exportReportDocx,REPORT_DOCX_MIME} from "../lib/report-docx.ts";
import { money, reconcile } from "../lib/domain.ts";
test("draft report covers every module and is self-contained",()=>{
  for(const m of fixtures) {
    const html=exportReport(m);
    for(const s of [reportTitle(m),m.id,"Fictional demonstration","Evidence register","Readiness findings","Review history","Content-Security-Policy"]) assert.ok(html.includes(s),s);
    assert.ok(!html.includes("<script"));
  }
});
test("report HTML escapes user fields; money remains exact",()=>{
  const m=structuredClone(fixtures.find(m=>m.id==="EP-006")!);
  m.notes='<img src=x onerror="alert(1)"> & data'; m.ledger[0].pence=null;
  const html=exportReport(m);
  assert.ok(html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; data'));
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("Unknown"));
  assert.equal(reconcile(m).balance,null);
  assert.equal(money(Number.MAX_SAFE_INTEGER),"£90,071,992,547,409.91");
  assert.equal(money(-Number.MAX_SAFE_INTEGER),"-£90,071,992,547,409.91");
});
test("cover sheet and report documents include new module evidence safely",()=>{
  for(const m of fixtures){
    const cover=exportCoverSheet(m);
    for(const marker of ["Matter cover sheet",m.id,"Fictional demonstration","Readiness","Key dates","Content-Security-Policy"]) assert.ok(cover.includes(marker),marker);
    assert.ok(!cover.includes("<script"));
    const report=buildReport(m);
    assert.ok(report.sections.some(s=>s.heading==="Activity history"));
    assert.ok(buildCoverSheet(m).sections.length>=6);
  }
  const m=structuredClone(fixtures.find(x=>x.id==="EP-003")!);
  m.distributions.push({id:"d",beneficiary:"<b>Ben</b>",entitlement:"50%",status:"planned",note:""});
  m.assets[0].ownership="tenants in common";
  m.assets[0].sharePct=50;
  m.deadlines.push({id:"x",title:"<script>alert(1)</script>",dueDate:"2027-01-01",done:false,note:""});
  const html=exportReport(m);
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(!html.includes("<script"));
  assert.ok(html.includes("Distribution plan"));
});
test("real DOCX report and cover sheet packages contain the document content",async()=>{
  const dir=mkdtempSync(join(tmpdir(),"estatepilot-report-docx-"));
  try{
    const m=structuredClone(fixtures.find(x=>x.id==="EP-006")!);
    const report=join(dir,"report.docx"), cover=join(dir,"cover.docx");
    writeFileSync(report,new Uint8Array(await exportReportDocx(m)));
    writeFileSync(cover,new Uint8Array(await exportCoverSheetDocx(m)));
    assert.equal(REPORT_DOCX_MIME,"application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    for(const file of [report,cover]) execFileSync("unzip",["-t",file]);
    const reportXml=execFileSync("unzip",["-p",report,"word/document.xml"],{encoding:"utf8"});
    for(const marker of ["Draft estate cash accounts","Fictional demonstration","Readiness findings","Evidence register","Activity history"]) assert.ok(reportXml.includes(marker),marker);
    const coverXml=execFileSync("unzip",["-p",cover,"word/document.xml"],{encoding:"utf8"});
    for(const marker of ["Matter cover sheet","Readiness","Latest review"]) assert.ok(coverXml.includes(marker),marker);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
