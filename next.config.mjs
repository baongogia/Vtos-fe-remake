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

  // i18n: {
  //   locales: ["en", "vi"], // Khai báo các ngôn ngữ
  //   defaultLocale: "vi",
  // },
};

// Apply both plugins
export default withBundleAnalyzer(withNextIntl(nextConfig));
