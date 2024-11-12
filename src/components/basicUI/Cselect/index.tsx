import React from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";

type MySelectProps = Pick<
  SelectProps,
  | "options"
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
>;

const Cselect: React.FC<MySelectProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch,
  className,
  mode,
}) => {
  return (
    <Select
      allowClear
      defaultValue={defaultValue}
      className={className}
      options={options} // Các lựa chọn cho Select
      value={value} // Giá trị hiện tại được chọn
      onChange={onChange} // Hàm callback khi thay đổi lựa chọn
      placeholder={placeholder} // Nơi hiển thị văn bản nhắc
      disabled={disabled} // Vô hiệu hóa Select
      style={{ height: 36, ...style }} // Set default height to 36px
      showSearch={showSearch} // Cho phép tìm kiếm trong Select
      mode={mode} // Chế độ: multiple, tags, hoặc default
      optionFilterProp="label" // Tìm kiếm theo nhãn của tùy chọn
      // filterSort={(optionA, optionB) =>
      //   String(optionA?.label ?? "")
      //     .toLowerCase()
      //     .localeCompare(String(optionB?.label ?? "").toLowerCase())
      // } // Sắp xếp các tùy chọn theo nhãn
    />
  );
};

export default Cselect;
