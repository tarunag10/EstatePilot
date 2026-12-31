import {test} from "node:test";
import assert from "node:assert/strict";
import {fixtures} from "../lib/fixtures.ts";
import {assetsCsv,ledgerCsv} from "../lib/domain.ts";
import {assetsCsvTemplate,assetsJsonExample,importAssets,importAssetsCsv,importLedger,importLedgerCsv,ledgerCsvTemplate,ledgerJsonExample,parseCsv} from "../lib/import.ts";

const ids=()=>{let n=0;return ()=>"import-"+(++n);};
const get=(id:string)=>structuredClone(fixtures.find(m=>m.id===id)!);

test("CSV parser handles quotes, commas, newlines and CRLF",()=>{
  const rows=parseCsv('\uFEFFDescription,Note\r\n"Bank, fictional","Line one\nLine ""two"""\r\n\r\nPlain,Value\r\n');
  assert.deepEqual(rows,[["Description","Note"],["Bank, fictional",'Line one\nLine "two"'],["Plain","Value"]]);
  assert.deepEqual(parseCsv(""),[]);
});

test("asset CSV export imports back without errors",()=>{
  const m=get("EP-001");
  const result=importAssetsCsv(assetsCsv(m),m.evidence.map(e=>e.id),ids());
  assert.deepEqual(result.errors,[]);
  assert.equal(result.rows.length,m.assets.length);
  assert.equal(result.rows[0].label,m.assets[0].label);
  assert.equal(result.rows[0].holder,m.assets[0].holder);
  assert.equal(result.rows[0].pence,m.assets[0].pence);
  assert.equal(result.rows[0].liability,m.assets[0].liability);
  assert.equal(result.rows[0].id,"import-1");
  const template=importAssetsCsv(assetsCsvTemplate,["evidence-id"],ids());
  assert.deepEqual(template.errors,[]);
  assert.equal(template.rows.length,2);
  assert.equal(template.rows[1].liability,true);
});

test("ledger CSV export imports back without errors",()=>{
  const m=get("EP-006");
  const result=importLedgerCsv(ledgerCsv(m),m.evidence.map(e=>e.id),ids());
  assert.deepEqual(result.errors,[]);
  assert.equal(result.rows.length,m.ledger.length);
  assert.deepEqual(result.rows.map(r=>[r.description,r.kind,r.pence,r.date,r.account,r.beneficiary]),m.ledger.map(r=>[r.description,r.kind,r.pence,r.date,r.account,r.beneficiary]));
  const template=importLedgerCsv(ledgerCsvTemplate,["evidence-id"],ids());
  assert.deepEqual(template.errors,[]);
  assert.equal(template.rows.length,2);
});

test("invalid import rows are rejected with row-specific messages",()=>{
  const csv=["Description,Holder,Type,Ownership,Share %,Value GBP,Valuation date,Evidence ID","Good,Bank,Asset,sole,50,100.00,2026-01-01,e1","Missing holder,,Asset,sole,,100.00,2026-01-01,e1","Bad owner,Bank,Asset,shared,,100.00,2026-01-01,e1","Bad share,Bank,Asset,sole,120,100.00,2026-01-01,e1","Bad value,Bank,Asset,sole,,12.345,2026-01-01,e1","Bad date,Bank,Asset,sole,,100.00,2026-13-01,e1","Bad evidence,Bank,Asset,sole,,100.00,2026-01-01,zzz","Blank value,Bank,Liability,unknown,,,,"].join("\n");
  const result=importAssetsCsv(csv,["e1"],ids());
  assert.equal(result.rows.length,2);
  assert.equal(result.rows[1].liability,true);
  assert.equal(result.rows[1].pence,null);
  assert.equal(result.errors.length,6);
  assert.match(result.errors[0],/Row 3: Description and Holder/);
  assert.match(result.errors[1],/Row 4: Ownership/);
  assert.match(result.errors[2],/Row 5: Share %/);
  assert.match(result.errors[3],/Row 6: Value GBP/);
  assert.match(result.errors[4],/Row 7: Valuation date/);
  assert.match(result.errors[5],/Row 8: Evidence ID 'zzz'/);
  assert.deepEqual(importAssetsCsv("Description,Holder\n",["e1"],ids()).errors,["CSV needs a header row and at least one data row."]);
  assert.match(importAssetsCsv("Foo,Bar\na,b",["e1"],ids()).errors[0],/header needs at least Description and Holder/);
  const ledger=["Description,Type,Date,Amount GBP,Evidence,Account,Beneficiary","Good,receipt,2026-01-01,10.00,e1,Acc,A","Bad type,refund,2026-01-01,10.00,e1,,","Bad date,receipt,2026-02-30,10.00,e1,,","Bad amount,receipt,2026-01-01,abc,e1,,","Bad evidence,receipt,2026-01-01,10.00,nope,,","Blank amount,income,2026-01-01,,,,"].join("\n");
  const l=importLedgerCsv(ledger,["e1"],ids());
  assert.equal(l.rows.length,2);
  assert.equal(l.rows[1].pence,null);
  assert.equal(l.rows[1].kind,"income");
  assert.equal(l.errors.length,4);
  assert.match(l.errors[0],/Type must be/);
  assert.match(l.errors[1],/Date must be/);
  assert.match(l.errors[2],/Amount GBP/);
  assert.match(l.errors[3],/Evidence ID 'nope'/);
});

test("JSON import accepts arrays or wrapped records and reports schema errors",()=>{
  const assets=importAssets(assetsJsonExample,["evidence-id"],ids());
  assert.deepEqual(assets.errors,[]);
  assert.equal(assets.rows.length,2);
  assert.equal(assets.rows[0].pence,100000);
  assert.equal(assets.rows[1].liability,true);
  const wrapped=importAssets(JSON.stringify({assets:[{description:"Clock, antique",holder:"Family",pence:5000,date:"2026-02-01",evidence:"e1",ownership:"sole"}]}),["e1"],ids());
  assert.deepEqual(wrapped.errors,[]);
  assert.equal(wrapped.rows[0].label,"Clock, antique");
  assert.equal(wrapped.rows[0].pence,5000);
  const badValue=importAssets(JSON.stringify([{label:"Bad",holder:"Bank",pence:12.5}]),[],ids());
  assert.match(badValue.errors[0],/Value GBP/);
  assert.match(importAssets(JSON.stringify({nope:[]}),[],ids()).errors[0],/assets/);
  assert.match(importAssets("{not json",[],ids()).errors[0],/not valid JSON/);
  assert.match(importAssets("[1,2]",[],ids()).errors[0],/must be an object/);
  const ledger=importLedger(ledgerJsonExample,["evidence-id"],ids());
  assert.deepEqual(ledger.errors,[]);
  assert.equal(ledger.rows[0].pence,10000);
  assert.equal(ledger.rows[0].kind,"receipt");
  const ledgerWrapped=importLedger(JSON.stringify({ledger:[{description:"Refund",type:"expense",date:"2026-03-01",amount:"12.30",account:"Client account"}]}),[],ids());
  assert.deepEqual(ledgerWrapped.errors,[]);
  assert.equal(ledgerWrapped.rows[0].pence,1230);
  assert.equal(ledgerWrapped.rows[0].kind,"expense");
});
