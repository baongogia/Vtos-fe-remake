import React, { useState } from "react";
import { Input, InputProps } from "antd";
import "./index.scss";

interface InputWithLabelProps extends InputProps {
  label: string; // Nhận vào label
}

const CInputLabel: React.FC<InputWithLabelProps> = ({
  label,
  ...inputProps // Nhận tất cả các props còn lại của Input
}) => {
  const [hasFocus, setHasFocus] = useState(false);

  return (
    <div className="input-with-label">
      <div className="input-wrapper">
        <Input
          {...inputProps}
          onFocus={() => setHasFocus(true)}
          onBlur={() => setHasFocus(false)}
          className="input-field"
        />
        {/* Label vẫn nằm trong input */}
        <div
          className={`label 
          ${hasFocus || inputProps.value ? "active" : ""} 
          ${inputProps.disabled ? "disabled" : ""}
          ${inputProps.disabled && inputProps.value ? "active" : ""}`}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export default CInputLabel;
