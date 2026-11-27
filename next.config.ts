import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves a static bundle at https://human-record-log.github.io/
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
