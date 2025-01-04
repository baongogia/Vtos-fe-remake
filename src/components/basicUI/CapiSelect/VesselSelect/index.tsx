import "@/components/styles/CustomSelect.scss";
import { getVesselNameBerth } from "@/services/selectTableApi";
import { Select, SelectProps } from "antd";
import React, { useCallback, useEffect, useState } from "react";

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

type VesselData = {
  shipCD: string;
  shipName: string;
};

const CVesselSelect: React.FC<MySelectProps> = ({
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
  const [shipData, setShipData] = useState<VesselData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchVesselName = useCallback(async () => {
    try {
      const res = await getVesselNameBerth();
      const allData = res.data;
      const formattedData: VesselData[] = allData.map(
        (shipData: { shipCD: string; shipName: string }): VesselData => ({
          shipCD: shipData.shipCD || "",
          shipName: shipData.shipName || "",
        })
      );
      setShipData(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  }, []);

  useEffect(() => {
    fetchVesselName();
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
          ...shipData.map((shipData, index) => ({
            key: `${shipData.shipCD}-${index}`,
            value: shipData.shipCD,
            label: shipData.shipCD,
          })),
        ]}
      />
    </div>
  );
};

export default CVesselSelect;
