import { Select, SelectProps } from "antd";
import React, { useEffect, useState, useMemo } from "react";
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
};

const CTransferPortSelect: React.FC<MySelectProps> = ({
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
  const t = useTranslations("CTransferPortSelect");
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  // Memoized options to avoid recalculating on every render
  const options = useMemo(
    () => [
      { value: "1", label: t("TO") },
      { value: "2", label: t("TI") },
      { value: "3", label: t("TS") },
      { value: "4", label: t("DT") },
      { value: "5", label: t("CFS") },
    ],
    [t]
  );

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);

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
        options={options}
      />
    </div>
  );
};

export default CTransferPortSelect;
