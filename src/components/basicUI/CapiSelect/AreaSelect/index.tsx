import { getArea } from "@/services/om/api"; // Assuming you have a service to fetch cargo types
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

type areaData = {
  areaName: string;
  areaCode: string;
};

const CareaSelect: React.FC<MySelectProps> = ({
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
  const [areas, setareas] = useState<areaData[]>([]);
  const fetchareas = async () => {
    try {
      const res = await getArea();
      const allData = res.data.data;
      const formattedData: areaData[] = allData.map(
        (area: { area: string; staffCd: string }): areaData => ({
          areaName: area.area || "",
          areaCode: area.staffCd || "",
        })
      );
      setareas(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchareas();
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
        ...areas.map((area) => ({
          key: area.areaCode,
          value: area.areaCode,
          label: area.areaName,
        })),
      ]}
    />
  );
};

export default CareaSelect;
