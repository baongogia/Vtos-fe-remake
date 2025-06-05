import { getPod } from "@/services/query/api";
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
  | "maxTagCount"
  | "maxTagPlaceholder"
> & {
  label?: string;
  activeLabelBgColor?: string;
};

type podData = {
  portCD: string;
};

const CPodSelect: React.FC<MySelectProps> = ({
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
  activeLabelBgColor = "#fff",
}) => {
  const [pod, setPod] = useState<podData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const [isFocused, setIsFocused] = useState(false);
  const fetchDataCus = async () => {
    try {
      const res = await getPod();
      const allData = res.data;
      const formattedData: podData[] = allData.map(
        (pod: { portCD: string }): podData => ({
          portCD: pod.portCD || "",
        })
      );
      setPod(formattedData);
    } catch (error) {
      console.error("Error fetching port data:", error);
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
            (value !== undefined && value !== "") ||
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
        value={value === null ? "*" : value}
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
          { key: "0", value: null, label: "*" },
          ...pod.map((port) => ({
            key: port.portCD,
            value: port.portCD,
            label: port.portCD,
          })),
        ]}
        maxTagCount={maxTagCount} // Thêm maxTagCount
        maxTagPlaceholder={maxTagPlaceholder} // Thêm maxTagPlaceholder
      />
    </div>
  );
};

export default CPodSelect;
