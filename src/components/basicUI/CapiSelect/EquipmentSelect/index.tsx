/* eslint-disable @typescript-eslint/no-explicit-any */
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { getEquipment } from "@/services/selectTableApi";

interface CustomSelectProps extends MySelectProps {
  isEquNo?: boolean;
  isEquType1?: boolean;
  label?: string;
}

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
>;

type EquipmentData = {
  id: string;
  equNo: string;
  equType1: string;
  block: string;
  bay: string;
  row: string;
  tier: string;
};

const CEquipmentSelect: React.FC<CustomSelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  isEquNo,
  isEquType1,
  label,
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [equipmentList, setEquipmentList] = useState<EquipmentData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchEquipment = async () => {
    try {
      const res = await getEquipment();
      const allData = res.data.data;
      setEquipmentList(allData);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [isEquNo, isEquType1]);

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
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: "", label: "*" },
          ...equipmentList.map((equipment, index) => {
            let label;
            if (isEquNo) {
              label = equipment.equNo;
            }
            if (isEquType1) {
              label = equipment.equType1;
            }
            return {
              key: `${equipment.id}-${index}`,
              value: equipment.id,
              label,
            };
          }),
        ]}
        maxTagCount={maxTagCount}
        maxTagPlaceholder={maxTagPlaceholder}
      />
    </div>
  );
};

export default CEquipmentSelect;
