import type { ButtonProps } from "antd";
import { Button } from "antd";
import React, { useState } from "react";

interface CustomButtonProps extends ButtonProps {
  origin?: {
    color?: string; // Màu chữ mặc định
    bgcolor?: string; // Màu nền mặc định
    hoverBgColor?: string; // Màu nền khi hover
    hoverColor?: string; // Màu chữ khi hover
    border?: string;
    width?: string;
  };
}

const Cbutton: React.FC<CustomButtonProps> = ({
  origin,
  onClick,
  style,
  size,
  children,
  type,
  icon,
  className,
  disabled,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      style={{
        display: "inline-block",
        backgroundColor: isHovered
          ? origin?.hoverBgColor || "#A6E2F7"
          : origin?.bgcolor || "#5DC9EF",
        borderRadius: "4px",
        transition: "background-color 0.3s, color 0.3s",
        textAlign: "center",
        width: origin?.width,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Button
        className={className}
        size={size}
        disabled={disabled}
        type={type}
        onClick={onClick}
        icon={icon}
        style={{
          color: isHovered
            ? origin?.hoverColor || "white"
            : origin?.color || "white",
          backgroundColor: "transparent",
          border: origin?.border || "none",
          borderRadius: "4px",
          height: "36px",
          fontWeight: "bold",
          ...style,
          transition: "color 0.3s",
        }}
      >
        {children}
      </Button>
    </div>
  );
};

export default Cbutton;
