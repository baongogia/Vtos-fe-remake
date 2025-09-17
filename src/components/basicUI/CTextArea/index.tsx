import React, { useState, useEffect } from "react";
import { Input } from "antd";
import "./index.scss";

const { TextArea } = Input;

interface TextAreaWithLabelProps extends React.ComponentProps<typeof TextArea> {
  label: string;
  defaultValue?: string;
  value?: string;
  disabled?: boolean;
  rows?: number;
}

const CTextAreaLabel: React.FC<TextAreaWithLabelProps> = ({
  label,
  defaultValue,
  value,
  onChange,
  rows,
  disabled,
  ...textAreaProps
}) => {
  const [hasFocus, setHasFocus] = useState(false);
  const [textAreaValue, setTextAreaValue] = useState<string | undefined>(
    value || defaultValue
  );

  useEffect(() => {
    // Cập nhật textAreaValue khi value thay đổi
    if (value !== undefined) {
      setTextAreaValue(value);
    }
  }, [value, defaultValue]);

  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setTextAreaValue(newValue);
    if (onChange) {
      onChange(e); // Gọi lại hàm onChange từ props
    }
  };

  return (
    <div className="textarea-with-label">
      <div className="textarea-wrapper">
        <TextArea
          {...textAreaProps}
          value={textAreaValue}
          disabled={disabled}
          onChange={handleTextAreaChange}
          onFocus={() => setHasFocus(true)}
          onBlur={() => setHasFocus(false)}
          className="textarea-field"
          rows={rows}
        />
        <div
          className={`label
          ${hasFocus || textAreaValue || disabled ? "active" : ""}
          ${disabled ? "disabled" : ""}`}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export default CTextAreaLabel;
