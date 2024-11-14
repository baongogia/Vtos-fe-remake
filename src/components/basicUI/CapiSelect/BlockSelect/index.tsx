import { getBlock } from "@/services/om/api"; // Assuming you have a service to fetch cargo types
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
>;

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
}) => {
  const [blocks, setblocks] = useState<blockData[]>([]);
  const fetchblocks = async () => {
    try {
      const res = await getBlock();
      const allData = res.data.data;
      const formattedData: blockData[] = allData.map(
        (block: { block: string; staffCd: string }): blockData => ({
          blockName: block.block || "",
          blockCode: block.staffCd || "",
        })
      );
      setblocks(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchblocks();
  }, []);

  return (
    <Select
      allowClear
      defaultValue={defaultValue}
      className={className}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      style={style}
      showSearch={showSearch}
      mode={mode}
      optionFilterProp="label"
      options={[
        { key: "0", value: null, label: "*" }, // Add a null option with an empty label
        ...blocks.map((block) => ({
          key: block.blockCode,
          value: block.blockCode,
          label: block.blockName,
        })),
      ]}
    />
  );
};

export default CblockSelect;
