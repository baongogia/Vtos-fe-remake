import createNextIntlPlugin from "next-intl/plugin";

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

  // i18n: {
  //   locales: ["en", "vi"], // Khai báo các ngôn ngữ
  //   defaultLocale: "vi",
  // },
};

export default withNextIntl(nextConfig);
