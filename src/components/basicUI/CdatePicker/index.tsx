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
> & {
  label?: string; // Label hiển thị
};

const CdatePicker: React.FC<MyDatePickerProps> = ({
  value,
  onChange,
  picker,
  className,
  placeholder,
  disabled,
  style,
  format,
  showTime,
  defaultValue,
  label,
}) => {
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  return (
    <div
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${
        disabled ? "disabled" : ""
      }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <DatePicker
        defaultValue={defaultValue ? dayjs(defaultValue) : null}
        picker={picker}
        className={`custom-select ${className || ""}`}
        value={value ? dayjs(value) : null}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder} // Ẩn placeholder nếu có label
        disabled={disabled}
        style={style}
        format={format}
        showTime={showTime}
      />
    </div>
  );
};

export default CdatePicker;
