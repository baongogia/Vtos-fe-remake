import "@/components/styles/CustomSelect.scss";
import { getWGroup } from "@/services/ca/api";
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

type WgroupData = {
  wGroupCD: string;
  wGroupName: string;
};

const CwGroupSelect: React.FC<MySelectProps> = ({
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
  const [wGroupTypes, setwGroupTypes] = useState<WgroupData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchWGroupType = async () => {
    try {
      const res = await getWGroup();
      const allData = res.data.data;
      const formattedData: WgroupData[] = allData.map(
        (wGroupType: { wGroupCD: string; wGroupName: string }): WgroupData => ({
          wGroupCD: wGroupType.wGroupCD || "",
          wGroupName: wGroupType.wGroupName || "",
        })
      );
      setwGroupTypes(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchWGroupType();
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
        value={value === null ? "*" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...wGroupTypes.map((wGroupType, index) => ({
            key: `${wGroupType.wGroupCD}-${index}`,
            value: wGroupType.wGroupCD,
            label: wGroupType.wGroupName,
          })),
        ]}
      />
    </div>
  );
};

export default CwGroupSelect;
