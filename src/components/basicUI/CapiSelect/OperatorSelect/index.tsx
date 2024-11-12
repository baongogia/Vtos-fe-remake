import { getOperatorReal } from "@/services/query/api";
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

type OperatorData = {
  id: number;
  cusID: string;
};

const CoperatorSelect: React.FC<MySelectProps> = ({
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
  const [operators, setOperators] = useState<OperatorData[]>([]);
  const fetchOperators = async () => {
    try {
      const res = await getOperatorReal();
      const allData = res.data;
      const formattedData: OperatorData[] = allData.map(
        (operator: { id: number; cusID: string }): OperatorData => ({
          id: operator.id,
          cusID: operator.cusID || "",
        })
      );
      setOperators(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchOperators();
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
      options={operators.map((operator) => ({
        key: operator.id,
        value: operator.id,
        label: operator.cusID,
      }))}
    />
  );
};

export default CoperatorSelect;
