/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, ReactNode } from "react";
import { Input, InputProps } from "antd";
import "./index.scss";
import { FaEye, FaEyeSlash } from "react-icons/fa";

interface InputWithLabelProps extends InputProps {
  label: any;
  defaultValue?: string;
  value?: string; // Thêm thuộc tính value
  disabled?: boolean; // Check if disabled to handle that case
  type?: "text" | "number" | "password";
  activeLabelBgColor?: string; // New prop for label background color
  suffix?: ReactNode;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

const CInputLabel: React.FC<InputWithLabelProps> = ({
  label,
  defaultValue,
  value,
  onChange,
  onBlur,
  disabled,
  type = "text",
  activeLabelBgColor = "#fff", // Default white background
  suffix,
  ...inputProps
}) => {
  const [hasFocus, setHasFocus] = useState(false);
  const [inputValue, setInputValue] = useState<string | undefined>(
    value || defaultValue
  );
  const [showPassword, setShowPassword] = useState(false);
  const shouldForceActive = Boolean(
    suffix || inputProps.onClick || inputProps.readOnly
  );

  useEffect(() => {
    // Cập nhật inputValue khi value thay đổi
    if (value !== undefined) {
      setInputValue(value);
    }
  }, [defaultValue, value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (type === "number") {
      value = value.replace(/[^0-9]/g, "");
    }
    setInputValue(value);
    if (onChange) {
      onChange({
        ...e,
        target: { ...e.target, value },
      });
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setHasFocus(false);
    if (onBlur) {
      onBlur(e);
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="input-with-label">
      <div className="input-wrapper" style={{ position: "relative" }}>
        <Input
          {...inputProps}
          suffix={suffix}
          value={inputValue}
          disabled={disabled}
          onChange={handleInputChange}
          onFocus={() => setHasFocus(true)}
          onBlur={handleBlur}
          type={
            type === "password" ? (showPassword ? "text" : "password") : type
          }
          className="input-field"
        />
        {type === "password" && (
          <div
            onClick={toggleShowPassword}
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
            }}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </div>
        )}
        <div
          className={`label
    ${
      shouldForceActive ||
      hasFocus ||
      (inputValue !== undefined && inputValue !== "") ||
      (defaultValue !== undefined && defaultValue !== "") ||
      disabled
        ? "active"
        : ""
    }
    ${disabled ? "disabled" : ""}`}
          style={{
            // Add inline style to override background color when active
            ...(shouldForceActive ||
            hasFocus ||
            (inputValue !== undefined && inputValue !== "") ||
            (defaultValue !== undefined && defaultValue !== "") ||
            disabled
              ? { background: activeLabelBgColor }
              : {}),
          }}
        >
          <div className="label-text">{label}</div>
        </div>
      </div>
    </div>
  );
};

export default CInputLabel;
