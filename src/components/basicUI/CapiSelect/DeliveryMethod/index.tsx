import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { getDeliveryMethod } from "@/services/selectTableApi";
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
> & {
  label?: string;
  defaultValue?: string;
};

type DeliveryMethodData = {
  dMethodCD: string;
  dMethodName: string;
};

const DeliveryMethodSelect: React.FC<MySelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  label,
}) => {
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodData[]>(
    []
  );
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchDeliveryMode = async () => {
    try {
      const res = await getDeliveryMethod();
      const allData = res.data.data;
      const formattedData: DeliveryMethodData[] = allData.map(
        (deliveryMethod: {
          dMethodCD: string;
          dMethodName: string;
        }): DeliveryMethodData => ({
          dMethodCD: deliveryMethod.dMethodCD || "",
          dMethodName: deliveryMethod.dMethodName || "",
        })
      );
      setDeliveryMethod(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchDeliveryMode();
  }, []);
  const [isFocused, setIsFocused] = useState(false);
  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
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
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...deliveryMethod.map((deliveryMethod, index) => ({
            key: `${deliveryMethod.dMethodCD}-${index}`,
            value: deliveryMethod.dMethodCD,
            label: deliveryMethod.dMethodName,
          })),
        ]}
      />
    </div>
  );
};

export default DeliveryMethodSelect;
