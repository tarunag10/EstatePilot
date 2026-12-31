import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "EstatePilot | Private client workspace",
  description:
    "Evidence-led private client workflow demonstration for England and Wales. Fictional cases only.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
