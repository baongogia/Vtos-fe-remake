/* eslint-disable @typescript-eslint/no-explicit-any */
import "@/components/styles/CustomSelect.scss";
import { dtoMethodDelivery } from "@/model/ca/container/method";
import { getModeTable } from "@/services/selectTableApi";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";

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
  // const t = useTranslations("CSolutionSelect");
  const [modeP, setMode] = useState<dtoMethodDelivery[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value);
  }, [value]);
  const fetchMode = async () => {
    try {
      const res = await getModeTable();
      const allData = res.data.data;
      const formattedData: dtoMethodDelivery[] = allData.map(
        (modeP: {
          cjModeCD: string;
          cjModeName: string;
        }): dtoMethodDelivery => ({
          cjModeName: modeP.cjModeName || "",
          cjModeCD: modeP.cjModeCD || "",
        })
      );
      setMode(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchMode();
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
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          ...modeP.map((mode, index) => ({
            key: `${mode.cjModeCD}-${index}`,
            value: mode.cjModeCD,
            label: mode.cjModeName,
          })),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CSolutionSelect;
