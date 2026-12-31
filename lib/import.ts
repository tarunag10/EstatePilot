import type { Asset, Ledger } from "./domain.ts";
import { parsePence, validDate } from "./domain.ts";

export type ImportResult<T> = { rows: T[]; errors: string[] };
export const MAX_IMPORT_ROWS = 500;
const OWNERSHIPS: Asset["ownership"][] = ["sole", "joint tenants", "tenants in common", "unknown"];
const LEDGER_KINDS: Ledger["kind"][] = ["realisation", "receipt", "income", "expense", "tax", "distribution"];
const norm = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");

// Small RFC-style CSV reader: quoted cells, doubled quotes, CRLF and LF.
export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"') {
        if (input[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  return rows;
}

function column(headers: string[], aliases: string[]) {
  return headers.findIndex((header) => aliases.includes(header));
}
const cell = (row: string[], index: number) => (index >= 0 && index < row.length ? row[index].trim() : "");

export function importAssetsCsv(
  text: string,
  evidenceIds: string[],
  newId: () => string,
): ImportResult<Asset> {
  const table = parseCsv(text);
  const errors: string[] = [];
  const rows: Asset[] = [];
  if (table.length < 2) return { rows, errors: ["CSV needs a header row and at least one data row."] };
  const headers = table[0].map(norm);
  const col = {
    label: column(headers, ["description", "label", "asset or debt", "asset"]),
    holder: column(headers, ["holder", "asset holder"]),
    type: column(headers, ["type", "liability / type"]),
    ownership: column(headers, ["ownership"]),
    share: column(headers, ["share %", "share", "share percent"]),
    value: column(headers, ["value gbp", "value", "amount gbp", "amount"]),
    date: column(headers, ["valuation date", "date"]),
    evidence: column(headers, ["evidence id", "evidence"]),
  };
  if (col.label < 0 || col.holder < 0)
    return { rows, errors: ["CSV header needs at least Description and Holder columns."] };
  const evidence = new Set(evidenceIds);
  for (let i = 1; i < table.length && rows.length < MAX_IMPORT_ROWS; i++) {
    const row = table[i];
    const where = "Row " + (i + 1) + ": ";
    const label = cell(row, col.label);
    const holder = cell(row, col.holder);
    if (!label || !holder) { errors.push(where + "Description and Holder are required."); continue; }
    const ownershipText = cell(row, col.ownership).toLowerCase() || "unknown";
    if (!OWNERSHIPS.includes(ownershipText as Asset["ownership"])) {
      errors.push(where + "Ownership must be sole, joint tenants, tenants in common or unknown.");
      continue;
    }
    const shareText = cell(row, col.share);
    const share = shareText === "" ? null : Number(shareText);
    if (share !== null && (!Number.isFinite(share) || share < 0 || share > 100)) {
      errors.push(where + "Share % must be a number from 0 to 100.");
      continue;
    }
    const valueText = cell(row, col.value);
    const pence = valueText === "" ? null : parsePence(valueText);
    if (valueText !== "" && pence === null) {
      errors.push(where + "Value GBP must be a non-negative amount with up to two decimal places.");
      continue;
    }
    const date = cell(row, col.date);
    if (date !== "" && !validDate(date)) { errors.push(where + "Valuation date must be YYYY-MM-DD."); continue; }
    const evidenceId = cell(row, col.evidence);
    if (evidenceId && !evidence.has(evidenceId)) {
      errors.push(where + "Evidence ID '" + evidenceId + "' is not in the evidence register.");
      continue;
    }
    const type = cell(row, col.type).toLowerCase();
    rows.push({
      id: newId(),
      label,
      holder,
      ownership: ownershipText as Asset["ownership"],
      sharePct: share,
      pence,
      date,
      evidence: evidenceId,
      liability: type === "liability" || type === "debt",
      history: [],
    });
  }
  if (table.length - 1 > MAX_IMPORT_ROWS) errors.push("Only the first " + MAX_IMPORT_ROWS + " rows were imported.");
  return { rows, errors };
}

export function importLedgerCsv(
  text: string,
  evidenceIds: string[],
  newId: () => string,
): ImportResult<Ledger> {
  const table = parseCsv(text);
  const errors: string[] = [];
  const rows: Ledger[] = [];
  if (table.length < 2) return { rows, errors: ["CSV needs a header row and at least one data row."] };
  const headers = table[0].map(norm);
  const col = {
    description: column(headers, ["description"]),
    kind: column(headers, ["type", "category", "kind"]),
    date: column(headers, ["date", "transaction date"]),
    amount: column(headers, ["amount gbp", "amount", "value gbp", "value"]),
    evidence: column(headers, ["evidence", "evidence id"]),
    account: column(headers, ["account", "bank account"]),
    beneficiary: column(headers, ["beneficiary", "payee"]),
  };
  if (col.description < 0 || col.kind < 0 || col.date < 0)
    return { rows, errors: ["CSV header needs Description, Type and Date columns."] };
  const evidence = new Set(evidenceIds);
  for (let i = 1; i < table.length && rows.length < MAX_IMPORT_ROWS; i++) {
    const row = table[i];
    const where = "Row " + (i + 1) + ": ";
    const description = cell(row, col.description);
    if (!description) { errors.push(where + "Description is required."); continue; }
    const kindText = cell(row, col.kind).toLowerCase();
    if (!LEDGER_KINDS.includes(kindText as Ledger["kind"])) {
      errors.push(where + "Type must be realisation, receipt, income, expense, tax or distribution.");
      continue;
    }
    const date = cell(row, col.date);
    if (!validDate(date)) { errors.push(where + "Date must be YYYY-MM-DD."); continue; }
    const amountText = cell(row, col.amount);
    const pence = amountText === "" ? null : parsePence(amountText);
    if (amountText !== "" && pence === null) {
      errors.push(where + "Amount GBP must be a non-negative amount with up to two decimal places.");
      continue;
    }
    const evidenceId = cell(row, col.evidence);
    if (evidenceId && !evidence.has(evidenceId)) {
      errors.push(where + "Evidence ID '" + evidenceId + "' is not in the evidence register.");
      continue;
    }
    rows.push({
      id: newId(),
      description,
      kind: kindText as Ledger["kind"],
      pence,
      date,
      evidence: evidenceId,
      account: cell(row, col.account),
      beneficiary: cell(row, col.beneficiary),
    });
  }
  if (table.length - 1 > MAX_IMPORT_ROWS) errors.push("Only the first " + MAX_IMPORT_ROWS + " rows were imported.");
  return { rows, errors };
}

export const assetsCsvTemplate = [
  "Description,Holder,Type,Ownership,Share %,Value GBP,Valuation date,Evidence ID",
  "Example savings account,Example Bank (fictional),Asset,sole,,1000.00,2026-01-01,evidence-id",
  "Example loan,Example Lender (fictional),Liability,sole,,250.00,2026-01-01,evidence-id",
].join("\r\n");

export const ledgerCsvTemplate = [
  "Description,Type,Date,Amount GBP,Evidence,Account,Beneficiary",
  "Example receipt,receipt,2026-01-01,100.00,evidence-id,Example account,",
  "Example distribution,distribution,2026-02-01,50.00,evidence-id,Example account,Example beneficiary",
].join("\r\n");
