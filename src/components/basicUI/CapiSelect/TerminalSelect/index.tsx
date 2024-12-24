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

type PortData = {
  portCD: string; // Mã cảng
  portName: string; // Tên cảng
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
  const [ports, setPorts] = useState<PortData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchDataPorts = async () => {
    try {
      const res = await getDtlPort();
      const allData = res.data.data; // Truy cập danh sách `data` từ phản hồi API
      const formattedData: PortData[] = allData.map(
        (port: { portCD: string; portName: string }): PortData => ({
          portCD: port.portCD || "", // Mã cảng
          portName: port.portName || "", // Tên cảng
        })
      );
      setPorts(formattedData); // Lưu danh sách cảng vào state
    } catch (error) {
      console.error("Error fetching port data:", error);
    }
  };

  useEffect(() => {
    fetchDataPorts();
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
          setIsLabelFloating(!!val || val === null);
          onChange?.(val === null ? null : val, option);
        }}
        placeholder={placeholder}
        disabled={disabled}
        style={style}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={ports.map((port) => ({
          key: port.portCD, // Sử dụng `portCD` làm key
          value: port.portCD, // Giá trị của lựa chọn là `portCD`
          label: `${port.portCD} - ${port.portName}`, // Hiển thị cả mã cảng và tên cảng
        }))}
      />
    </div>
  );
};

export default CportDtlSelect;
