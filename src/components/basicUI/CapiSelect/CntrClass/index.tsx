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

type CntrClassData = {
  cntrClassName: string;
  cntrClassCode: string;
};

const CntrClassSelect: React.FC<MySelectProps> = ({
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
  const [cntrClass, setCntrClass] = useState<CntrClassData[]>([]);
  const fetchCntrClass = async () => {
    try {
      //   const res = await getOperator();
      //   const allData = res.data.data;
      const allData = [
        { id: "1", value: "Import" },
        { id: "2", value: "Storage Empty" },
        { id: "3", value: "Export" },
        { id: "4", value: "Import Storage" },
        { id: "5", value: "Empty" },
      ];
      const formattedData: CntrClassData[] = allData.map(
        (cntrClass: { id: string; value: string }): CntrClassData => ({
          cntrClassName: cntrClass.value || "",
          cntrClassCode: String(cntrClass.id) || "",
        })
      );
      setCntrClass(formattedData);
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
        ...cntrClass.map((cntrClass) => ({
          key: cntrClass.cntrClassCode,
          value: cntrClass.cntrClassCode,
          label: cntrClass.cntrClassName,
        })),
      ]}
    />
  );
};

export default CntrClassSelect;
