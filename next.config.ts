import type { NextConfig } from "next";
// Allow the loopback IP and any extra preview hostnames passed in at dev start.
// Next.js blocks dev resources for other origins, which stops the page hydration.
const allowedDevOrigins = [
  "127.0.0.1",
  ...(process.env.ALLOWED_DEV_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
  allowedDevOrigins,
};
export default config;
