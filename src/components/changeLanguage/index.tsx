"use client";

import { useEffect, useState } from "react";
import setLanguageValue from "@/utils/servers/set-language-action";
import { Select } from "antd";

export default function LocaleSwitcher() {
  const [locale, setLocale] = useState<string>("en"); // Giá trị mặc định là "en"

  // Lấy cookie khi component được mount
  useEffect(() => {
    const storedLocale = document.cookie
      .split("; ")
      .find((row) => row.startsWith("language="))
      ?.split("=")[1];

    if (storedLocale) {
      setLocale(storedLocale); // Cập nhật state nếu tìm thấy cookie
    }
  }, []);

  const handleChange = (value: string) => {
    setLanguageValue(value); // Gọi hàm cập nhật ngôn ngữ
    setLocale(value); // Cập nhật state khi người dùng chọn ngôn ngữ mới
    console.log(locale);

    document.cookie = `language=${value}; path=/`; // Cập nhật cookie
  };

  return (
    <Select
      value={locale} // Sử dụng state để theo dõi giá trị
      style={{ width: 120 }}
      onChange={handleChange} // Gọi hàm xử lý khi thay đổi
      options={[
        { value: "en", label: "English" },
        { value: "vi", label: "Tiếng Việt" },
        { value: "jp", label: "日本語" },
      ]}
      dropdownStyle={{ minWidth: 120 }} // Đảm bảo kích thước dropdown
    />
  );
}
