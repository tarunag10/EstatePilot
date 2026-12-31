"use client";

import Link from "next/link";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en-GB">
      <body style={{fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif",color:"#1e2430",background:"#fff",margin:0,padding:"48px 20px"}}>
        <main style={{maxWidth:560,margin:"0 auto"}}>
          <p style={{fontSize:12,fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:"#5e6571"}}>EstatePilot</p>
          <h1 style={{fontSize:30,lineHeight:1.2,margin:"8px 0 12px"}}>EstatePilot could not be loaded</h1>
          <p style={{lineHeight:1.55,color:"#3d4553"}}>
            An unexpected problem stopped the application from starting. Saved
            fictional work stays in this browser. Try again, or reload the page.
          </p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:20}}>
            <button onClick={() => retry()} style={{minHeight:40,padding:"8px 14px",border:"1px solid #285da8",borderRadius:6,background:"#285da8",color:"#fff",font:"inherit",fontWeight:600,cursor:"pointer"}}>Try again</button>
            <Link href="/" style={{minHeight:40,display:"inline-flex",alignItems:"center",padding:"8px 14px",border:"1px solid #cdd3dd",borderRadius:6,color:"#19477f",fontWeight:600,textDecoration:"none"}}>Reload workspace</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
