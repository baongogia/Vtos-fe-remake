/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { DatePicker } from "antd";
import type { DatePickerProps } from "antd";
import "@/components/styles/CustomSelect.scss";
import dayjs from "dayjs";

type MyDatePickerProps = Pick<
  DatePickerProps,
  | "value"
  | "onChange"
  | "placeholder"
  | "disabled"
  | "style"
  | "format"
  | "showTime"
  | "className"
  | "picker"
  | "defaultValue"
  | "allowClear"
  | "disabledDate"
> & {
  label?: any; // Label hiển thị
};

const CdatePicker: React.FC<MyDatePickerProps> = ({
  value,
  onChange,
  picker,
  className,
  disabled,
  style,
  format,
  showTime,
  defaultValue,
  disabledDate,
  label,
}) => {
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(
      Boolean(value && value !== null) || disabled || isFocused
    );
  }, [value, disabled, isFocused]);

  return (
    <div
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${
        disabled ? "disabled" : ""
      }`}
    >
      {label && (
        <label
          style={{
            backgroundColor: disabled ? "transparent" : "",
          }}
          className="floating-label"
        >
          {label}
        </label>
      )}
      <DatePicker
        defaultValue={defaultValue ? dayjs(defaultValue) : null}
        picker={picker}
        className={`custom-select ${className || ""}`}
        value={
          value
            ? typeof value === "string" || value instanceof Date
              ? dayjs(value)
              : value && typeof (value as any)?.isValid === "function"
              ? value
              : dayjs(value)
            : null
        }
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(Boolean(val && val !== null) || Boolean(disabled));
        }}
        disabledDate={disabledDate}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={""}
        disabled={disabled}
        style={style}
        format={format}
        showTime={showTime}
      />
    </div>
  );
};

export default CdatePicker;
