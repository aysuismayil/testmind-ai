import type { NextConfig } from "next";

// The public demo on GitHub Pages is a static site: no server and no API key.
const isDemo = process.env.NEXT_PUBLIC_DEMO === "1";

const nextConfig: NextConfig = isDemo
  ? { output: "export", basePath: "/testmind-ai", trailingSlash: true }
  : { output: "standalone" };

export default nextConfig;
