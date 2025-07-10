import "@/components/styles/CustomSelect.scss";
import { getBay } from "@/services/selectTableApi";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
type MySelectProps = Pick<
  SelectProps,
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
> & {
  label?: string;
  block: string;
  localSztp?: string;
  defaultValue?: string;
};

const BayWithBlockSelect: React.FC<MySelectProps> = ({
  value,
  block,
  localSztp,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  label,
}) => {
  const [bay, setBay] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchBay = async () => {
    if (!block) {
      setBay([]);
      return;
    }
    
    try {
      const res = await getBay(block, localSztp || ""); // Use props dynamically
      const allData = res.data || [];
      setBay(allData);
    } catch (error) {
      console.error("Error fetching bay data:", error);
      setBay([]); // Clear options on error
    }
  };

  useEffect(() => {
    fetchBay();
  }, [block, localSztp]);
  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`custom-select ${className || ""}`}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={(bay || []).map((row, index) => ({
          key: `${row}-${index}`,
          value: row,
          label: row,
        }))}
      />
    </div>
  );
};

export default BayWithBlockSelect;
