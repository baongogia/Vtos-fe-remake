/* eslint-disable @typescript-eslint/no-explicit-any */

import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { getRow } from "@/services/selectTableApi";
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
  defaultValue?: string;
  block: string;
};

type BayData = {
  bayCode: string;
  bayName: string;
};

const RowByBlockSelect: React.FC<MySelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  block,
  label,
}) => {
  const [row, setRow] = useState<BayData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchCntrClass = async (block: string) => {
    try {
      const searchFilter: any = block
        ? [{ key: "block", type: "ilike", value: block }]
        : [];
      const res = await getRow(searchFilter);
      const allData = res.data.data;
      const formattedData: BayData[] = allData.map(
        (row: { rno: string }): BayData => ({
          bayName: row.rno || "",
          bayCode: row.rno || "",
        })
      );
      setRow(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchCntrClass(block);
  }, [block]);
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
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...row.map((row, index) => ({
            key: `${row.bayCode}-${index}`,
            value: row.bayCode,
            label: row.bayName,
          })),
        ]}
      />
    </div>
  );
};

export default RowByBlockSelect;
