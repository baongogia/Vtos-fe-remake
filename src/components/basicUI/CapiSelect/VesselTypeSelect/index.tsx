/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import { getVessel } from "@/services/om/api";
import "@/components/styles/CustomSelect.scss";
import { dtoVessel } from "@/model/om/chon_tau/vessel";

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

type VesselTypeData = {
  vesselType: string;
};

const CselectVesselType: React.FC<MySelectProps> = ({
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
  const [vesselTypes, setVesselTypes] = useState<VesselTypeData[]>([]);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  // Fetch data from API
  const fetchVesselTypes = async () => {
    try {
      const res = await getVessel(); // Gọi API
      const allData = res.data.data;
      const uniqueVesselTypes: VesselTypeData[] = Array.from(
        new Set(allData.map((vessel: dtoVessel) => vessel.vesselType))
      )
        .filter((type): type is string => !!type) // Lọc ra các giá trị không null
        .map((type) => ({ vesselType: type }));

      setVesselTypes(uniqueVesselTypes);
    } catch (error) {
      console.error("Error fetching vessel types:", error);
    }
  };

  useEffect(() => {
    fetchVesselTypes();
  }, []);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const handleChange = (selected: string | null | (string | null)[]) => {
    if (Array.isArray(selected)) {
      // Chế độ multiple
      if (selected.includes(null)) {
        // Nếu chọn '*', chỉ trả về null
        setSelectedValues([null]);
        onChange?.([null], null);
      } else {
        // Nếu không chọn '*', xử lý các giá trị còn lại
        const filteredValues = selected.filter((val) => val !== null);
        setSelectedValues(filteredValues);
        onChange?.(filteredValues, null);
      }
    } else {
      // Chế độ single
      const normalizedValue = selected === "" ? null : selected; // Chuyển "" thành null
      setSelectedValues([normalizedValue]);
      onChange?.([normalizedValue], null);
    }
  };

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear={allowClear}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        options={[
          { key: "0", value: null, label: "*" }, // "ALL"
          ...vesselTypes.map((vessel, index) => ({
            key: `${vessel.vesselType}-${index}`,
            value: vessel.vesselType,
            label:
              vessel.vesselType === "V"
                ? "Tàu"
                : vessel.vesselType === "B"
                ? "Sà Lan"
                : vessel.vesselType,
          })),
        ]}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        value={mode === "multiple" ? selectedValues : value} // Xử lý giá trị theo mode
        onChange={(val) =>
          handleChange(
            mode === "multiple"
              ? (val as (string | null)[])
              : (val as string | null)
          )
        }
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

export default CselectVesselType;
