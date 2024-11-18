import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import "@/app/globals.css";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ReduxProvider } from "./StoreProvider";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  console.log(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <ReduxProvider>
            <AntdRegistry>{children}</AntdRegistry>
          </ReduxProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
