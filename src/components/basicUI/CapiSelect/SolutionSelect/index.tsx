/* eslint-disable @typescript-eslint/no-explicit-any */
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  value?: (string | null)[]; // Hỗ trợ null
  defaultValue?: (string | null)[]; // Hỗ trợ null
  onChange?: (value: (string | null)[], event?: any) => void; // Hỗ trợ null
};

const CSolutionSelect: React.FC<MySelectProps> = ({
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
  maxTagCount,
  maxTagPlaceholder,
}) => {
  const t = useTranslations("CSolutionSelect");
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  // Memoized options to avoid recalculating on every render
  const options = useMemo(
    () => [
      { value: "*", label: "*" },
      { value: "1", label: t("pickUpFull") },
      { value: "2", label: t("directImport") },
      { value: "3", label: t("dropAtYard") },
      { value: "4", label: t("directExport") },
      { value: "5", label: t("supplyEmpty") },
      { value: "6", label: t("returnEmpty") },
      { value: "7", label: t("shipTransfer") },
      { value: "8", label: t("storeEmpty") },
      { value: "9", label: t("shipImport") },
      { value: "10", label: t("shipExport") },
    ],
    [t]
  );

  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);

  return (
    <div
      className={`custom-select-container ${isLabelFloating ? "focused" : ""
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
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CSolutionSelect;
