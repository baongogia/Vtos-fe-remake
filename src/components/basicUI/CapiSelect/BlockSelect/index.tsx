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
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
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
  const [selectedValues, setSelectedValues] = useState<(string | null)[]>([]);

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

  return (
    <div
      className={`custom-select-container ${isLabelFloating ? "focused" : ""} ${
        disabled ? "disabled" : ""
      }`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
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
