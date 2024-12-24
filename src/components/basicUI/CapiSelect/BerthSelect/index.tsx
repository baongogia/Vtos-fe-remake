/* eslint-disable @typescript-eslint/no-explicit-any */
import "@/components/styles/CustomSelect.scss";
import { getBerth } from "@/services/selectTableApi";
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
};

type berthData = {
  berthCD: string;
};
const CberthSelect: React.FC<MySelectProps> = ({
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
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [listBerth, setListBerth] = useState<berthData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [selectedValues] = useState<(string | null)[]>([]);
  const [isFocused, setIsFocused] = useState(false);

  const fetchBerth = async () => {
    try {
      const res = await getBerth();
      const allData = res.data.data;
      const formattedData: berthData[] = allData.map(
        (berth: { berthCD: string }): berthData => ({
          berthCD: berth.berthCD || "",
        })
      );
      setListBerth(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchBerth();
  }, []);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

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
        value={mode === "multiple" ? selectedValues : value} // Xử lý giá trị theo mode
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...listBerth.map((berthType, index) => ({
            key: `${berthType.berthCD}-${index}`,
            value: berthType.berthCD,
            label: berthType.berthCD,
          })),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CberthSelect;
