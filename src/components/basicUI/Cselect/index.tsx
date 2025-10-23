/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import "@/components/styles/CustomSelect.scss";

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
  | "maxTagCount"
  | "maxTagPlaceholder"
  | "suffixIcon"
  | "prefix"
  | "loading"
> & {
  label?: any;
  activeLabelBgColor?: string;
};

const Cselect: React.FC<MySelectProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  allowClear,
  placeholder,
  disabled,
  style,
  showSearch,
  className,
  mode,
  label,
  maxTagCount,
  maxTagPlaceholder,
  activeLabelBgColor = "#fff",
  suffixIcon,
  prefix,
  loading,
}) => {
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    // setIsLabelFloating(!!value || value === null);
    setIsLabelFloating(value !== undefined && value !== "" && value !== null);
  }, [value]);

  return (
    <div
      className={`custom-select-container ${
        // isLabelFloating || defaultValue || isFocused ? "focused" : ""
        isLabelFloating ||
        (defaultValue !== undefined &&
          defaultValue !== "" &&
          defaultValue !== null) ||
        isFocused
          ? "focused"
          : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && (
        <label
          className="floating-label"
          style={{
            ...(isFocused || isLabelFloating || defaultValue
              ? { background: activeLabelBgColor }
              : { background: "transparent" }),
          }}
        >
          {label}
        </label>
      )}
      <Select
        allowClear={allowClear}
        defaultValue={defaultValue}
        loading={loading}
        className={`custom-select ${className || ""}`}
        options={options}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          // setIsLabelFloating(!!val || val === null);
          setIsLabelFloating(val !== undefined && val !== "" && val !== null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: "36px", ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        maxTagCount={maxTagCount}
        maxTagPlaceholder={maxTagPlaceholder}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        suffixIcon={suffixIcon}
        prefix={prefix}
      />
    </div>
  );
};

export default Cselect;
