import {test} from "node:test";
import assert from "node:assert/strict";
import {fixtures} from "../lib/fixtures.ts";
import {exportReport,reportTitle} from "../lib/report.ts";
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
