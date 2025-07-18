/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import { getArea } from "@/services/om/api";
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  defaultValue?: string;
};

type AreaData = {
  areaName: string;
  areaCode: string;
};

const CareaSelect: React.FC<MySelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch,
  className,
  mode,
  label,
}) => {
  const [areas, setAreas] = useState<AreaData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  // Fetch data from API
  const fetchAreas = async () => {
    try {
      const res = await getArea();
      const allData = res.data.data;
      const formattedData: AreaData[] = allData.map(
        (area: { area: string; staffCd: string }) => ({
          areaName: area.area || "",
          areaCode: area.staffCd || "",
        })
      );
      setAreas(formattedData);
    } catch (error) {
      console.error("Error fetching area data:", error);
    }
  };

  useEffect(() => {
    fetchAreas();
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
        disabled={disabled}
        style={{ height: "36px", ...style }}
        showSearch={showSearch}
        mode={mode}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "" }, // Adding a null option
          ...areas.map((area) => ({
            key: area.areaCode,
            value: area.areaName,
            label: area.areaName,
          })),
        ]}
      />
    </div>
  );
};

export default CareaSelect;
