import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // used by the Dockerfile
};

export default nextConfig;
