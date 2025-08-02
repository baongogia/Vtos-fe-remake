"use client";

import { useEffect, useState } from "react";
import setLanguageValue from "@/utils/servers/set-language-action";
import { Select } from "antd";
import Image from "next/image";
import "./index.scss";
export default function LocaleSwitcher() {
  const [locale, setLocale] = useState<string>("vi"); // Giá trị mặc định là "en"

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
    <div className="select">
      <Select
        value={locale} // Sử dụng state để theo dõi giá trị
        style={{ width: "98px" }}
        dropdownAlign={{ points: ["tr", "br"] }}
        dropdownRender={(menu) => <div className="custom-dropdown">{menu}</div>}
        onChange={handleChange} // Gọi hàm xử lý khi thay đổi
        options={[
          {
            value: "en",
            label: (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-evenly",
                }}
              >
                <Image
                  src="/assets/image/FlagsE.png"
                  alt="En"
                  width={35}
                  height={25}
                />
                <span
                  style={{
                    padding: "0px 5px",
                  }}
                >
                  Eng
                </span>
              </div>
            ),
          },
          {
            value: "vi",
            label: (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-evenly",
                }}
              >
                <Image
                  src="/assets/image/Flags.png"
                  alt="Vied"
                  width={35}
                  height={25}
                />
                <span
                  style={{
                    padding: "0px 5px",
                  }}
                  className="language-text"
                >
                  Vie
                </span>
              </div>
            ),
          },
        ]}
        dropdownStyle={{ minWidth: 130 }} // Đảm bảo kích thước dropdown
      />
    </div>
  );
}
