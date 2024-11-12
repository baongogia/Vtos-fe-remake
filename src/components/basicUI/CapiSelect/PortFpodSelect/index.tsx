import { getFpodPort } from "@/services/om/api";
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
  portName: string;
  portCode: string;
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
      const res = await getFpodPort();
      const allData = res.data.data;
      const formattedData: portData[] = allData.map(
        (port: { portCD: string; laneCD: string }): portData => ({
          portName: port.portCD || "",
          portCode: port.laneCD || "",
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
      options={port.map((port) => ({
        key: port.portCode,
        value: port.portName,
        label: port.portName,
      }))}
    />
  );
};

export default CportFpodSelect;
