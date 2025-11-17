import createNextIntlPlugin from "next-intl/plugin";
import withBundleAnalyzerImport from "@next/bundle-analyzer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const withBundleAnalyzer = withBundleAnalyzerImport({
  enabled: process.env.ANALYZE === "true",
});

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cehsoft.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },

  // SASS configuration
  sassOptions: {
    additionalData: `$var: red;`,
  },

  // Basic optimizations
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  swcMinify: true,
  poweredByHeader: false,

  // Output configuration for Docker
  output: "standalone",

  //  Basic experimental features
  experimental: {
    optimizePackageImports: [
      "antd",
      "@ant-design/icons",
      "react-icons",
      "dayjs",
    ],
  },

  //  Basic webpack optimizations
  webpack: (config, { dev, isServer }) => {
    // Path svg
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ["@svgr/webpack"],
    });

    // Path alias
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve(__dirname, "src"),
    };

    // Basic chunk splitting for production
    if (!dev && !isServer) {
      config.optimization.splitChunks = {
        chunks: "all",
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: "vendors",
            priority: 10,
            reuseExistingChunk: true,
          },
        },
      };
    }

    return config;
  },

  //  Remove console.log in production
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },
};

// Apply plugins
export default withBundleAnalyzer(withNextIntl(nextConfig));
