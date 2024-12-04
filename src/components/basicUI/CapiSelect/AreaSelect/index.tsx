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
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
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
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [areas, setAreas] = useState<AreaData[]>([]);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>([]);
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

  const handleChange = (selected: (string | null)[]) => {
    if (selected.includes(null)) {
      // Nếu "ALL" được chọn, đánh dấu tất cả các options
      const allValues = [null, ...areas.map((area) => area.areaName)];
      setSelectedValues(allValues);
      onChange?.(allValues, null);
    } else if (!selected.includes(null)) {
      // Nếu "ALL" bị bỏ chọn
      const filteredValues = selected.filter((val) => val !== null);
      setSelectedValues(filteredValues);
      onChange?.(filteredValues, null);
    } else {
      // Xử lý các lựa chọn còn lại
      const allValues = areas.map((area) => area.areaName);
      if (selected.length === allValues.length) {
        setSelectedValues([null, ...allValues]);
        onChange?.([null, ...allValues], null);
      } else {
        // Nếu bỏ tick một lựa chọn, bỏ tick "ALL"
        setSelectedValues(selected);
        onChange?.(selected, null);
      }
    }
  };

  return (
    <div
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${disabled ? "disabled" : ""
        }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear={allowClear}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        options={[
          { key: "0", value: null, label: "*" }, // "ALL"
          ...areas.map((area, index) => ({
            key: `${area.areaCode}-${index}`,
            value: area.areaName,
            label: area.areaName,
          })),
        ]}
        value={selectedValues}
        onChange={(val) => handleChange(val as (string | null)[])}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CareaSelect;
