import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { getPermissionCategory } from "@/services/sa/api";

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
  moduleCode: string;
  moduleName: string;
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
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);

  const fetchCategoryTypes = async (moduleCode: string = "{moduleCode}") => {
    try {
      const res = await getPermissionCategory(moduleCode);
      console.log(res);
      const allData = res.data;
      const formattedData: CategoryData[] = Object.keys(allData).map((key) => ({
        moduleCode: allData[key].moduleCode || "",
        moduleName: allData[key].moduleName || "",
      }));
      setCategoryTypes(formattedData);
    } catch (error) {
      console.error("Error fetching cargo type data:", error);
    }
  };

  useEffect(() => {
    fetchCategoryTypes();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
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
            key: `${categoryTypes.moduleCode}-${index}`,
            value: categoryTypes.moduleCode,
            label: categoryTypes.moduleName,
          })),
        ]}
      />
    </div>
  );
};

export default CcategorySelect;
