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
}: CustomInputProps) {
  return (
    <>
      <Input
        placeholder={placeholder}
        maxLength={maxLength}
        defaultValue={defaultValue}
        style={{ color: origin?.color || "black" }}
      />
    </>
  );
}

export default Cinput;
