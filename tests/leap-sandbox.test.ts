import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtures } from "../lib/fixtures.ts";
import { prepareTransferPlan } from "../lib/leap-sandbox-plan.ts";
import { createSandboxClient, createSandboxGateway, DOCX_MIME, SANDBOX_KEY, SANDBOX_ORIGIN, SANDBOX_TOKEN, type Trace } from "../lib/leap-sandbox.ts";
import { createSandboxHttpServer } from "../lib/leap-sandbox-http.ts";
import { probeLeapSandbox, LEAP_UK_MATTERS_URL } from "../lib/leap-live-probe.ts";
import { unzipSync, strFromU8 } from "fflate";

const fixture=fixtures.find(m=>m.id==="EP-003")!;
const auth={"x-api-key":SANDBOX_KEY,authorization:"Bearer "+SANDBOX_TOKEN,"content-type":"application/json"};
test("all five modules transfer actual, retrievable Word files; draft review preserved; duplicate retry is idempotent",async()=>{
  const client=createSandboxClient(createSandboxGateway().handle);
  const modules=new Set<string>();
  for(const m of fixtures){
    if(modules.has(m.module)) continue;
    modules.add(m.module);
    const plan=await prepareTransferPlan(m,true);
    const trace:Trace[]=[];
    const record=await client.transfer(plan,"none",t=>trace.push(t));
    assert.equal(record.review,plan.review);
    assert.equal(record.documents.length,m.module==="Wills"?3:2);
    assert.ok(record.documents.every(d=>d.uploaded));
    for(const doc of record.documents){
      const stored=await client.download(record.id,doc.id);
      const f=plan.files.find(f=>f.name===doc.name)!;
      assert.deepEqual(new Uint8Array(stored),f.bytes);
      assert.match(strFromU8(unzipSync(new Uint8Array(stored))["word/document.xml"]),/draft|fictional/i);
    }
    const repeat:Trace[]=[];
    assert.deepEqual(await client.transfer(plan,"none",t=>repeat.push(t)),record);
    assert.equal(repeat.some(t=>t.method==="PUT"),false);
    assert.equal(trace.some(t=>t.path.includes("[signed token]")),true);
  }
  assert.equal(modules.size,5);
});
test("failed authentication, throttling, interrupted upload and retry; no duplicate records",async()=>{
  const plan=await prepareTransferPlan(fixture,true);
  const client=createSandboxClient(createSandboxGateway().handle);
  for(const [failure,code] of [["unauthorized",401],["throttled",429],["upload",503]] as const){
    const trace:Trace[]=[];
    await assert.rejects(client.transfer(plan,failure,t=>trace.push(t)),new RegExp(String(code)));
    assert.equal(trace.at(-1)?.status,code);
  }
  const next=await client.transfer(plan,"none",()=>{});
  assert.equal(next.id,"SBX-001"); assert.equal(next.documents.length,2);
  assert.ok(next.documents.every(d=>d.uploaded));
  const revised=await prepareTransferPlan({...fixture, revision:fixture.revision+1},true);
  const updated=await client.transfer(revised,"none",()=>{});
  assert.equal(updated.id,next.id); assert.equal(updated.documents.length,4);
  await assert.rejects(client.transfer(plan,"none",()=>{}),/409/);
});
test("gateway rejects missing confirmation, untrusted origin, incorrect bytes, credential forwarding and revision conflicts",async()=>{
  await assert.rejects(prepareTransferPlan(fixture,false),/Confirm/);
  const g=createSandboxGateway();
  const plan=await prepareTransferPlan(fixture,true);
  const {files,...snapshot}=plan;
  const post=(path:string, data:unknown)=>g.handle(new Request(SANDBOX_ORIGIN+path,{method:"POST",headers:auth,body:JSON.stringify(data)}));
  assert.equal((await post("/sandbox/v1/matters",{...snapshot,fictional:false})).status,400);
  assert.equal((await g.handle(new Request("https://other.invalid/sandbox/v1/matters"))).status,404);
  const m=await (await post("/sandbox/v1/matters",snapshot)).json();
  const path="/sandbox/v1/matters/"+m.id+"/documents";
  const f=files[0];
  const meta={name:f.name,size:f.bytes.byteLength,sha256:f.sha256,revision:plan.revision};
  const d=await (await post(path,meta)).json();
  assert.equal((await post(path,{...meta,sha256:"0".repeat(64)})).status,409);
  const put=(bytes:Uint8Array,headers:HeadersInit)=>g.handle(new Request(d.uploadUrl,{method:"PUT",headers,body:Uint8Array.from(bytes).buffer}));
  assert.equal((await put(f.bytes,{...auth,"content-type":DOCX_MIME})).status,400);
  assert.equal((await put(new Uint8Array(f.bytes.length),{"content-type":DOCX_MIME})).status,422);
  assert.equal((await put(f.bytes,{"content-type":DOCX_MIME})).status,204);
});
test("loopback HTTP server uses the same request protocol and transfers real bytes",async()=>{
  const server=createSandboxHttpServer();
  await new Promise<void>(resolve=>server.listen(0,"127.0.0.1",resolve));
  try {
    const addr=server.address(); assert.ok(addr && typeof addr==="object");
    const origin="http://127.0.0.1:"+addr.port;
    const client=createSandboxClient(async req=>fetch(origin+new URL(req.url).pathname,{method:req.method,headers:req.headers,body:req.body?await req.arrayBuffer():undefined}));
    const plan=await prepareTransferPlan(fixture,true);
    const result=await client.transfer(plan,"none",()=>{});
    assert.equal(result.documents.length,2);
    assert.equal((await fetch(origin+"/sandbox/v1/matters",{headers:{origin:"https://untrusted.invalid"}})).status,403);
  } finally { await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve())); }
});
test("real UK probe requires separate sandbox acknowledgement and never logs response records, or redirects",async()=>{
  let calls=0;
  const mock:typeof fetch=async (url,init)=>{
    calls++;
    assert.equal(url,LEAP_UK_MATTERS_URL);
    assert.equal(init?.method,"GET"); assert.equal(init?.redirect,"error");
    assert.equal(new Headers(init?.headers).get("x-api-key"),"fictional-key");
    assert.equal(new Headers(init?.headers).get("authorization"),"Bearer fictional-token");
    return new Response('[{"fictional":"record must not appear in output"}]',{status:200});
  };
  const env={LEAP_SANDBOX_API_KEY:"fictional-key",LEAP_SANDBOX_ACCESS_TOKEN:"fictional-token",LEAP_DEDICATED_SANDBOX_CONFIRMED:"yes"};
  await assert.rejects(probeLeapSandbox(env,[],mock),/Blocked/);
  await assert.rejects(probeLeapSandbox({},["--confirm-dedicated-sandbox"],mock),/Blocked/);
  assert.equal(calls,0);
  assert.deepEqual(await probeLeapSandbox(env,["--confirm-dedicated-sandbox"],mock),{status:200,connected:true});
  assert.equal(calls,1);
});
