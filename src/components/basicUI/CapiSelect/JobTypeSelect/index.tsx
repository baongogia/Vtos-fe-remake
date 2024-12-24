/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAllJobType } from "@/services/cd/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";

interface CustomSelectProps extends MySelectProps {
  isNameGate?: boolean;
  isNameYard?: boolean;
  isNameQuay?: boolean;
  label?: string;
}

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
  | "maxTagCount"
  | "maxTagPlaceholder"
>;

type JobTypeData = {
  id: string;
  nameGate: string;
  nameYard: string;
  code: string;
  nameQuay: string;
};

const CjobTypeSelect: React.FC<CustomSelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  isNameGate,
  isNameYard,
  isNameQuay,
  label,
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [jobTypes, setjobTypes] = useState<JobTypeData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchJobType = async () => {
    try {
      const res = await getAllJobType();
      const allData = res.data.data;
      setjobTypes(allData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchJobType();
  }, [isNameGate, isNameYard, isNameQuay]);
  const [isFocused, setIsFocused] = useState(false);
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
        className={`custom-select ${className || ""}`}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: "", label: "*" },
          ...jobTypes.map((jobType, index) => {
            let label;
            if (isNameGate) {
              label = jobType.nameGate;
            }
            if (isNameYard) {
              label = jobType.nameYard;
            }
            if (isNameQuay) {
              label = jobType.nameQuay;
            }
            return {
              key: `${jobType.code}-${index}`,
              value: jobType.code,
              label,
            };
          }),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CjobTypeSelect;
