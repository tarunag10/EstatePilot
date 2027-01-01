/** Independent simulator, intentionally NOT the LEAP API schema. No external network access. */
export const SANDBOX_ORIGIN = "https://estatepilot-sandbox.invalid";
export const SANDBOX_KEY = "fictional-demo-key";
export const SANDBOX_TOKEN = "fictional-demo-token";
export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const LIMIT = 8 * 1024 * 1024;
export type SandboxFailure = "none" | "unauthorized" | "throttled" | "upload";
export type SandboxDocument = { id: string; name: string; revision: number; size: number; sha256: string; uploaded: boolean };
export type SandboxMatter = { id: string; sourceId: string; reference: string; title: string; module: string; revision: number; review: string; documents: SandboxDocument[] };
export type TransferFile = { name: string; bytes: Uint8Array; sha256: string };
export type TransferPlan = { sourceId: string; reference: string; title: string; module: string; revision: number; review: string; fictional: true; files: TransferFile[] };
export type Trace = { method: string; path: string; status: number; detail: string };
export type SandboxTransport = (request: Request) => Promise<Response>;
type StoredDocument = SandboxDocument & { token: string; bytes?: ArrayBuffer };
type StoredMatter = Omit<SandboxMatter, "documents"> & { documents: StoredDocument[] };
const json = (value: unknown, status = 200, headers?: HeadersInit) => Response.json(value, { status, headers });
const problem = (message: string, status: number, headers?: HeadersInit) => json({ message }, status, headers);
const cleanText = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max && !/[\x00-\x1f\x7f]/.test(v);
const integer = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const safeId = (v: unknown): v is string => cleanText(v, 80) && /^[A-Za-z0-9_-]+$/.test(v);
export async function sha256(bytes: Uint8Array) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", Uint8Array.from(bytes))), x => x.toString(16).padStart(2, "0")).join("");
}
function documentView(d: StoredDocument): SandboxDocument {
  const { id, name, revision, size, sha256, uploaded } = d;
  return { id, name, revision, size, sha256, uploaded };
}
function matterView(m: StoredMatter): SandboxMatter {
  const { id, sourceId, reference, title, module, revision, review } = m;
  return { id, sourceId, reference, title, module, revision, review, documents: m.documents.map(documentView) };
}
async function body(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const text = await req.text();
    if (text.length > 8192) return null;
    const obj: unknown = JSON.parse(text);
    return obj && typeof obj === "object" && !Array.isArray(obj) ? obj as Record<string, unknown> : null;
  } catch { return null; }
}
export function createSandboxGateway() {
  const matters = new Map<string, StoredMatter>();
  let docSequence = 0;
  let totalBytes = 0;
  async function handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.origin !== SANDBOX_ORIGIN || url.search || url.hash) return problem("Unknown simulator route", 404);
    const path = url.pathname;
    const signed = path.match(/^\/sandbox\/v1\/uploads\/([a-f0-9-]+)$/);
    if (signed && req.method === "PUT") {
      if (req.headers.has("authorization") || req.headers.has("x-api-key")) return problem("Do not forward gateway credentials to upload URLs", 400);
      const d = [...matters.values()].flatMap(m => m.documents).find(d => d.token === signed[1]);
      if (!d) return problem("Invalid upload URL", 404);
      if (req.headers.get("x-sandbox-failure") === "upload") return problem("Simulated storage interruption", 503);
      if (req.headers.get("content-type") !== DOCX_MIME) return problem("Unsupported document format", 415);
      const bytes = await req.arrayBuffer();
      if (bytes.byteLength !== d.size || bytes.byteLength > LIMIT || await sha256(new Uint8Array(bytes)) !== d.sha256) return problem("Document integrity check failed", 422);
      if (!d.uploaded) { d.bytes = bytes; d.uploaded = true; }
      return new Response(null, { status: 204 });
    }
    if (req.headers.get("x-api-key") !== SANDBOX_KEY || req.headers.get("authorization") !== "Bearer " + SANDBOX_TOKEN) return problem("Invalid simulator credentials", 401);
    if (req.headers.get("x-sandbox-failure") === "throttled") return problem("Simulated rate limit", 429, { "Retry-After": "1" });
    if (path === "/sandbox/v1/matters" && req.method === "POST") {
      const b = await body(req);
      if (!b || b.fictional !== true || !safeId(b.sourceId) || !cleanText(b.reference,80) || !cleanText(b.title,200) ||
          !["Probate","LPA","Wills","Accounts","Trusts"].includes(String(b.module)) || !integer(b.revision) || !cleanText(b.review,120)) return problem("Invalid fictional matter snapshot", 400);
      const prior = [...matters.values()].find(m => m.sourceId === b.sourceId);
      if (prior) {
        if (prior.reference !== b.reference || prior.module !== b.module || b.revision < prior.revision ||
            (b.revision === prior.revision && (prior.title !== b.title || prior.review !== b.review))) return problem("Snapshot conflicts with existing matter; reset or review revision", 409);
        prior.title = b.title; prior.revision = b.revision; prior.review = b.review;
        return json(matterView(prior));
      }
      if (matters.size >= 30) return problem("Sandbox matter limit reached", 409);
      if ([...matters.values()].some(m => m.reference === b.reference)) return problem("Reference belongs to another matter", 409);
      const m: StoredMatter = {id: "SBX-" + String(matters.size + 1).padStart(3,"0"), sourceId:b.sourceId, reference:b.reference, title:b.title, module:String(b.module), revision:b.revision, review:b.review, documents:[]};
      matters.set(m.id, m); return json(matterView(m), 201);
    }
    const route = path.match(/^\/sandbox\/v1\/matters\/(SBX-\d{3})(?:\/documents(?:\/(DOC-\d+)\/content)?)?$/);
    if (!route) return problem("Unknown simulator route",404);
    const m = matters.get(route[1]);
    if (!m) return problem("Matter not found",404);
    if (req.method === "GET" && route[2]) {
      const d = m.documents.find(d => d.id === route[2]);
      return d?.uploaded && d.bytes ? new Response(d.bytes.slice(0), {headers:{"content-type":DOCX_MIME}}) : problem("Document not uploaded",404);
    }
    if (req.method === "GET" && path === "/sandbox/v1/matters/" + m.id) return json(matterView(m));
    if (req.method === "POST" && path.endsWith("/documents")) {
      const b = await body(req);
      if (!b || !cleanText(b.name,160) || !b.name.endsWith(".docx") || /[\\/]/.test(b.name) || !integer(b.revision) || b.revision !== m.revision ||
          !integer(b.size) || b.size === 0 || b.size > LIMIT || typeof b.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(b.sha256)) return problem("Invalid document metadata",400);
      const existing = m.documents.find(d => d.name === b.name && d.revision === b.revision);
      if (existing) {
        if (existing.sha256 !== b.sha256 || existing.size !== b.size) return problem("Document revision conflicts; review before retrying",409);
        return json({document:documentView(existing), uploadUrl: SANDBOX_ORIGIN + "/sandbox/v1/uploads/" + existing.token});
      }
      if (m.documents.length >= 60 || totalBytes + b.size > 48 * 1024 * 1024) return problem("Sandbox storage limit reached",409);
      const d: StoredDocument = {id:"DOC-"+(++docSequence), name:b.name, revision:b.revision, size:b.size, sha256:b.sha256, uploaded:false, token:crypto.randomUUID()};
      m.documents.push(d); totalBytes += d.size;
      return json({document:documentView(d), uploadUrl: SANDBOX_ORIGIN + "/sandbox/v1/uploads/" + d.token},201);
    }
    return problem("Unknown simulator route",404);
  }
  return { handle };
}
export function createSandboxClient(transport: SandboxTransport) {
  const auth = {"x-api-key":SANDBOX_KEY, authorization:"Bearer "+SANDBOX_TOKEN};
  async function call(path: string, method: string, payload: unknown, trace: (entry: Trace) => void, detail: string, failure: SandboxFailure = "none", upload = false) {
    const headers: Record<string,string> = upload ? {"content-type":DOCX_MIME} : {...auth};
    if (failure === "unauthorized") headers.authorization = "Bearer expired-demo-token";
    if (failure === "throttled" || failure === "upload") headers["x-sandbox-failure"] = failure;
    if (!upload && payload !== undefined) headers["content-type"] = "application/json";
    const req = new Request(SANDBOX_ORIGIN+path, {method, headers, body: payload === undefined ? undefined : upload ? Uint8Array.from(payload as Uint8Array).buffer : JSON.stringify(payload)});
    const response = await transport(req);
    trace({method, path:upload ? "/sandbox/v1/uploads/[signed token]" : path, status:response.status, detail});
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(`${response.status} · ${typeof result.message === "string" ? result.message : "Request failed"}`);
    }
    return response;
  }
  async function transfer(plan: TransferPlan, failure: SandboxFailure, trace: (entry: Trace) => void): Promise<SandboxMatter> {
    const {files, ...snapshot} = plan;
    const matter = await (await call("/sandbox/v1/matters","POST",snapshot,trace,"Create or match matter",failure === "upload" ? "none" : failure)).json() as SandboxMatter;
    const prefix = "/sandbox/v1/matters/"+matter.id;
    let inject = failure === "upload";
    for (const f of files) {
      const response = await (await call(prefix+"/documents","POST",{name:f.name,revision:plan.revision,size:f.bytes.byteLength,sha256:f.sha256},trace,"Register "+f.name)).json() as {document:SandboxDocument;uploadUrl:string};
      if (response.document.uploaded) continue;
      const upload = new URL(response.uploadUrl);
      if (upload.origin !== SANDBOX_ORIGIN || !/^\/sandbox\/v1\/uploads\/[a-f0-9-]+$/.test(upload.pathname) || upload.search || upload.hash) throw new Error("Unexpected simulator upload URL");
      await call(upload.pathname,"PUT",f.bytes,trace,"Upload "+f.name,inject ? "upload" : "none",true);
      inject = false;
    }
    const verified = await (await call(prefix,"GET",undefined,trace,"Verify matter and document records")).json() as SandboxMatter;
    for (const f of files) {
      const d = verified.documents.find(item => item.name === f.name && item.revision === plan.revision && item.uploaded && item.sha256 === f.sha256);
      if (!d) throw new Error("Document not verified: "+f.name);
      const downloaded = await call(prefix+"/documents/"+d.id+"/content","GET",undefined,trace,"Verify stored bytes: "+f.name);
      if (await sha256(new Uint8Array(await downloaded.arrayBuffer())) !== f.sha256) throw new Error("Stored bytes failed verification: "+f.name);
    }
    return verified;
  }
  async function download(matterId: string, docId: string) {
    const response = await call("/sandbox/v1/matters/"+matterId+"/documents/"+docId+"/content","GET",undefined,()=>{},"Download stored document");
    return response.arrayBuffer();
  }
  return {transfer, download};
}
