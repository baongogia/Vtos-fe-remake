import createNextIntlPlugin from "next-intl/plugin";
import withBundleAnalyzerImport from "@next/bundle-analyzer";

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
  sassOptions: {
    additionalData: `$var: red;`,
  },
  reactStrictMode: true,
  productionBrowserSourceMaps: false, // ⛔ Tắt source maps cho browser
  swcMinify: true, // ✅ Dùng SWC để minify

  // experimental: {
  //   rollupOptions: {
  //     output: {
  //       manualChunks(id) {
  //         if (id.includes("node_modules")) {
  //           if (id.includes("react")) {
  //             return "react-vendor";
  //           }
  //           if (id.includes("next-intl")) {
  //             return "intl-vendor";
  //           }
  //           // Add more large dependencies as needed
  //           return "vendor";
  //         }
  //       },
  //       chunkFileNames: "[name]-[hash].js",
  //     },
  //   },
  // },
};

// Apply both plugins
export default withBundleAnalyzer(withNextIntl(nextConfig));
