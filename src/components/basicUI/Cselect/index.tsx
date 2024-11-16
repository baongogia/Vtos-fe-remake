import React, { useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import "./index.scss";

type MySelectProps = Pick<
  SelectProps,
  | "options"
  | "value"
  | "onChange"
  | "placeholder"
  | "disabled"
  | "style"
  | "showSearch"
  | "mode"
  | "className"
  | "defaultValue"
  | "allowClear"
> & {
  label?: string; // Thêm label
};

const Cselect: React.FC<MySelectProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch,
  className,
  mode,
  label,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      className={`custom-select-container ${
        isFocused || value ? "focused" : ""
      }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        options={options}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsFocused(!!val);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(!!value)}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
      />
    </div>
  );
};

export default Cselect;
