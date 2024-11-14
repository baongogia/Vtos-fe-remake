import { getCustomer } from "@/services/ca/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
interface CustomSelectProps extends MySelectProps {
  isOpr?: boolean;
  isOwner?: boolean;
  isAgency?: boolean;
  vatFormat?: boolean;
  nameFormat?: boolean;
  isAll?: boolean;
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
  vatFormat?: boolean;
  nameFormat?: boolean;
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
  vatFormat,
  nameFormat,
  isAll,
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
          vatCD?: string;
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

      const filteredData = formattedData.filter(
        (operator) =>
          (isAll &&
            (operator.isOpr || operator.isAgency || operator.isOwner)) ||
          (isOpr && operator.isOpr) ||
          (isAgency && operator.isAgency) ||
          (isOwner && operator.isOwner)
      );

      setOperators(
        isAll || isOpr || isOwner || isAgency ? filteredData : formattedData
      );
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchOperators();
  }, [isOpr, isOwner, isAgency, isAll]);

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
        ...operators.map((operator) => {
          let label = operator.cusID;
          if (isOwner && vatFormat) {
            label = `${operator.vatCD || ""} - ${operator.cusName}`;
          } else if (isOwner && nameFormat) {
            label = `${operator.cusName}`;
          }
          return {
            key: operator.cusID,
            value: operator.cusID,
            label,
          };
        }),
      ]}
    />
  );
};

export default CoperatorSelect;
