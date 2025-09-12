/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Select, SelectProps } from "antd";
import "@/components/styles/CustomSelect.scss";
import { getCustomer } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface CustomSelectProps extends MySelectProps {
  isOpr?: boolean;
  isOwner?: boolean;
  isAgency?: boolean;
  vatFormat?: boolean;
  nameFormat?: boolean;
  isAll?: boolean;
  label?: any;
  activeLabelBgColor?: string;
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
  activeLabelBgColor = "#fff",
}) => {
  const [operators, setOperators] = useState<OperatorData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchOperators = async () => {
    try {
      const searchFilter = isOpr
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
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && (
        <label
          className="floating-label"
          style={{
            ...(isFocused ||
            value === null ||
            (defaultValue !== undefined && defaultValue !== "") ||
            disabled
              ? { background: activeLabelBgColor }
              : {}),
          }}
        >
          {label}
        </label>
      )}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        onFocus={() => setIsFocused(true)} // Lắng nghe sự kiện focus
        onBlur={() => setIsFocused(false)} // Lắng nghe sự kiện blur
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: "36px", ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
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
        maxTagCount={maxTagCount}
        maxTagPlaceholder={maxTagPlaceholder}
      />
    </div>
  );
};

export default CoperatorSelect;
