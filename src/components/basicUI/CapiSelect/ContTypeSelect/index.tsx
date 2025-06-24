import { getContainerType } from "@/services/query/api";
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
};

type CntrTypeData = {
  code: string;
  description: string;
};

const CntrTypeSelect: React.FC<MySelectProps> = ({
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
  const [cntrType, setCntrType] = useState<CntrTypeData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchCntrClass = async () => {
    try {
      const res = await getContainerType();
      const allData = res.data;
      const formattedData: CntrTypeData[] = allData.map(
        (cntrType: { code: string; description: string }): CntrTypeData => ({
          code: cntrType.code || "",
          description: cntrType.description || "",
        })
      );
      setCntrType(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };
  console.log(
    "CntrTypeSelect rendered with value:",
    cntrType,
    "defaultValue:",
    defaultValue
  );

  useEffect(() => {
    fetchCntrClass();
  }, []);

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
        value={value === null ? "" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "" }, // Add a null option with an empty label
          ...cntrType.map((cntrType, index) => ({
            key: `${cntrType.code}-${index}`,
            value: cntrType.code,
            label: cntrType.description,
          })),
        ]}
      />
    </div>
  );
};

export default CntrTypeSelect;
