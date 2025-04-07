"use client";

import { ConfigProvider, theme } from "antd";
import { useEffect, useState } from "react";

export default function AntdThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const htmlElement = document.documentElement;

    // Hàm cập nhật trạng thái dark mode
    const updateDarkMode = () => {
      setIsDarkMode(htmlElement.classList.contains("dark"));
    };

    // Gọi hàm cập nhật lần đầu
    updateDarkMode();

    // Sử dụng MutationObserver để theo dõi sự thay đổi class trên thẻ <html>
    const observer = new MutationObserver(() => {
      updateDarkMode();
    });

    observer.observe(htmlElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Dọn dẹp observer khi component unmount
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      {children}
    </ConfigProvider>
  );
}
