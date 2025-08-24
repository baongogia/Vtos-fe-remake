import "@/components/styles/CustomSelect.scss";
import { getContCondition } from "@/services/query/api";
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
  valueMain?: string | string[] | number | number[] | null;
  activeLabelBgColor?: string;
};

type dmgCodeData = {
  value: string;
  label: string;
};

const CDmgCodeSelect: React.FC<MySelectProps> = ({
  valueMain,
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
  activeLabelBgColor = "#fff",
}) => {
  const [dmgCode, setDmgCode] = useState<dmgCodeData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!valueMain || valueMain === null);
  }, [valueMain]);
  const [isFocused, setIsFocused] = useState(false);
  const fetchDataCus = async () => {
    try {
      const res = await getContCondition();
      const allData = res.data.data;
      const formattedData: dmgCodeData[] = allData.map(
        (dmgCode: { label: string; value: string }): dmgCodeData => ({
          value: dmgCode.value || "",
          label: dmgCode.label || "",
        })
      );
      setDmgCode(formattedData);
    } catch (error) {
      console.error("Error fetching dmgCode data:", error);
    }
  };

  useEffect(() => {
    fetchDataCus();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && (
        <label
          style={{
            backgroundColor: isFocused ? activeLabelBgColor : "transparent",
            ...(isFocused ||
            (valueMain !== undefined && valueMain !== "") ||
            (defaultValue !== undefined && defaultValue !== "") ||
            disabled
              ? { background: activeLabelBgColor }
              : {}),
          }}
          className="floating-label"
        >
          {label}
        </label>
      )}
      <Select
        allowClear
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={valueMain}
        onChange={(val, option) => {
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: 36, ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        options={[
          ...dmgCode.map((dmgCode) => ({
            key: dmgCode.value,
            value: dmgCode.value,
            label: dmgCode.label,
          })),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CDmgCodeSelect;
