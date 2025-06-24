/* eslint-disable @typescript-eslint/no-explicit-any */
import { getDmgCode } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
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
};

type dtoLoadConditionSelect = {
  gnrlNm: string;
  gnrlCode: string;
};

const LoadConditionSelect: React.FC<MySelectProps> = ({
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
  const [condition, setCondition] = useState<dtoLoadConditionSelect[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchCondition = async () => {
    try {
      const searchFilter: any = [
        {
          key: "gnrlType",
          type: FilterOperationType.Contains,
          value: "DSG",
        },
      ];

      const res = await getDmgCode(searchFilter);
      const allData = res.data.data;
      const formattedData: dtoLoadConditionSelect[] = allData.sort(
        (a: any, b: any) => a.gnrlCode.localeCompare(b.gnrlCode)
      ); // Sắp xếp theo classCode
      setCondition(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchCondition();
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
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "" }, // Add a null option with an empty label
          ...condition.map((Condition, index) => ({
            key: `${Condition.gnrlCode}-${index}`,
            value: Condition.gnrlCode,
            label: Condition.gnrlCode,
          })),
        ]}
      />
    </div>
  );
};

export default LoadConditionSelect;
