import type { NextConfig } from "next";

const localTest = process.env.NODE_ENV === "development" && process.env.ROBOTICS_LOCAL_TEST === "true";

const nextConfig: NextConfig = {
  ...(localTest ? { distDir: ".next-local-test", typescript: { tsconfigPath: "tsconfig.local-test.json" } } : {}),
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
