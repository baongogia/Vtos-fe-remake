import React, { useEffect, useState } from "react";
import "./index.scss";
import Link from "antd/es/typography/Link";

interface Category {
  icon: JSX.Element;
  title: string;
  link: string;
}

interface SectionProps {
  openMenu: () => void;
  categories: Category[];
  selectedMenuItem: string;
  onCategoryClick: (category: Category) => void;
  titleIcon?: JSX.Element;
  titleText?: string;
  active?: boolean;
}

const SiderComponents2: React.FC<SectionProps> = ({
  openMenu,
  categories,
  selectedMenuItem,
  onCategoryClick,
}) => {
  // Lấy trạng thái active từ localStorage khi component được mount
  useEffect(() => {
    const savedIndex = localStorage.getItem(`activeIndex_${selectedMenuItem}`);
    if (savedIndex) {
    }
  }, [selectedMenuItem]);

  // Xử lý khi click vào một mục
  const handleClick = (index: number, category: Category) => {
    // Xóa các trạng thái activeIndex cũ từ localStorage
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("activeIndex_")) {
        localStorage.removeItem(key);
      }
    });

    // Cập nhật trạng thái mới
    document.cookie = `_url=${category.link}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
    localStorage.setItem(`activeIndex_${selectedMenuItem}`, index.toString());

    // Gửi sự kiện cập nhật localStorage
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);

    // Gọi callback khi chọn một category
    onCategoryClick(category);
  };

  // Tính toán số cột dựa trên số lượng items và kích thước màn hình
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => {
      window.removeEventListener("resize", checkIsMobile);
    };
  }, []);

  const getGridColumns = () => {
    return categories.length <= 6 ? 3 : 4;
  };

  return (
    <div
      className="section-card"
      style={{
        gridTemplateColumns: isMobile
          ? `repeat(${getGridColumns()}, 1fr)`
          : `repeat(auto-fill, minmax(160px, 1fr))`,
      }}
    >
      {/* Hiển thị danh sách các mục */}
      {categories.map((category, index) => {
        const isActive = window.location.pathname === category.link;
        const content = (
          <div className="item-card__content">
            <div className="item-card__content-icon">{category.icon}</div>
            <span className="item-card__content-title">{category.title}</span>
          </div>
        );

        return (
          <>
            <Link
              href={category.link}
              style={{ color: "white" }}
              className="item-card__link"
            >
              <div
                key={index}
                className={`item-card ${isActive ? "active" : ""}`}
                onClick={() => {
                  openMenu(); // Đóng menu
                  handleClick(index, category); // Xử lý click
                }}
              >
                {content}
              </div>
            </Link>
          </>
        );
      })}
    </div>
  );
};

export default SiderComponents2;
