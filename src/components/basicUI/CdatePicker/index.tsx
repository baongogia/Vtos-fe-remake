import React, { useState } from "react";
import { DatePicker } from "antd";
import type { DatePickerProps } from "antd";
import "@/components/styles/CustomSelect.scss";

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
  const [isFocused, setIsFocused] = useState(false);

  const hasValue = !!value || !!defaultValue; // Kiểm tra có giá trị hay không

  return (
    <div
      className={`custom-select-container ${
        hasValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`} // Thêm class "disabled"
    >
      {label && <label className="floating-label">{label}</label>}
      <DatePicker
        defaultValue={defaultValue}
        picker={picker}
        className={`custom-select ${className || ""}`}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsFocused(!!val); // Focus dựa trên giá trị mới
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)} // Xóa trạng thái focus
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        format={format}
        showTime={showTime}
      />
    </div>
  );
};

export default CdatePicker;
