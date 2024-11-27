import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";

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
};

type CategoryData = {
  categoryName: string;
  categoryCode: string;
};

const CcategorySelect: React.FC<MySelectProps> = ({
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
  const [categoryTypes, setCategoryTypes] = useState<CategoryData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  // Fake data for cargo types
  const fakeCargoTypes: CategoryData[] = [
    { categoryName: "Ship Planning", categoryCode: "SP" },
    { categoryName: "Yard Planning", categoryCode: "YP" },
    { categoryName: "Berth Planning", categoryCode: "BP" },
  ];

  useEffect(() => {
    setCategoryTypes(fakeCargoTypes);
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating ? "focused" : ""
      }  ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value === null ? "*" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...categoryTypes.map((categoryTypes, index) => ({
            key: `${categoryTypes.categoryCode}-${index}`,
            value: categoryTypes.categoryCode,
            label: categoryTypes.categoryName,
          })),
        ]}
      />
    </div>
  );
};

export default CcategorySelect;
