/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import { getBlock } from "@/services/om/api";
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
  defaultValue?: string;
};

type BlockData = {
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
  showSearch,
  className,
  mode,
  label,
}) => {
  const [blocks, setBlocks] = useState<BlockData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  // Fetch data from API
  const fetchBlocks = async () => {
    try {
      const res = await getBlock();
      const allData = res.data.data;

      // Loại bỏ duplicate dựa trên blockName
      const uniqueBlocks = new Set();
      const formattedData: BlockData[] = [];

      allData.forEach((block: { block: string }) => {
        const blockName = block.block || "";
        if (!uniqueBlocks.has(blockName) && blockName !== "") {
          uniqueBlocks.add(blockName);
          formattedData.push({
            blockName: blockName,
            blockCode: blockName,
          });
        }
      });

      setBlocks(formattedData);
    } catch (error) {
      console.error("Error fetching block data:", error);
    }
  };

  useEffect(() => {
    fetchBlocks();
  }, []);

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
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: "36px", ...style }}
        showSearch={showSearch}
        mode={mode}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        optionFilterProp="label"
        options={[
          ...blocks.map((block) => ({
            key: block.blockCode,
            value: block.blockName,
            label: block.blockName,
          })),
        ]}
      />
    </div>
  );
};

export default CblockSelect;
