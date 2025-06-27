/* eslint-disable @typescript-eslint/no-explicit-any */
import "@/components/styles/CustomSelect.scss";
import { getDMGTable } from "@/services/selectTableApi";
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  defaultValue?: string;
};

type ContConditionData = {
  gnrlType: string;
  gnrlCode: string;
};

const CcontConditionSelect: React.FC<MySelectProps> = ({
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
  const [contConditions, setContContditions] = useState<ContConditionData[]>(
    []
  );
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchContCondition = async () => {
    try {
      const res = await getDMGTable();
      const allData = res.data.data;
      const formattedData: ContConditionData[] = allData
        .filter((item: any) => item.gnrlType === "DSG")
        .map(
          (contCondition: {
            gnrlCode: string;
            gnrlType: string;
          }): ContConditionData => ({
            gnrlType: contCondition.gnrlType || "",
            gnrlCode: contCondition.gnrlCode || "",
          })
        );
      setContContditions(formattedData);
    } catch (error) {
      console.error("Error fetching cont condition data:", error);
    }
  };

  useEffect(() => {
    fetchContCondition();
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
        className={`custom-select ${className || ""}`}
        value={value === null ? "" : value}
        onChange={(val, option) => {
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "" },
          ...contConditions
            .sort((a, b) => a.gnrlCode.localeCompare(b.gnrlCode))
            .map((contType, index) => ({
              key: `${contType.gnrlCode}-${index}`,
              value: contType.gnrlCode,
              label: contType.gnrlCode,
            })),
        ]}
      />
    </div>
  );
};

export default CcontConditionSelect;
