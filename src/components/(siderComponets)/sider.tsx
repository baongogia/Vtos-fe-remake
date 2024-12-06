import React, { useState, useEffect } from "react";
import "./index.scss";
import Link from "next/link";

interface Category {
  icon: JSX.Element;
  title: string;
  link: string;
}

interface SiderComponentsProps {
  categories: Category[];
  titleIcon: JSX.Element;
  titleText: string;
  selectedMenuItem: string; // Nhận key của category hiện tại
  onCategoryClick: (key: string) => void;
}

const SiderComponents: React.FC<SiderComponentsProps> = ({
  categories,
  titleIcon,
  titleText,
  selectedMenuItem, // category key
  onCategoryClick,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Khi reload, lấy activeIndex từ localStorage
  useEffect(() => {
    const savedIndex = localStorage.getItem(`activeIndex_${selectedMenuItem}`);
    if (savedIndex !== null) {
      setActiveIndex(parseInt(savedIndex, 10)); // Lấy activeIndex từ localStorage
    } else {
      setActiveIndex(null); // Nếu chưa có thì set mặc định là 0
    }
  }, [selectedMenuItem]);
  const handleClick = (index: number, category: Category) => {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("activeIndex_")) {
        localStorage.removeItem(key);
      }
    });
    setActiveIndex(index);
    // Loại bỏ dấu gạch đầu tiên nếu có
    // const url = category.link.toString().replace(/^\/+/, "");
    // Lưu URL vào localStorage
    document.cookie = `_url=${category.link}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
    localStorage.setItem(`activeIndex_${selectedMenuItem}`, index.toString());
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);
    onCategoryClick(selectedMenuItem); // Gọi hàm onCategoryClick
  };

  return (
    <div className="sider-main">
      <div className="sider-main__title">
        {titleIcon}
        <p>{titleText}</p>
      </div>
      <div className="sider-main__category">
        {categories.map((category, index) => (
          <div key={index}>
            <Link
              prefetch={false}
              href={category.link}
              className={`category ${activeIndex === index ? "active" : ""}`}
              onClick={() => handleClick(index, category)}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <div className="icon">{category.icon}</div>
              <p>{category.title}</p>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SiderComponents;
