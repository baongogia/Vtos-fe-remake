/* eslint-disable @typescript-eslint/no-explicit-any */
import { getBlock } from "@/services/om/api"; // Assuming you have a service to fetch cargo types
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
  value?: (string | null) | (string | null)[]; // Conditional support for single or array value
  defaultValue?: (string | null) | (string | null)[]; // Conditional support for single or array defaultValue
  onChange?: (value: (string | null) | (string | null)[], event?: any) => void; // Conditional support for single or array onChange
};

type blockData = {
  blockName: string;
  blockCode: string;
};

const CblockSelect: React.FC<MySelectProps> = ({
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
  const [blocks, setblocks] = useState<blockData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [selectedValue, setSelectedValue] = useState<
    (string | null) | (string | null)[]
  >(mode === "multiple" ? [] : "");

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchlocks = async () => {
    try {
      const res = await getBlock();
      const allData = res.data.data;
      const formattedData: blockData[] = allData.map(
        (block: { block: string }): blockData => ({
          blockName: block.block || "",
          blockCode: block.block || "",
        })
      );
      setblocks(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchlocks();
  }, []);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const handleChange = (selected: string | null | (string | null)[]) => {
    let finalValue: (string | null) | (string | null)[] = null;
    if (Array.isArray(selected)) {
      // For multiple mode, handle as array
      finalValue = selected.filter(Boolean); // Filter out null/empty values
    } else {
      // For single mode, just take the selected value
      finalValue = selected || null; // Handle null case for single value
    }
    setSelectedValue(finalValue);
    onChange?.(finalValue, null); // Trigger the parent's onChange
  };

  // Set correct value based on mode
  const valueToUse =
    mode === "multiple" ? (Array.isArray(value) ? value : []) : value || null;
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
        value={mode === "multiple" ? selectedValue : valueToUse} // Xử lý giá trị theo mode
        onChange={(val) =>
          handleChange(
            mode === "multiple"
              ? (val as (string | null)[])
              : (val as string | null)
          )
        }
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...blocks.map((block, index) => ({
            key: `${block.blockCode}-${index}`,
            value: block.blockName,
            label: block.blockName,
          })),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CblockSelect;
