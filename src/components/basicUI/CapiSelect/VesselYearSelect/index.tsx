import "@/components/styles/CustomSelect.scss";
import { getVesselYear } from "@/services/selectTableApi";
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
  shipCD?: string | null;
};

type VesselYearData = {
  shipYear: number;
};

const CVesselYearSelect: React.FC<MySelectProps> = ({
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
  shipCD,
}) => {
  const [shipYear, setShipYear] = useState<VesselYearData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  useEffect(() => {
    if (shipCD) {
      const fetchVesselYear = async () => {
        try {
          const res = await getVesselYear(shipCD); // Fetch years based on shipCD
          const allData = res.data.data;
          const formattedData: VesselYearData[] = allData.map(
            (yearData: { shipYear: number }): VesselYearData => ({
              shipYear: yearData.shipYear || 0,
            })
          );
          setShipYear(formattedData);
        } catch (error) {
          console.error("Error fetching vessel years:", error);
        }
      };

      fetchVesselYear();
    }
  }, [shipCD]);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value === null ? "*" : value}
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
          ...shipYear.map((yearData, index) => ({
            key: `${yearData.shipYear}-${index}`,
            value: yearData.shipYear,
            label: yearData.shipYear,
          })),
        ]}
      />
    </div>
  );
};

export default CVesselYearSelect;
