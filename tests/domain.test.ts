import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import {
  findings,
  totals,
  reconcile,
  parsePence,
  validDate,
  approve,
  approved,
  revise,
  exportMatter,
  ledgerCsv,
  draftLetter,
  sumPence,
  reopen,
  historyCsv,
  assetsCsv,
  evidenceCsv,
  reviewsCsv,
  chaserLetters,
} from "../lib/domain.ts";
import {
  validateSuggestions,
  offlineAssist,
  providerAssist,
} from "../lib/assistant.ts";
const get = (id: string) => structuredClone(fixtures.find((m) => m.id === id)!);
const ids = (id: string) => findings(get(id)).map((f) => f.id);
test("exact pence parser rejects negative, fractions, exponent, overflow", () => {
  assert.equal(parsePence("0.29"), 29);
  assert.equal(parsePence("1"), 100);
  for (const v of ["-1", "1.001", "1e3", "NaN", "", "99999999999"])
    assert.equal(parsePence(v), null);
});
test("calendar dates reject impossible leap date", () => {
  assert.equal(validDate("2024-02-29"), true);
  assert.equal(validDate("2026-02-29"), false);
  assert.equal(validDate("2026-02-31"), false);
});
test("testate totals don't claim tax or grant value", () => {
  assert.deepEqual(totals(get("EP-001")), {
    assetPence: 8425000,
    debtPence: 128000,
    netPence: 8297000,
    unknown: 0,
  });
  assert.equal(
    findings(get("EP-001")).filter((x) => x.level === "blocker").length,
    0,
  );
});
test("intestate route requires practitioner review", () =>
  assert.ok(ids("EP-002").includes("intestacy")));
test("property missing valuation, ownership and tax not ready", () => {
  const f = ids("EP-003");
  for (const id of [
    "value-property",
    "ev-property",
    "date-property",
    "ownership-property",
    "tax",
  ])
    assert.ok(f.includes(id), id);
  assert.equal(totals(get("EP-003")).unknown, 1);
});
test("joint asset is not automatically split; advisory review", () => {
  const m = get("EP-001");
  m.assets[0].ownership = "joint tenants";
  assert.equal(
    findings(m).find((f) => f.id === "joint-bank-a")?.level,
    "review",
  );
  assert.equal(totals(m).assetPence, 8425000);
});
test("unlinked evidence blocks readiness and is not invented", () => {
  const m = get("EP-001");
  m.evidence = m.evidence.filter((e) => e.id !== "bank");
  assert.deepEqual(findings(m).find((f) => f.id === "ev-bank-a")?.refs, []);
});
test("duplicate asset and date mismatch", () => {
  const m = get("EP-001");
  m.assets.push({ ...m.assets[0], id: "duplicate", date: "2026-10-13" });
  const f = findings(m).map((x) => x.id);
  assert.ok(f.includes("asset-dup"));
  assert.ok(f.includes("date-duplicate"));
});
test("full account requires HMRC reference", () => {
  const m = get("EP-001");
  m.taxRoute = "full account (reviewed)";
  assert.ok(findings(m).some((f) => f.id === "hmrc"));
});
test("LPA incorrect order and missing witness, linked evidence", () => {
  const f = findings(get("EP-004"));
  assert.ok(f.some((x) => x.id === "order-d-c" && x.refs.includes("pack")));
  assert.ok(f.some((x) => x.id === "witness-a"));
  assert.ok(f.some((x) => x.id === "page-p5"));
});
test("LP1H positive and section 5 missing", () => {
  const m = get("EP-007");
  assert.equal(findings(m).length, 0);
  m.signers = m.signers.filter((s) => s.role !== "section 5");
  assert.ok(findings(m).some((f) => f.id === "s5"));
});
test("same day ambiguous until practitioner verifies sequence", () => {
  const m = get("EP-007");
  m.signers.find((s) => s.role === "certificate provider")!.date = "2026-11-04";
  assert.ok(findings(m).some((x) => x.id === "same-d-c"));
  m.sameDayConfirmed = true;
  assert.ok(!findings(m).some((x) => x.id === "same-d-c"));
});
test("signature name conflict and witness conflict", () => {
  const m = get("EP-007");
  m.signers.find((s) => s.role === "donor")!.name = "Mismatched";
  m.signers.find((s) => s.role === "donor")!.witness = "Lea Fen";
  const f = findings(m).map((x) => x.id);
  assert.ok(f.includes("party-d"));
  assert.ok(f.includes("donor-witness-d"));
});
test("approval cannot bypass findings", () => {
  assert.throws(
    () => approve(get("EP-003"), "Demo", "Reviewed", "2026-12-01"),
    /Resolve blockers/,
  );
});
test("approval invalidated by revision and history remains", () => {
  let m = get("EP-001");
  assert.equal(approved(m), false);
  m = approve(m, "Demo", "Independent review", "2026-12-01");
  assert.equal(approved(m), true);
  m = revise(m, { notes: "Changed" });
  assert.equal(approved(m), false);
  assert.equal(m.reviews.length, 1);
});
test("accounts discrepancy and correction", () => {
  const m = get("EP-006");
  assert.equal(reconcile(m).balance, 1000000);
  assert.equal(reconcile(m).difference, -50000);
  assert.ok(findings(m).some((f) => f.id === "reconcile"));
  m.statementPence = 1000000;
  assert.ok(!findings(m).some((f) => f.id === "reconcile"));
});
test("wills shares do not add up", () => {
  const m = get("EP-005");
  m.gifts[1].share = 25;
  assert.ok(findings(m).some((f) => f.id === "residue"));
});
test("exports preserve fictional status, revision and source refs", () => {
  const m = get("EP-003");
  const e = JSON.parse(exportMatter(m));
  assert.equal(e.fictional, true);
  assert.equal(e.matter.assets[0].evidence, "bank");
  assert.equal(e.approved, false);
  assert.match(draftLetter(m, m.assets[0]), /DRAFT.*FICTIONAL/);
  assert.match(draftLetter(m, m.assets[0]), /2026-10-12/);
});
test("CSV escaping and formula injection prefix", () => {
  const m = get("EP-006");
  m.ledger[0].description = '=HYPERLINK("test")';
  assert.match(ledgerCsv(m), /"'=HYPERLINK\(""test""\)"/);
});
test("offline assistance cites supplied exact extracts", () => {
  const m = get("EP-003");
  const s = offlineAssist(m);
  assert.ok(s.length);
  assert.deepEqual(validateSuggestions(s, m), s);
});
test("AI rejects fabricated evidence and prohibited assurance", () => {
  const m = get("EP-003");
  for (const s of [
    {
      kind: "extraction",
      text: "Value confirmed",
      citations: [{ id: "missing", quote: "£50" }],
    },
    {
      kind: "summary",
      text: "Legally valid",
      citations: [{ id: "bank", quote: "£84,250" }],
    },
    {
      kind: "summary",
      text: "Value confirmed",
      citations: [{ id: "bank", quote: "£84,251" }],
    },
  ])
    assert.throws(() => validateSuggestions([s], m));
});
test("provider refuses insecure remote URLs without request", async () =>
  assert.rejects(
    providerAssist(get("EP-003"), {
      baseUrl: "http://example.com/v1",
      apiKey: "dummy",
      model: "dummy",
    }),
    /HTTPS/,
  ));
test("notification must predate application and have evidence", () => {
  const m = get("EP-007");
  m.notification = "notified";
  assert.ok(findings(m).some((f) => f.id === "notification-evidence"));
  m.notificationDate = "2026-11-09";
  m.notificationEvidence = "pack";
  assert.ok(findings(m).some((f) => f.id === "notification-order"));
  m.notificationDate = "2026-11-07";
  assert.ok(!findings(m).some((f) => f.id.startsWith("notification-")));
});
test("evidence links on signing finding are unique", () => {
  const f = findings(get("EP-004")).find((f) => f.id === "order-d-c")!;
  assert.deepEqual(f.refs, ["pack"]);
});
test("configured adapter accepts exact evidence with mock transport; no live provider", async (t) => {
  const m = get("EP-003");
  let requested = false;
  t.mock.method(
    globalThis,
    "fetch",
    async (url: unknown, options: RequestInit) => {
      requested = true;
      assert.equal(url, "https://example.test/v1/chat/completions");
      assert.equal(options.redirect, "error");
      const payload = JSON.parse(String(options.body));
      assert.equal(payload.model, "fictional-model");
      assert.ok(!String(options.body).includes("Mabel Rowan"));
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify([
                  {
                    kind: "summary",
                    text: "Recorded bank balance",
                    citations: [{ id: "bank", quote: "£84,250" }],
                  },
                ]),
              },
            },
          ],
        }),
        { status: 200 },
      );
    },
  );
  const result = await providerAssist(m, {
    baseUrl: "https://example.test/v1",
    apiKey: "test-key-not-real",
    model: "fictional-model",
  });
  assert.ok(requested);
  assert.equal(result[0].citations[0].id, "bank");
});

test("signing confirmation is invalidated by evidence, person or signature changes", () => {
  const m = get("EP-007");
  m.sameDayConfirmed = true;
  assert.equal(revise(m, {notes:"Unrelated note"}).sameDayConfirmed, true);
  for (const patch of [{signers:m.signers}, {people:m.people}, {evidence:m.evidence}])
    assert.equal(revise(m, patch).sameDayConfirmed, false);
  const changed = revise(m, {lpaType:"LP1F"});
  assert.equal(changed.sameDayConfirmed, false);
  assert.ok(changed.pages.every(p => !p.done));
  assert.ok(changed.checks.every(c => !c.done));
});
test("orphan attorney signatures and missing section groups are detected", () => {
  const m=get("EP-007");
  m.signers.push({...m.signers.find(s=>s.role==="attorney")!, id:"extra", name:"Unrecorded attorney"});
  m.pages=m.pages.filter(p=>p.id!=="p9");
  const issues=findings(m).map(f=>f.id);
  assert.ok(issues.includes("party-extra"));
  assert.ok(issues.includes("page-register"));
});
test("source replacement invalidates earlier linked checkpoint; probate inputs require tax re-review",()=>{
  const m=get("EP-001");
  const evidence=m.evidence.map(e=>e.id==="review"?{...e,excerpt:"New fictional extract",confirmed:false}:e);
  const changed=revise(m,{evidence});
  assert.equal(changed.taxRoute,"unreviewed");
  assert.ok(changed.checks.filter(c=>c.evidence==="review").every(c=>!c.done));
  const reconfirmed=revise(changed,{evidence:changed.evidence.map(e=>({...e,confirmed:true}))});
  assert.ok(reconfirmed.checks.filter(c=>c.evidence==="review").every(c=>!c.done));
  assert.equal(revise(m,{assets:m.assets}).taxRoute,"unreviewed");
});

test("unknown balances and transactions cannot yield a false reconciled balance", () => {
  const m = get("EP-006");
  m.statementPence = 1000000;
  assert.equal(reconcile(m).difference, 0);
  m.ledger[0].pence = null;
  assert.equal(reconcile(m).realisations, null);
  assert.equal(reconcile(m).balance, null);
  assert.equal(reconcile(m).difference, null);
  assert.ok(findings(m).some(f=>f.id==="reconcile-incomplete"));
  assert.match(ledgerCsv(m), /"realisation","2026-11-15","","ledger"/);
  m.ledger[0].pence = 0;
  assert.equal(reconcile(m).realisations, 0);
  assert.notEqual(reconcile(m).balance, null);
  m.openingPence = null;
  assert.equal(reconcile(m).balance, null);
});
test("conflicting LPA witnesses and provider identities prevent approval",()=>{
  const m=get("EP-007");
  m.signers.find(s=>s.role==="attorney")!.witness="Iris Fen";
  m.signers.find(s=>s.role==="section 5")!.witness="Lea Fen";
  m.people.find(p=>p.role==="Certificate provider")!.name="Lea Fen";
  const actual=findings(m);
  assert.ok(actual.some(f=>f.id==="attorney-witness-a"));
  assert.ok(actual.some(f=>f.id.startsWith("donor-witness-") && f.detail.includes("section 5")));
  assert.ok(actual.some(f=>f.id.startsWith("cp-conflict-")));
});
test("same-day LP3 notification must be explicitly confirmed",()=>{
  const m=get("EP-007");
  m.notification="notified";
  m.notificationDate=m.signers.find(s=>s.role==="applicant")!.date;
  m.notificationEvidence="pack";
  assert.ok(findings(m).some(f=>f.id==="notification-same-day"));
  m.notificationOrderConfirmed=true;
  assert.ok(!findings(m).some(f=>f.id==="notification-same-day"));
  assert.equal(revise(m,{notificationDate:"2026-11-06"}).notificationOrderConfirmed,false);
});
test("checkpoints require an unchanged evidence link; non-beneficiaries cannot receive recorded gift",()=>{
  const probate=get("EP-001");
  const checks=probate.checks.map((c,i)=>i===0?{...c,evidence:"bank",done:true}:c);
  assert.equal(revise(probate,{checks}).checks[0].done,false);
  const will=get("EP-005");
  will.people.find(p=>p.id===will.gifts[0].beneficiary)!.role="Executor";
  assert.ok(findings(will).some(f=>f.id==="gift-"+will.gifts[0].id));
});
test("an asset valuation cannot rely on a wrong evidence type or missing title",()=>{
  const m=get("EP-001");
  m.evidence.find(e=>e.id==="bank")!.kind="Will";
  assert.ok(findings(m).some(f=>f.id==="ev-bank-a"));
  m.evidence.find(e=>e.id==="bank")!.kind="Statement";
  m.evidence.find(e=>e.id==="bank")!.title="";
  assert.ok(findings(m).some(f=>f.id==="ev-bank-a"));
});
test("repeated approval is rejected",()=>{
  const m=approve(get("EP-001"),"Reviewer","Synthetic rationale","2026-12-01");
  assert.throws(()=>approve(m,"Reviewer","Repeat","2026-12-01"),/Resolve blockers/);
});
test("subtotals stay exact and unknown values never become zero",()=>{
  assert.equal(sumPence(5000000, 0), 5000000);
  assert.equal(sumPence(0, 0), 0);
  assert.equal(sumPence(100, null), null);
  assert.equal(sumPence(100, undefined), null);
  assert.equal(sumPence(-1, 2), null);
  assert.equal(sumPence(Number.MAX_SAFE_INTEGER, 1), null);
  assert.equal(sumPence(300000000000, 300000000000), 600000000000);
});
test("revision history records changes, approval and guarded reopen",()=>{
  const edited=revise(get("EP-001"),{notes:"Changed note"},"2026-12-31T10:00:00Z");
  assert.equal(edited.history.length,1);
  assert.equal(edited.history[0].kind,"edit");
  assert.ok(edited.history[0].changes.some(c=>c.field==="Matter notes"&&c.after==="Changed note"));
  const forged=revise(edited,{id:"EP-999",history:[]} as never);
  assert.equal(forged.id,"EP-001");
  assert.equal(forged.history.length,2);
  const approvedMatter=approve(forged,"Demo","Reviewed","2026-12-31T11:00:00Z");
  assert.equal(approvedMatter.history.at(-1)?.kind,"approval");
  const reopened=reopen(approvedMatter,"Demo","New valuation received","2026-12-31T12:00:00Z");
  assert.equal(reopened.revision,approvedMatter.revision+1);
  assert.equal(approved(reopened),false);
  assert.equal(reopened.history.at(-1)?.kind,"reopen");
  assert.match(reopened.history.at(-1)!.summary,/New valuation received/);
  assert.throws(()=>reopen(edited,"Demo","Not approved","2026-12-31T12:00:00Z"));
});
test("probate grant routes, ownership share, valuation history, plan and key dates",()=>{
  const m=get("EP-001");
  m.grantRoute="not confirmed";
  assert.ok(findings(m).some(f=>f.id==="grant-route"));
  m.grantRoute="letters of administration with will annexed";
  assert.ok(findings(m).some(f=>f.id==="grant-variant"&&f.level==="review"));
  m.grantRoute="probate of will";
  m.assets[0].ownership="tenants in common";
  assert.ok(findings(m).some(f=>f.id==="share-bank-a"));
  m.assets[0].sharePct=50;
  assert.ok(!findings(m).some(f=>f.id==="share-bank-a"));
  m.assets[0].history.push({id:"vh",date:"2026-01-01",pence:9000000,note:"Earlier estimate"});
  assert.ok(!findings(m).some(f=>f.id==="valhist-vh"));
  m.assets[0].history[0].pence=null;
  assert.ok(findings(m).some(f=>f.id==="valhist-vh"));
  m.administrationStage="Grant recorded";
  assert.ok(findings(m).some(f=>f.id==="grant-date"));
  m.deadlines.push({id:"dd",title:"",dueDate:"2026-01-01",done:false,note:""});
  assert.ok(findings(m).some(f=>f.id==="deadline-dd"));
  m.distributions.push({id:"ds",beneficiary:"",entitlement:"",status:"planned",note:""});
  assert.ok(findings(m).some(f=>f.id==="dist-ds"));
});
test("LPA form version, appointment method, continuations, multiple applicants and LP3 log",()=>{
  const a=get("EP-007"); a.formVersion="";
  assert.ok(findings(a).some(f=>f.id==="form-version"));
  const b=get("EP-007"); b.appointmentMethod="not recorded";
  assert.ok(findings(b).some(f=>f.id==="appointment-method"));
  const c=get("EP-007"); c.continuationSheets=1;
  assert.ok(findings(c).some(f=>f.id==="continuation-sheets"));
  const d=get("EP-007");
  d.signers.push({...d.signers.find(s=>s.role==="applicant")!,id:"reg2",name:"Lea Fen"});
  assert.ok(!findings(d).some(f=>f.id==="role-applicant"));
  d.signers.find(s=>s.id==="reg2")!.date="2026-11-01";
  assert.ok(findings(d).some(f=>f.id==="order-a-reg2"));
  const e=get("EP-007");
  e.lp3Log.push({id:"lp",recipient:"",date:"",method:"",note:""});
  assert.ok(findings(e).some(f=>f.id==="lp3-log-lp"&&f.level==="review"));
});
test("accounts income, tax, reserve and balance history",()=>{
  const m=get("EP-006");
  m.ledger.push({id:"inc",description:"Interest",kind:"income",pence:1000,date:"2026-11-21",evidence:"ledger",account:"Fictional estate account",beneficiary:""});
  m.ledger.push({id:"tax",description:"Tax",kind:"tax",pence:500,date:"2026-11-22",evidence:"ledger",account:"",beneficiary:""});
  m.statementPence=1000500;
  assert.equal(reconcile(m).difference,0);
  assert.equal(reconcile(m).income,1000);
  assert.equal(reconcile(m).tax,500);
  m.reservePence=2000000;
  assert.ok(findings(m).some(f=>f.id==="reserve-exceeds"));
  m.reservePence=100000;
  m.balanceHistory.push({id:"bad",date:"",balancePence:null,note:""});
  assert.ok(findings(m).some(f=>f.id==="balhist-bad"));
});
test("trust registration status and trustee event checks",()=>{
  const m=get("EP-008");
  assert.ok(findings(m).some(f=>f.id==="trs-status"));
  m.trsStatus="registered";
  assert.ok(findings(m).some(f=>f.id==="trs-ref"));
  m.trsRef="TRS-123";
  assert.ok(!findings(m).some(f=>f.id.startsWith("trs-")));
  m.trsStatus="update required";
  assert.ok(findings(m).some(f=>f.id==="trs-update"));
  m.trusteeEvents.push({id:"bad",name:"",event:"retired",date:"",note:""});
  assert.ok(findings(m).some(f=>f.id==="trustee-event-bad"));
});
test("chaser letters and CSV exports preserve exact money and escaping",()=>{
  const m=get("EP-003");
  const letters=chaserLetters(m);
  assert.match(letters,/Family property/);
  assert.match(letters,/DRAFT \| FICTIONAL/);
  assert.ok(!letters.includes("Northbridge Bank"));
  const clean=get("EP-001");
  assert.equal(chaserLetters(clean),"");
  assert.match(assetsCsv(clean),/^Description,Holder/);
  assert.match(assetsCsv(clean),/"Savings account"/);
  assert.match(evidenceCsv(clean),/Death certificate/);
  assert.match(reviewsCsv(clean),/Reviewer,Date,Revision/);
  assert.match(historyCsv(revise(clean,{notes:"Changed"})),/Matter notes/);
  assert.match(ledgerCsv(clean),/Account,Beneficiary/);
});
test("revise keeps identity, module, revision and review history fixed",()=>{
  const approvedMatter=approve(get("EP-001"),"Reviewer","Synthetic rationale","2026-12-01");
  const next=revise(approvedMatter,{id:"EP-999",module:"Wills",revision:99,reviews:[],notes:"Changed"});
  assert.equal(next.id,"EP-001");
  assert.equal(next.module,"Probate");
  assert.equal(next.revision,approvedMatter.revision+1);
  assert.equal(next.reviews.length,1);
  assert.equal(next.notes,"Changed");
  assert.equal(approved(next),false);
});
