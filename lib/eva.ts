import type { Evidence, Matter, Review } from "./domain.ts";
import { confirmedEvidence, findings, money, validDate } from "./domain.ts";

// Evidence Verification Artefacts (EVA).
//
// An EVA binds one claim to its source, an exact excerpt, a SHA-256 hash of a
// canonical payload, a status and (where reviewed) a human verifier. The hash
// is an integrity check over the recorded artefact only: it does not prove the
// source document is genuine or that the claim is correct.
//
// SHA-256 is implemented here in pure TypeScript so the module can be imported
// by a browser bundle without node:crypto.

export type EvaClaimType = "fact" | "finding" | "valuation" | "date" | "identity" | "authority";
export type EvaStatus = "verified" | "unverified" | "missing-source" | "stale";

export type EvaArtefact = {
  id: string;
  matterId: string;
  claim: string;
  claimType: EvaClaimType;
  sourceRef: string;
  excerpt: string;
  hash: string;
  status: EvaStatus;
  checkedOn: string;
  verifier: string;
  refs: string[];
};

const SHA256_K: number[] = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(value: number, shift: number): number {
  return (value >>> shift) | (value << (32 - shift));
}

// Pure-TS SHA-256 returning lowercase hex for the UTF-8 encoding of input.
export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLength = bytes.length * 8;
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const high = Math.floor(bitLength / 0x100000000);
  const low = bitLength % 0x100000000;
  const tail = paddedLength - 8;
  padded[tail] = (high >>> 24) & 0xff;
  padded[tail + 1] = (high >>> 16) & 0xff;
  padded[tail + 2] = (high >>> 8) & 0xff;
  padded[tail + 3] = high & 0xff;
  padded[tail + 4] = (low >>> 24) & 0xff;
  padded[tail + 5] = (low >>> 16) & 0xff;
  padded[tail + 6] = (low >>> 8) & 0xff;
  padded[tail + 7] = low & 0xff;

  const state = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const schedule = new Uint32Array(64);

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let i = 0; i < 16; i++) {
      const j = offset + i * 4;
      schedule[i] =
        ((padded[j] << 24) | (padded[j + 1] << 16) | (padded[j + 2] << 8) | padded[j + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const w15 = schedule[i - 15];
      const w2 = schedule[i - 2];
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      schedule[i] = (schedule[i - 16] + s0 + schedule[i - 7] + s1) >>> 0;
    }

    let a = state[0];
    let b = state[1];
    let c = state[2];
    let d = state[3];
    let e = state[4];
    let f = state[5];
    let g = state[6];
    let h = state[7];

    for (let i = 0; i < 64; i++) {
      const sum1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + sum1 + ch + SHA256_K[i] + schedule[i]) >>> 0;
      const sum0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (sum0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    state[0] = (state[0] + a) >>> 0;
    state[1] = (state[1] + b) >>> 0;
    state[2] = (state[2] + c) >>> 0;
    state[3] = (state[3] + d) >>> 0;
    state[4] = (state[4] + e) >>> 0;
    state[5] = (state[5] + f) >>> 0;
    state[6] = (state[6] + g) >>> 0;
    state[7] = (state[7] + h) >>> 0;
  }

  let hex = "";
  for (let i = 0; i < 8; i++) hex += state[i].toString(16).padStart(8, "0");
  return hex;
}

export function canonicalEvaPayload(a: Omit<EvaArtefact, "hash">): string {
  return (
    "estatepilot.eva.v1\n" +
    JSON.stringify({
      id: a.id,
      matterId: a.matterId,
      claim: a.claim,
      claimType: a.claimType,
      sourceRef: a.sourceRef,
      excerpt: a.excerpt,
      status: a.status,
      checkedOn: a.checkedOn,
      verifier: a.verifier,
      refs: a.refs,
    })
  );
}

export function hashEva(a: Omit<EvaArtefact, "hash">): string {
  return sha256Hex(canonicalEvaPayload(a));
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.length > 0))];
}

function isoDay(value: string): string {
  const candidate = value.slice(0, 10);
  return validDate(candidate) ? candidate : "";
}

function reviewStatus(
  sourceRef: string,
  excerpt: string,
  sourceConfirmed: boolean,
  currentReview: Review | undefined,
  latestReview: Review | undefined,
): Pick<EvaArtefact, "status" | "checkedOn" | "verifier"> {
  if (sourceRef.length === 0 || sourceRef === "missing" || excerpt.trim().length === 0) {
    return { status: "missing-source", checkedOn: "", verifier: "" };
  }
  if (!sourceConfirmed) {
    return { status: "unverified", checkedOn: "", verifier: "" };
  }
  if (currentReview) {
    return {
      status: "verified",
      checkedOn: isoDay(currentReview.at),
      verifier: currentReview.reviewer.trim(),
    };
  }
  if (latestReview) {
    return {
      status: "stale",
      checkedOn: isoDay(latestReview.at),
      verifier: latestReview.reviewer.trim(),
    };
  }
  return { status: "unverified", checkedOn: "", verifier: "" };
}

function excerptOf(evidence: Evidence | undefined): string {
  if (!evidence) return "";
  return evidence.excerpt.trim().length > 0 ? evidence.excerpt : "";
}

export function buildEvaSet(m: Matter, today: string): EvaArtefact[] {
  void today;
  const byId = new Map(m.evidence.map((e) => [e.id, e] as const));
  const currentReview = m.reviews.find(
    (r) =>
      r.revision === m.revision &&
      r.reviewer.trim().length > 0 &&
      r.note.trim().length > 0 &&
      Number.isFinite(Date.parse(r.at)),
  );
  const latestReview = [...m.reviews]
    .reverse()
    .find((r) => r.reviewer.trim().length > 0 && Number.isFinite(Date.parse(r.at)));

  const drafts: Omit<EvaArtefact, "hash">[] = [];
  let sequence = 0;
  const nextId = () => `EVA-${m.id}-${String(++sequence).padStart(3, "0")}`;

  for (const e of m.evidence) {
    const excerpt = excerptOf(e);
    const sourceRef = e.id.trim() || "missing";
    drafts.push({
      id: nextId(),
      matterId: m.id,
      claim: `Recorded ${e.kind.trim() || "evidence"}: ${e.title.trim() || "untitled"}.`,
      claimType: e.kind === "Valuation" ? "valuation" : "fact",
      sourceRef,
      excerpt,
      ...reviewStatus(sourceRef, excerpt, confirmedEvidence(e), currentReview, latestReview),
      refs: unique([e.id]),
    });
  }

  for (const a of m.assets) {
    const linked = a.evidence.trim() ? byId.get(a.evidence) : undefined;
    const sourceRef = a.evidence.trim() || "missing";
    const excerpt = excerptOf(linked);
    drafts.push({
      id: nextId(),
      matterId: m.id,
      claim: `${a.label.trim() || "Asset"}: recorded ${a.liability ? "liability" : "value"} ${money(
        a.pence,
      )} as at ${validDate(a.date) ? a.date : "an unrecorded date"}.`,
      claimType: "valuation",
      sourceRef,
      excerpt,
      ...reviewStatus(
        sourceRef,
        excerpt,
        linked ? confirmedEvidence(linked) : false,
        currentReview,
        latestReview,
      ),
      refs: unique([a.id, a.evidence]),
    });
  }

  for (const f of findings(m)) {
    const linkedId = f.refs.find((ref) => byId.has(ref));
    const linked = linkedId ? byId.get(linkedId) : undefined;
    const sourceRef = linked ? linked.id : "missing";
    const excerpt = excerptOf(linked);
    drafts.push({
      id: nextId(),
      matterId: m.id,
      claim: `${f.title}: ${f.detail}`,
      claimType: "finding",
      sourceRef,
      excerpt,
      ...reviewStatus(
        sourceRef,
        excerpt,
        linked ? confirmedEvidence(linked) : false,
        currentReview,
        latestReview,
      ),
      refs: unique([f.id, ...f.refs]),
    });
  }

  return drafts.map((draft) => ({ ...draft, hash: hashEva(draft) }));
}

const VALID_STATUS: EvaStatus[] = ["verified", "unverified", "missing-source", "stale"];

export function verifyEvaSet(set: EvaArtefact[]): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const artefact of set) {
    const label = artefact.id || "(no id)";
    if (seen.has(artefact.id)) problems.push(`Duplicate EVA id: ${label}.`);
    seen.add(artefact.id);
    if (!/^EVA-.+-\d{3}$/.test(artefact.id)) problems.push(`Malformed EVA id: ${label}.`);
    if (!artefact.id.startsWith(`EVA-${artefact.matterId}-`))
      problems.push(`EVA id ${label} does not match matter ${artefact.matterId}.`);
    if (!artefact.claim.trim()) problems.push(`EVA ${label}: claim is empty.`);
    if (!artefact.sourceRef.trim()) problems.push(`EVA ${label}: sourceRef is empty.`);
    if (!VALID_STATUS.includes(artefact.status))
      problems.push(`EVA ${label}: unknown status "${String(artefact.status)}".`);
    if (artefact.checkedOn && !validDate(artefact.checkedOn))
      problems.push(`EVA ${label}: checkedOn is not an ISO date.`);
    if (artefact.status === "verified" && (!artefact.verifier.trim() || !artefact.checkedOn))
      problems.push(`EVA ${label}: verified status requires a verifier and checkedOn date.`);
    if (artefact.status === "verified" && !artefact.excerpt.trim())
      problems.push(`EVA ${label}: verified status requires an excerpt.`);
    const { hash, ...rest } = artefact;
    const expected = hashEva(rest);
    if (hash !== expected)
      problems.push(
        `EVA ${label}: hash mismatch (recorded ${hash || "(empty)"}, recomputed ${expected}); the record may have been tampered with.`,
      );
  }
  return { ok: problems.length === 0, problems };
}

export function evaSummary(set: EvaArtefact[]): {
  total: number;
  verified: number;
  unverified: number;
  missingSource: number;
  stale: number;
} {
  let verified = 0;
  let unverified = 0;
  let missingSource = 0;
  let stale = 0;
  for (const artefact of set) {
    if (artefact.status === "verified") verified += 1;
    else if (artefact.status === "unverified") unverified += 1;
    else if (artefact.status === "missing-source") missingSource += 1;
    else if (artefact.status === "stale") stale += 1;
  }
  return { total: set.length, verified, unverified, missingSource, stale };
}

export function evaToJson(m: Matter, today: string): string {
  const set = buildEvaSet(m, today);
  return JSON.stringify(
    {
      schema: "estatepilot.eva.v1",
      matterId: m.id,
      generatedFor: today,
      fictional: true,
      notice:
        "Draft — requires review. Evidence Verification Artefacts record the source and integrity of the recorded evidence; they are not legal or tax advice.",
      summary: evaSummary(set),
      artefacts: set,
    },
    null,
    2,
  );
}

function csvCell(value: string): string {
  const safe = /^[\s]*[=+\-@\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function evaToCsv(set: EvaArtefact[]): string {
  const headers = [
    "ID",
    "Matter ID",
    "Claim",
    "Claim type",
    "Source ref",
    "Excerpt",
    "Status",
    "Checked on",
    "Verifier",
    "Refs",
    "Hash",
  ];
  const rows = set.map((artefact) => [
    artefact.id,
    artefact.matterId,
    artefact.claim,
    artefact.claimType,
    artefact.sourceRef,
    artefact.excerpt,
    artefact.status,
    artefact.checkedOn,
    artefact.verifier,
    artefact.refs.join("; "),
    artefact.hash,
  ]);
  return [
    headers.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ].join("\r\n");
}
