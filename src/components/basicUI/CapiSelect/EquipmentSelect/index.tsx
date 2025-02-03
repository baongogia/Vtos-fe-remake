/* eslint-disable @typescript-eslint/no-explicit-any */
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { getEquipment } from "@/services/selectTableApi";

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
  filterType?: string; // Thêm prop mới để lọc equType1
};

type EquipmentData = {
  equNo: string;
  equType1: string;
};

const CEquipmentSelect: React.FC<MySelectProps> = ({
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
  filterType,
}) => {
  const [equipmentList, setEquipmentList] = useState<EquipmentData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchEquipment = async () => {
    try {
      const res = await getEquipment();
      const allData = res.data.data;
      // const formattedData: EquipmentData[] = allData.map(
      //   (equip: { equNo: string; equType1: string }): EquipmentData => ({
      //     equNo: equip.equNo || "",
      //     equType1: equip.equType1 || "",
      //   })
      // );
      setEquipmentList(allData);
    } catch (error) {
      console.error("Error fetching equipment data:", error);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  return (
    <div
      className={`custom-select-container ${isLabelFloating || defaultValue || isFocused ? "focused" : ""
        } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value}
        onChange={(val, option) => {
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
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
          // { key: "0", value: null, label: "*" },
          ...equipmentList
          .filter((equip) => !filterType || equip.equType1 === filterType) // Lọc theo filterType nếu có
          .map((equip, index) => ({
            key: `${equip.equNo}-${index}`,
            value: equip.equNo,
            label: equip.equNo,
          })),
        ]}
      />
    </div>
  );
};

export default CEquipmentSelect;
