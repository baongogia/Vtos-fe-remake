import React, { useState, useEffect } from "react";
import { AutoComplete } from "antd";
import "@/components/styles/CustomSelect.scss";

interface AutoCompleteWithLabelProps {
  label: string; // Label cho trường input
  value?: string; // Giá trị hiện tại của input
  placeholder?: string; // Placeholder của input
  defaultValue?: string; // Placeholder của input
  disabled?: boolean; // Vô hiệu hóa input
  style?: React.CSSProperties; // Custom style
  className?: string; // Custom class
  options: { value: string; label: string }[]; // Dữ liệu cho AutoComplete
  onChange?: (value: string) => void; // Callback khi giá trị thay đổi
  onSelect?: (value: string) => void; // Callback khi một lựa chọn được chọn
}

const AutoCompleteWithLabel: React.FC<AutoCompleteWithLabelProps> = ({
  label,
  defaultValue,
  value,
  placeholder,
  disabled,
  style,
  className,
  options,
  onChange,
  onSelect,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [isLabelFloating, setIsLabelFloating] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);

  useEffect(() => {
    setIsLabelFloating(!!inputValue);
  }, [inputValue]);

  useEffect(() => {
    setInputValue(value || ""); // Đồng bộ giá trị props với state nội bộ
  }, [value]);

  const hasOptions = options && options.length > 0; // Kiểm tra nếu có danh sách dữ liệu

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <div className={`auto-complete-wrapper ${hasOptions ? "has-options" : ""}`}>
        <AutoComplete
          className={`custom-auto-complete ${className || ""}`}
          value={inputValue}
          defaultValue={defaultValue}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(val) => {
            setInputValue(val);
            onChange?.(val); // Gọi callback khi giá trị thay đổi
            setIsLabelFloating(!!val);
          }}
          onSelect={(val) => {
            onSelect?.(val); // Gọi callback khi một lựa chọn được chọn
          }}
          disabled={disabled}
          style={{ height: 36, ...style }}
          placeholder={placeholder}
          optionFilterProp="label"
          options={options}
          filterOption={(inputValue, option) => {
            return option?.value
              ? option.value.toLowerCase().includes(inputValue.toLowerCase())
              : false;
          }}
        />
        {hasOptions && <span className="dropdown-arrow"></span>}
      </div>
    </div>
  );
};

export default AutoCompleteWithLabel;
