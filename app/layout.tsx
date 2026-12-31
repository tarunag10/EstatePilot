import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "EstatePilot | Private client workspace",
  description:
    "Private client matter management and document drafting demonstration for England and Wales. Sample cases only.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
