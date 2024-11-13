import { getContainerType } from "@/services/query/api";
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

type CntrTypeData = {
  code: string;
  description: string;
};

const CntrTypeSelect: React.FC<MySelectProps> = ({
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
  const [cntrType, setCntrType] = useState<CntrTypeData[]>([]);
  const fetchCntrClass = async () => {
    try {
      const res = await getContainerType();
      console.log(res);

      const allData = res.data.data;
      const formattedData: CntrTypeData[] = allData.map(
        (cntrType: { code: string; description: string }): CntrTypeData => ({
          code: cntrType.code || "",
          description: cntrType.description || "",
        })
      );
      setCntrType(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchCntrClass();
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
        ...cntrType.map((cntrType) => ({
          key: cntrType.code,
          value: cntrType.code,
          label: cntrType.description,
        })),
      ]}
    />
  );
};

export default CntrTypeSelect;
