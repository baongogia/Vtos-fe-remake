import { getCargoTypes } from "@/services/om/api"; // Assuming you have a service to fetch cargo types
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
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

type CargoTypeData = {
  cargoTypeName: string;
  cargoTypeCode: string;
};

const CcargoTypeSelect: React.FC<MySelectProps> = ({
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
  const [cargoTypes, setCargoTypes] = useState<CargoTypeData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchCargoTypes = async () => {
    try {
      const res = await getCargoTypes();
      const allData = res.data.data;
      const formattedData: CargoTypeData[] = allData.map(
        (cargoType: { code: string; description: string }): CargoTypeData => ({
          cargoTypeName: cargoType.description || "",
          cargoTypeCode: cargoType.code || "",
        })
      );
      setCargoTypes(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchCargoTypes();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating ? "focused" : ""
      }  ${disabled ? "disabled" : ""}`}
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
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...cargoTypes.map((cargoType, index) => ({
            key: `${cargoType.cargoTypeCode}-${index}`,
            value: cargoType.cargoTypeCode,
            label: cargoType.cargoTypeName,
          })),
        ]}
      />
    </div>
  );
};

export default CcargoTypeSelect;
