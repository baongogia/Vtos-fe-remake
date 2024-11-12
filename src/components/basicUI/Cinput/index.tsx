import { Input } from "antd";
import React from "react";
import type { InputProps } from "antd";

interface CustomInputProps extends InputProps {
  origin?: {
    color?: string;
  };
  placeholder?: string;
  maxLength?: number;
  defaultValue?: string;
}

function Cinput({
  origin,
  placeholder,
  maxLength,
  defaultValue,
  className,
}: CustomInputProps) {
  return (
    <>
      <Input
        className={className}
        placeholder={placeholder}
        maxLength={maxLength}
        defaultValue={defaultValue}
        style={{ color: origin?.color || "black", height: "36px" }}
      />
    </>
  );
}

export default Cinput;
