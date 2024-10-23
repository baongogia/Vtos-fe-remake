import React, { useState, useEffect } from "react";
import { Input, InputProps } from "antd";
import "./index.scss";

interface InputWithLabelProps extends InputProps {
  label: string;
  defaultValue?: string;
  disabled?: boolean; // Check if disabled to handle that case
}

const CInputLabel: React.FC<InputWithLabelProps> = ({
  label,
  defaultValue,
  onChange,
  disabled,
  ...inputProps
}) => {
  const [hasFocus, setHasFocus] = useState(false);
  const [inputValue, setInputValue] = useState<string | undefined>(
    defaultValue
  );

  useEffect(() => {
    if (defaultValue === undefined) {
      setInputValue(defaultValue);
    }
  }, [defaultValue]);

  return (
    <div className="input-with-label">
      <div className="input-wrapper">
        <Input
          {...inputProps}
          value={inputValue}
          disabled={disabled}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (onChange) {
              onChange(e);
            }
          }}
          onFocus={() => setHasFocus(true)}
          onBlur={() => setHasFocus(false)}
          className="input-field"
        />
        <div
          className={`label 
          ${hasFocus || inputValue || disabled ? "active" : ""} 
          ${disabled ? "disabled" : ""}`}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export default CInputLabel;
