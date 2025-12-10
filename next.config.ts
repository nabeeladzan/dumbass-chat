import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack is used in dev mode (Next.js 16 default)
  turbopack: {},

  // Webpack config for production builds - ignore node-specific modules
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "sharp$": false,
      "onnxruntime-node$": false,
    };
    return config;
  },
};

export default nextConfig;
