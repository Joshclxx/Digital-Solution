import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure pdfjs-dist is treated as an external package to avoid bundling issues
  serverExternalPackages: ['pdfjs-dist'],
};

export default nextConfig;
