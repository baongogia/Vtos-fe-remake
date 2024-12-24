import "@/components/styles/CustomSelect.scss";
import { Select } from "antd";
import type { SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";

// Gộp các interface và type
type CAccountSelectProps = Pick<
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
  onSelectAccount?: (selectedData: {
    accountID: string;
    accountName: string;
  }) => void;
};

const CAccountSelect: React.FC<CAccountSelectProps> = ({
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
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  // Fetch data from API
  //   const fetchAccount = async () => {
  //     try {
  //       const res = await getAccount();
  //       const allData = res.data.data;
  //       const formattedData: AccountData[] = allData.map(
  //         (area: { area: string; staffCd: string }) => ({
  //           areaName: area.area || "",
  //           areaCode: area.staffCd || "",
  //         })
  //       );
  //       setAreas(formattedData);
  //     } catch (error) {
  //       console.error("Error fetching area data:", error);
  //     }
  //   };
  //   useEffect(() => {
  //     fetchAreas();
  //   }, []);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const [isFocused, setIsFocused] = useState(false);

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
          { key: "1", value: "abc", label: "CUSTOMER" },
          { key: "2", value: "pop", label: "MANAGER" },
          { key: "3", value: "def", label: "ADMIN" },
        ]}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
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

export default CAccountSelect;
