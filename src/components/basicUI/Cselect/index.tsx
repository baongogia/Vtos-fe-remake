import React from "react";
import { Select } from "antd";
import type { SelectProps } from "antd";

interface MySelectProps
  extends Pick<
    SelectProps,
    | "options"
    | "value"
    | "onChange"
    | "placeholder"
    | "disabled"
    | "style"
    | "showSearch"
    | "mode"
  > {}

const Cselect: React.FC<MySelectProps> = ({
  options,
  value,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch,
  mode,
}) => {
  return (
    <Select
      options={options} // Các lựa chọn cho Select
      value={value} // Giá trị hiện tại được chọn
      onChange={onChange} // Hàm callback khi thay đổi lựa chọn
      placeholder={placeholder} // Nơi hiển thị văn bản nhắc
      disabled={disabled} // Vô hiệu hóa Select
      style={style} // Tùy chỉnh style
      showSearch={showSearch} // Cho phép tìm kiếm trong Select
      mode={mode} // Chế độ: multiple, tags, hoặc default
    />
  );
};

export default Cselect;
