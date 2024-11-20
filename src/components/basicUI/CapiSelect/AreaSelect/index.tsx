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
> & {
  label?: string;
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
  allowClear = true,
}) => {
  const [areas, setAreas] = useState<AreaData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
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

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  return (
    <div
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${
        disabled ? "disabled" : ""
      }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear={allowClear}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        options={[
          { key: "0", value: null, label: "*" },
          ...areas.map((area, index) => ({
            key: `${area.areaCode}-${index}`,
            value: area.areaName,
            label: area.areaName,
          })),
        ]}
        value={value}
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
      />
    </div>
  );
};

export default CareaSelect;
