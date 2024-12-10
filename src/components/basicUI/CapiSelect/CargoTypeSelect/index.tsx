/* eslint-disable @typescript-eslint/no-explicit-any */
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
};

type CargoTypeData = {
  cargoTypeName: string;
  cargoTypeCode: string;
};

const CcargoTypeSelect: React.FC<MySelectProps> = ({
  value,
  allowClear = true,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  label,
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [cargoTypes, setCargoTypes] = useState<CargoTypeData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>([]);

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

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const handleChange = (selected: (string | null)[]) => {
    if (selected.includes(null)) {
      // Nếu "ALL" được chọn, đánh dấu tất cả các options
      const allValues = [
        null,
        ...cargoTypes.map((cargoType) => cargoType.cargoTypeName),
      ];
      setSelectedValues(allValues);
      onChange?.(allValues, null);
    } else if (!selected.includes(null)) {
      // Nếu "ALL" bị bỏ chọn
      const filteredValues = selected?.filter((val) => val !== null);
      setSelectedValues(filteredValues);
      onChange?.(filteredValues, null);
    } else {
      // Xử lý các lựa chọn còn lại
      const allValues = cargoTypes.map((cargoType) => cargoType.cargoTypeName);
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
      className={`custom-select-container ${
        isLabelFloating ? "focused" : ""
      }  ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear={allowClear}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={selectedValues}
        onChange={(val) => handleChange(val as (string | null)[])}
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
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CcargoTypeSelect;
