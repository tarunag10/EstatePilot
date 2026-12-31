import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun, PageBreak } from "docx";
import { attestation, buildWill, signatureLines, willNotice } from "./will.ts";
import type { Matter } from "./domain.ts";
export const DOCX_MIME="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export async function exportWillDocx(m:Matter):Promise<ArrayBuffer>{
  const d=buildWill(m);
  const p=(text:string)=>new Paragraph({children:[new TextRun({text,font:"Times New Roman",size:24})],spacing:{after:140,line:310}});
  const h=(text:string)=>new Paragraph({text,heading:HeadingLevel.HEADING_2,keepNext:true,spacing:{before:220,after:90}});
  const document=new Document({
    title:d.title, creator:"EstatePilot", description:willNotice,
    styles:{default:{document:{run:{font:"Times New Roman",size:24}},heading2:{run:{font:"Times New Roman",size:26,bold:true,color:"222222"}}}},
    sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1360,bottom:1360,left:1360,right:1360}}},children:[
      new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:willNotice,bold:true,color:"873E34",font:"Arial",size:20})],spacing:{after:280}}),
      new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:d.title,font:"Times New Roman",size:38,bold:true})],spacing:{after:100}}),
      new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:d.reference,color:"555555",size:20})],spacing:{after:340}}),
      ...d.sections.flatMap((s,i)=>[h((i+1)+". "+s.heading),...s.lines.map(p)]),
      h((d.sections.length+1)+". Execution (illustrative only)"),p(attestation),...signatureLines.map(s=>new Paragraph({text:s,spacing:{before:130,after:150}})),
      new Paragraph({children:[new PageBreak()]}),h("Drafting notes — not part of the will"),...d.notes.map(p)
    ]}]
  });
  return Packer.toArrayBuffer(document);
}
