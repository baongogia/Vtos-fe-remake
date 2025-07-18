/* eslint-disable @typescript-eslint/no-explicit-any */
import { getCntrClass } from "@/services/ca/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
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
  defaultValue?: string;
};

type CntrClassData = {
  classCode: string;
  className: string;
};

const CntrClassSelect: React.FC<MySelectProps> = ({
  value,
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
  const [cntrClass, setCntrClass] = useState<CntrClassData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchCntrClass = async () => {
    try {
      const res = await getCntrClass();
      const allData = res.data.data;
  
      // Format và sắp xếp dữ liệu theo classCode
      const formattedData: CntrClassData[] = allData
        .map((cntrClass: { classCode: string; className: string }): CntrClassData => ({
          className: cntrClass.className || "",
          classCode: cntrClass.classCode || "",
        }))
        .sort((a: any, b: any) => a.classCode.localeCompare(b.classCode)); // Sắp xếp theo classCode
  
      setCntrClass(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };
  

  useEffect(() => {
    fetchCntrClass();
  }, []);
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
        style={{ height: "36px", ...style }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          // { key: "0", value: null, label: "*" },
          ...cntrClass.map((cntrClass, index) => ({
            key: `${cntrClass.classCode}-${index}`,
            value: cntrClass.classCode,
            label: cntrClass.className,
          })),
        ]}
      />
    </div>
  );
};

export default CntrClassSelect;
