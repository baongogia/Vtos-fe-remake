import { getFpod } from "@/services/query/api";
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

type portData = {
  portCD: string;
};

const CportFpodSelect: React.FC<MySelectProps> = ({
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
  const [port, setPort] = useState<portData[]>([]);
  const fetchDataCus = async () => {
    try {
      const res = await getFpod();
      const allData = res.data;
      const formattedData: portData[] = allData.map(
        (port: { portCD: string }): portData => ({
          portCD: port.portCD || "",
        })
      );
      setPort(formattedData);
    } catch (error) {
      console.error("Error fetching port data:", error);
    }
  };

  useEffect(() => {
    fetchDataCus();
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
        ...port.map((fpod) => ({
          key: fpod.portCD,
          value: fpod.portCD,
          label: fpod.portCD,
        })),
      ]}
    />
  );
};

export default CportFpodSelect;
