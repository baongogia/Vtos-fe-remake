/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import { getDistinctBlock } from "@/services/om/api"; // API gọi đúng hàm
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
};

type BlockData = {
  block: string; // Chỉnh lại để khớp dữ liệu đầu vào
};

const CDistinctBlockSelect: React.FC<MySelectProps> = ({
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

  // Fetch block data
  const fetchBlocks = async () => {
    try {
      const res = await getDistinctBlock(); // API call
      const allData: BlockData[] = res.data; // Lấy trực tiếp từ res.data nếu đúng định dạng
      setBlocks(allData);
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
        value={value === null ? "*" : value}
        onChange={(val, option) => {
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" }, // Option mặc định
          ...blocks.map((block) => ({
            key: block.block,
            value: block.block,
            label: block.block,
          })),
        ]}
      />
    </div>
  );
};

export default CDistinctBlockSelect;
