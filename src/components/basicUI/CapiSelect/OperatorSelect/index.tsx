/* eslint-disable @typescript-eslint/no-explicit-any */
import { getCustomer } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
interface CustomSelectProps extends MySelectProps {
  isOpr?: boolean;
  isOwner?: boolean;
  isAgency?: boolean;
  vatFormat?: boolean;
  nameFormat?: boolean;
  isAll?: boolean;
  label?: string;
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  cusType?: string;
  defaultValue?: string;
};

type OperatorData = {
  id: number;
  cusCD: string;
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
  label,
  cusType,
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const [operators, setOperators] = useState<OperatorData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchOperators = async () => {
    try {
      const searchFilter: any = isOpr
        ? [
            {
              key: "isOpr",
              type: FilterOperationType.Eq,
              value: true,
            },
          ]
        : [];
      if (isAgency)
        searchFilter.push({
          key: "isAgency",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (isOwner)
        searchFilter.push({
          key: "isOwner",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (cusType === "SHP")
        searchFilter.push({
          key: "isOpr",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (cusType === "SHA")
        searchFilter.push({
          key: "isAgency",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (cusType === "CNS")
        searchFilter.push({
          key: "isOwner",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (cusType === "FWD")
        searchFilter.push({
          key: "isLogis",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (cusType === "TRK")
        searchFilter.push({
          key: "isTrans",
          type: FilterOperationType.Eq,
          value: true,
        });
      if (cusType === "DIF")
        searchFilter.push({
          key: "isOther",
          type: FilterOperationType.Eq,
          value: true,
        });
      const res = await getCustomer(searchFilter);
      const allData = res.data.data;
      setOperators(allData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchOperators();
  }, [isOpr, isOwner, isAgency, isAll, cusType]);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...operators.map((operator, index) => {
            let label = operator.cusCD;
            if (isAll && vatFormat) {
              label = `${operator.vatCD || ""} - ${operator.cusName}`;
            } else if (isOwner && nameFormat) {
              label = `${operator.cusName}`;
            }
            return {
              key: `${operator.cusCD}-${index}`,
              value: operator.cusCD,
              label,
            };
          }),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CoperatorSelect;
