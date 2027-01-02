import { createSandboxHttpServer } from "../lib/leap-sandbox-http.ts";
const port=Number(process.env.LEAP_SIMULATOR_PORT ?? "8787");
if (!Number.isInteger(port)||port<1024||port>65535) throw new Error("Choose a valid local port (1024–65535).");
const server=createSandboxHttpServer();
server.listen(port,"127.0.0.1",()=>console.log("Independent fictional API sandbox: http://127.0.0.1:"+port+"/sandbox/v1 (loopback only; no LEAP connection)"));
