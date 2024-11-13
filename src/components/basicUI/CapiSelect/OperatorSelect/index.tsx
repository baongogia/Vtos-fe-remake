import { getCustomer } from "@/services/ca/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
interface CustomSelectProps extends MySelectProps {
  isOpr?: boolean;
  isOwner?: boolean;
  isAgency?: boolean;
}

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
  cusName: string;
  vatCD?: string;
  isOpr?: boolean;
  isOwner?: boolean;
  isAgency?: boolean;
};

const CoperatorSelect: React.FC<CustomSelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  isOpr,
  isOwner,
  isAgency,
}) => {
  const [operators, setOperators] = useState<OperatorData[]>([]);
  const fetchOperators = async () => {
    try {
      const res = await getCustomer();
      const allData = res.data.data;

      const formattedData: OperatorData[] = allData.map(
        (operator: {
          id: number;
          cusID: string;
          cusName: string;
          vatCD: string;
          isOpr: boolean;
          isAgency: boolean;
          isOwner: boolean;
        }): OperatorData => ({
          id: operator.id,
          cusID: operator.cusID || "",
          cusName: operator.cusName || "",
          vatCD: operator.vatCD || "",
          isOpr: operator.isOpr,
          isAgency: operator.isAgency,
          isOwner: operator.isOwner,
        })
      );

      // Lọc dữ liệu theo các props `isOpr`, `isAgency`, `isOwner` được truyền vào
      const filteredData = formattedData.filter(
        (operator) =>
          (isOpr && operator.isOpr) ||
          (isAgency && operator.isAgency) ||
          (isOwner && operator.isOwner)
      );

      setOperators(isOpr || isOwner || isAgency ? filteredData : formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchOperators();
  }, [isOpr, isOwner, isAgency]);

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
        ...operators.map((operators) => ({
          key: operators.cusID,
          value: operators.cusID,
          label: isOwner
            ? `${operators.vatCD}-${operators.cusName}`
            : operators.cusName,
        })),
      ]}
    />
  );
};

export default CoperatorSelect;
