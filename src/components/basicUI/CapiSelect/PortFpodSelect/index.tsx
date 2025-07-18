import { getFpod } from "@/services/query/api";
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
  activeLabelBgColor?: string;
};

type portData = {
  portCD: string;
};

const CportFpodSelect: React.FC<MySelectProps> = ({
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
  activeLabelBgColor = "#fff",
}) => {
  const [port, setPort] = useState<portData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchDataCus = async () => {
    try {
      const res = await getFpod();
      const allData = res.data;
      const formattedData: portData[] = allData.map(
        (port: { portCD: string }): portData => ({
          portCD: port.portCD || "",
        })
      );
      setPort(formattedData);
    } catch (error) {
      console.error("Error fetching port data:", error);
    }
  };

  useEffect(() => {
    fetchDataCus();
  }, []);
  const [isFocused, setIsFocused] = useState(false);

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
            (value !== undefined && value !== "") ||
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
        value={value === null ? "" : value}
        onChange={(val, option) => {
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        style={{ height: "36px", ...style }}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "" },
          ...port.map((fpod) => ({
            key: fpod.portCD,
            value: fpod.portCD,
            label: fpod.portCD,
          })),
        ]}
      />
    </div>
  );
};

export default CportFpodSelect;
