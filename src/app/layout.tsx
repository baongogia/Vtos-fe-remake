import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { ThemeProvider } from "next-themes";
import AntdThemeProvider from "./AntdThemeProvider";
import "@/app/globals.css";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ReduxProvider } from "./StoreProvider";
import Footer from "@/components/layout/footer";
import NotificationHolder from "@/hooks/NotificationHolder";
import { getTitleFromPath } from "@/utils/titleUtils";
import { getServerTitleFromBreadcrumb } from "@/utils/serverBreadcrumbMapping";
import { headers } from "next/headers";
import { Metadata } from "next";

// import BubbleCursor from "@/components/BubbleCursor";

export async function generateMetadata(): Promise<Metadata> {
  const headersList = headers();
  const pathname = headersList.get("x-pathname") || "/";
  const locale = await getLocale();

  // Thử lấy title từ breadcrumb mapping với i18n trước
  let title = await getServerTitleFromBreadcrumb(pathname, locale);

  // Nếu không tìm thấy, fallback về title từ path
  if (title === "VTOS Pro") {
    title = getTitleFromPath(pathname);
  }

  return {
    title,
    description: "Vietnam Terminal Operating System",
    icons: {
      icon: "/assets/logo/logoapp.png",
      shortcut: "/assets/logo/logoapp.png",
      apple: "/assets/logo/logoapp.png",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  // console.log(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="light">
            <ReduxProvider>
              <AntdRegistry>
                <AntdThemeProvider>
                  {/* <BubbleCursor /> */}
                  <NotificationHolder />
                  {children}
                  <Footer />
                </AntdThemeProvider>
              </AntdRegistry>
            </ReduxProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
