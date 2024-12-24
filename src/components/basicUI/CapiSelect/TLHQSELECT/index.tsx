import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { getTLHQTable } from "@/services/selectTableApi";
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

type TLHQData = {
  tlhqCD: string;
  tlhqName: string;
};

const TLHQSelect: React.FC<MySelectProps> = ({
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
  const [tlhqCD, setTLHQ] = useState<TLHQData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchTLHQ = async () => {
    try {
      const res = await getTLHQTable();
      const allData = res.data.data;
      const formattedData: TLHQData[] = allData.map(
        (tlhqCD: { tlhqCD: string; tlhqName: string }): TLHQData => ({
          tlhqName: tlhqCD.tlhqName || "",
          tlhqCD: tlhqCD.tlhqCD || "",
        })
      );
      setTLHQ(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchTLHQ();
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
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...tlhqCD.map((tlhqCD, index) => ({
            key: `${tlhqCD.tlhqCD}-${index}`,
            value: tlhqCD.tlhqCD,
            label: tlhqCD.tlhqName,
          })),
        ]}
      />
    </div>
  );
};

export default TLHQSelect;
