import { getOperator } from "@/services/om/api";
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
  operatorName: string;
  operatorCode: string;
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
      const res = await getOperator();
      const allData = res.data.data;
      const formattedData: OperatorData[] = allData.map(
        (operator: { cusCD: string; laneCD: string }): OperatorData => ({
          operatorName: operator.cusCD || "",
          operatorCode: operator.laneCD || "",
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
        key: operator.operatorCode,
        value: operator.operatorName,
        label: operator.operatorName,
      }))}
    />
  );
};

export default CoperatorSelect;
