import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { ThemeProvider } from "next-themes";
import AntdThemeProvider from "./AntdThemeProvider";
import "@/app/globals.css";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ReduxProvider } from "./StoreProvider";
import Footer from "@/components/layout/footer";
import NotificationHolder from "@/hooks/NotificationHolder";
// import BubbleCursor from "@/components/BubbleCursor";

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
