import "@/components/styles/CustomSelect.scss";
import { getTransitMode } from "@/services/selectTableApi";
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
type TransitModeData = {
  transitCD: string;
  transitName: string;
};

const CTransferPortSelect: React.FC<MySelectProps> = ({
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
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [transitMode, setTransitMode] = useState<TransitModeData[]>([]);

  const fetchtransitMode = async () => {
    try {
      const res = await getTransitMode();
      const allData = res.data.data;
      const formattedData: TransitModeData[] = allData.map(
        (transitMode: {
          transitCD: string;
          transitName: string;
        }): TransitModeData => ({
          transitName: transitMode.transitName || "",
          transitCD: transitMode.transitCD || "",
        })
      );
      setTransitMode(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchtransitMode();
  }, []);

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);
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
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...transitMode.map((transitMode, index) => ({
            key: `${transitMode.transitCD}-${index}`,
            value: transitMode.transitCD,
            label: transitMode.transitName,
          })),
        ]}
      />
    </div>
  );
};

export default CTransferPortSelect;
