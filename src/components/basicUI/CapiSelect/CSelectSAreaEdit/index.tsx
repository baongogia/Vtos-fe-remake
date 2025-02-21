/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { AutoComplete } from "antd";
import "@/components/styles/CustomSelect.scss";
import { getAreaInfor } from "@/services/selectTableApi";

// Define the AreaData type
interface AreaData {
  area: string;
}

interface AutoCompleteAreaProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
  label?: string;
  allowClear?: boolean;
  onChange?: (value: string) => void;
  onSelectArea?: (selectedArea: AreaData) => void;
}

const CSelectSAreaEdit: React.FC<AutoCompleteAreaProps> = ({
  value,
  placeholder = "",
  disabled,
  style,
  className,
  allowClear,
  label,
  onChange,
  onSelectArea,
}) => {
  const [areaData, setAreaData] = useState<AreaData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);

  const fetchAreaData = async () => {
    try {
      const res = await getAreaInfor();
      const allData = res.data;
      setAreaData(allData);
    } catch (error) {
      console.error("Error fetching area data:", error);
    }
  };

  useEffect(() => {
    fetchAreaData();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <AutoComplete
        className={`custom-auto-complete ${className || ""}`}
        value={value}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(val) => {
          onChange?.(val);
          setIsLabelFloating(!!val);
        }}
        onSelect={(val) => {
          const selectedArea = areaData.find((area) => area.area === val);
          if (selectedArea && onSelectArea) {
            onSelectArea(selectedArea);
          }
        }}
        // defaultValue={""}
        disabled={disabled}
        style={{ height: 36, ...style }}
        placeholder={placeholder}
        options={[
          { key: "all", value: null, label: "" },
          ...areaData.map((area, index) => ({
            key: `${area.area}-${index}`,
            value: area.area,
            label: area.area,
          })),
        ]}
        allowClear={allowClear}
        filterOption={(inputValue, option) => {
          if (!option?.value) return false;
          return option.value
            .toString()
            .toLowerCase()
            .includes(inputValue.toLowerCase());
        }}
      />
    </div>
  );
};

export default CSelectSAreaEdit;
