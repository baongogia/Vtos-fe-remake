/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import { getBlock } from "@/services/om/api";
import "@/components/styles/CustomSelect.scss";
import { useTranslations } from "next-intl";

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

type BlockData = {
  blockName: string;
  blockCode: string;
};

const CBlockMultiSelect: React.FC<MySelectProps> = ({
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
  const [blocks, setBlocks] = useState<BlockData[]>([]);
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>(
    defaultValue || []
  );
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const t = useTranslations("MultiSelect");

  // Fetch data from API
  const fetchBlocks = async () => {
    try {
      const res = await getBlock();
      const allData = res.data.data;
      const formattedData: BlockData[] = allData.map(
        (block: { block: string }) => ({
          blockName: block.block || "",
          blockCode: block.block || "",
        })
      );
      setBlocks(formattedData);
    } catch (error) {
      console.error("Error fetching block data:", error);
    }
  };

  useEffect(() => {
    fetchBlocks();
  }, []);

  // Update label floating state
  useEffect(() => {
    setIsLabelFloating(
      !!value?.length || !!selectedValues?.length || defaultValue?.length > 0
    );
  }, [value, selectedValues, defaultValue]);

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
      setSelectedValues([selected]);
      onChange?.([selected], null);
    }
  };

  const [isFocused, setIsFocused] = useState(false);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear={allowClear}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        options={[
          { key: "0", value: null, label: t("all") }, // "ALL"
          ...blocks.map((block, index) => ({
            key: `${block.blockCode}-${index}`,
            value: block.blockName,
            label: block.blockName,
          })),
        ]}
        value={mode === "multiple" ? selectedValues : value} // Xử lý giá trị theo mode
        onChange={(val) => {
          handleChange(
            mode === "multiple"
              ? (val as (string | null)[])
              : (val as string | null)
          );
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        optionFilterProp="label"
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CBlockMultiSelect;
