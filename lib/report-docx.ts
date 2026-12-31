import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import type { Matter } from "./domain.ts";
import { buildCoverSheet, buildReport, type ReportDocument } from "./report.ts";

export const REPORT_DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const run = (text: string, options: { bold?: boolean; color?: string; size?: number } = {}) =>
  new TextRun({ text, font: "Arial", size: options.size ?? 20, bold: options.bold, color: options.color });

const body = (text: string) =>
  new Paragraph({ children: [run(text)], spacing: { after: 120, line: 300 } });

const heading = (text: string) =>
  new Paragraph({ text, heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 220, after: 80 } });

function table(headers: string[], rows: unknown[][]) {
  const cell = (value: unknown, bold = false) =>
    new TableCell({ children: [new Paragraph({ children: [run(value === "" ? "Not recorded" : String(value ?? "Not recorded"), { bold, size: 18 })] })] });
  const tableRows = [
    new TableRow({ tableHeader: true, children: headers.map(h => cell(h, true)) }),
    ...(rows.length
      ? rows.map(row => new TableRow({ children: row.map(v => cell(v)) }))
      : [new TableRow({ children: [new TableCell({ columnSpan: headers.length, children: [new Paragraph({ children: [run("No records entered.", { size: 18 })] })] })] })]),
  ];
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows });
}

async function buildDocx(doc: ReportDocument): Promise<ArrayBuffer> {
  const children = [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run("ESTATEPILOT / PRIVATE CLIENT", { bold: true, size: 18, color: "5E6571" })], spacing: { after: 120 } }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run(doc.title, { bold: true, size: 34 })], spacing: { after: 80 } }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run(doc.reference, { color: "555555", size: 18 })], spacing: { after: 160 } }),
    new Paragraph({ children: [run(doc.notice, { bold: true, size: 18, color: "72551C" })], spacing: { after: 240 } }),
    ...doc.sections.flatMap(s => [
      heading(s.heading),
      ...s.blocks.flatMap(b => b.kind === "paragraph" ? [body(b.text)] : [table(b.headers, b.rows), body("")]),
    ]),
  ];
  const document = new Document({
    title: doc.title,
    creator: "EstatePilot",
    description: doc.notice,
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 } } },
      children,
    }],
  });
  return Packer.toArrayBuffer(document);
}

export function exportReportDocx(m: Matter): Promise<ArrayBuffer> {
  return buildDocx(buildReport(m));
}
export function exportCoverSheetDocx(m: Matter): Promise<ArrayBuffer> {
  return buildDocx(buildCoverSheet(m));
}
