import { Button } from "antd";
import React from "react";
import type { ButtonProps } from "antd";

interface CustomButtonProps extends ButtonProps {
  origin?: {
    color?: string; // Màu chữ
    bgcolor?: string; // Màu nền
    hoverBgColor?: string; // Màu nền khi hover
  };
}

const Cbutton: React.FC<CustomButtonProps> = ({
  origin,
  onClick,
  style,
  size,
  children,
  type,
  className,
}) => {
  return (
    <Button
      className={className}
      size={size}
      type={type}
      onClick={onClick} // Sự kiện onClick
      style={{
        color: origin?.color || "white", // Màu chữ mặc định
        backgroundColor: origin?.bgcolor || "#5DC9EF", // Màu nền mặc định
        ...style, // Kết hợp với style từ props
        borderRadius: "4px",
        height: "36px",
        border: "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor =
          origin?.hoverBgColor || origin?.bgcolor || "#A6E2F7"; // Đổi màu khi hover
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = origin?.bgcolor || "#5DC9EF"; // Trở về màu gốc khi không hover
      }}
    >
      {children}
    </Button>
  );
};

export default Cbutton;
