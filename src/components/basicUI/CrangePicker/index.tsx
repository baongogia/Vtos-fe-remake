import React, { useEffect, useState } from "react";
import { DatePicker } from "antd";
import type { RangePickerProps } from "antd/es/date-picker";
import "./index.scss";
import "@/components/styles/CustomSelect.scss";

const { RangePicker } = DatePicker;

type MyRangePickerProps = Pick<
  RangePickerProps,
  | "value"
  | "onChange"
  | "placeholder"
  | "disabled"
  | "style"
  | "format"
  | "showTime"
  | "className"
  | "defaultValue"
> & {
  label?: string; // Label hiển thị
};

const CRangePicker: React.FC<MyRangePickerProps> = ({
  value,
  onChange,
  className,
  placeholder,
  disabled,
  style,
  format = "YYYY-MM-DD HH:mm",
  showTime = { format: "HH:mm" },
  defaultValue,
  label,
}) => {
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // useEffect(() => {
  //   // Sử dụng Boolean để đảm bảo giá trị là boolean
  //   setIsLabelFloating(Boolean(value || value === null || disabled));
  // }, [value, disabled]);

  useEffect(() => {
    setIsLabelFloating(Boolean(value || isFocused || disabled));
  }, [value, isFocused, disabled]);

  return (
    <div
      // className="range-container"
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${disabled ? "disabled" : ""
        }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <RangePicker
        defaultValue={defaultValue}
        className={className}
        value={value}
        onChange={onChange}
        placeholder={placeholder as [string, string]} // vì RangePicker có 2 placeholder
        disabled={disabled}
        style={{ height: "36px", ...style }}
        format={format}
        showTime={showTime}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />
    </div>

  );
};

export default CRangePicker;
