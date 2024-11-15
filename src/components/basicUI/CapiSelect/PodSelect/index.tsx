import { getPod } from "@/services/query/api";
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

type podData = {
  portCD: string;
};

const CPodSelect: React.FC<MySelectProps> = ({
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
  const [pod, setPod] = useState<podData[]>([]);
  const fetchDataCus = async () => {
    try {
      const res = await getPod();
      const allData = res.data;
      const formattedData: podData[] = allData.map(
        (pod: { portCD: string }): podData => ({
          portCD: pod.portCD || "",
        })
      );
      setPod(formattedData);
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
        { key: "0", value: null, label: "*" },
        ...pod.map((port) => ({
          key: port.portCD,
          value: port.portCD,
          label: port.portCD,
        })),
      ]}
    />
  );
};

export default CPodSelect;
