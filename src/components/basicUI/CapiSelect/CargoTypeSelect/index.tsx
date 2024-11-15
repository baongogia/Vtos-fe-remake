import { getCargoTypes } from "@/services/om/api"; // Assuming you have a service to fetch cargo types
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
>;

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
}) => {
  const [cargoTypes, setCargoTypes] = useState<CargoTypeData[]>([]);
  const fetchCargoTypes = async () => {
    try {
      const res = await getCargoTypes();
      const allData = res.data.data;
      const formattedData: CargoTypeData[] = allData.map(
        (cargoType: { description: string; code: string }): CargoTypeData => ({
          cargoTypeName: cargoType.code || "",
          cargoTypeCode: cargoType.description || "",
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
    <Select
      allowClear
      defaultValue={defaultValue}
      className={className}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      style={style}
      showSearch={showSearch}
      mode={mode}
      optionFilterProp="label"
      options={[
        { key: "0", value: null, label: "*" },
        ...cargoTypes.map((cargoType) => ({
          key: cargoType.cargoTypeCode,
          value: cargoType.cargoTypeCode,
          label: cargoType.cargoTypeName,
        })),
      ]}
    />
  );
};

export default CcargoTypeSelect;
