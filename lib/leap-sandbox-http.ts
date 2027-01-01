import { createServer } from "node:http";
import { createSandboxGateway, SANDBOX_ORIGIN } from "./leap-sandbox.ts";

/** Local-only HTTP adapter. The browser demo uses the same handler in-process. */
export function createSandboxHttpServer() {
  const gateway = createSandboxGateway();
  const server = createServer(async (req,res) => {
    const fail = (status:number) => {res.writeHead(status,{"content-type":"application/json","connection":"close"});res.end(JSON.stringify({message:"Rejected local request"}));};
    try {
      if (!req.url?.startsWith("/sandbox/v1/") || req.headers.origin || !/^127\.0\.0\.1(?::\d+)?$/.test(req.headers.host ?? "")) return fail(403);
      const max = req.method === "PUT" ? 8*1024*1024 : 8192;
      const chunks:Buffer[]=[]; let size=0;
      for await (const chunk of req) {
        const buffer=Buffer.from(chunk); size+=buffer.length;
        if (size>max) {fail(413); return;}
        chunks.push(buffer);
      }
      const headers = new Headers();
      for (const [key,value] of Object.entries(req.headers)) if (value !== undefined) headers.set(key,Array.isArray(value)?value.join(","):value);
      const response=await gateway.handle(new Request(SANDBOX_ORIGIN+req.url,{method:req.method,headers,body:size ? Uint8Array.from(Buffer.concat(chunks)).buffer : undefined}));
      res.writeHead(response.status,Object.fromEntries(response.headers.entries()));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch { if (!res.headersSent) fail(400); else res.end(); }
  });
  server.requestTimeout=15000;
  return server;
}
