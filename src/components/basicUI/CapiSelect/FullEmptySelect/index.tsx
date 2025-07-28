import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";
import { useTranslations } from "next-intl";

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



const CFESelect: React.FC<MySelectProps> = ({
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
  const t = useTranslations("FullEmpty")
  const getDomesticOrForeignOptions = () => {
    return [
      {
        value: null,
        label: "*",
      },
      {
        value: "F",
        label: t("full"),
      },
      {
        value: "E",
        label: t("empty"),
      },
    ];
  };
  const options = getDomesticOrForeignOptions();
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);
  const [isFocused, setIsFocused] = useState(false);
  return (
    <div
      className={`custom-select-container ${
        // isLabelFloating || defaultValue || isFocused ? "focused" : ""
        isLabelFloating ||
        (defaultValue !== undefined &&
          defaultValue !== "" &&
          defaultValue !== null) ||
        isFocused
          ? "focused"
          : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value === null ? "" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        optionFilterProp="label"
        options={options}
      />
    </div>
  );
};

export default CFESelect;
