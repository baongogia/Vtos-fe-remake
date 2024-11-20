import { getDtlPort } from "@/services/om/api";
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

type portData = {
  portName: string;
  portCode: string;
};

const CportDtlSelect: React.FC<MySelectProps> = ({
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
  const [port, setPort] = useState<portData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);

  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchDataCus = async () => {
    try {
      const res = await getDtlPort();
      const allData = res.data.data;
      const formattedData: portData[] = allData.map(
        (port: { portCD: string; laneCD: string }): portData => ({
          portName: port.portCD || "",
          portCode: port.laneCD || "",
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
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={port.map((port, index) => ({
          key: `${port.portName}-${index}`,
          value: port.portName,
          label: port.portName,
        }))}
      />
    </div>
  );
};

export default CportDtlSelect;
