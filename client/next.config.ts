import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Compile the shared workspace package with the app.
  transpilePackages: ["@nexora/contracts"],
  // Monorepo: tell Next where the workspace root is, so file tracing includes shared packages.
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  // Linting runs once from the root (npm run lint). Avoid running it again during the build.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
