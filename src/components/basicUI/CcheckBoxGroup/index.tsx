import React from "react";
import { Checkbox } from "antd";
import type { CheckboxGroupProps } from "antd/es/checkbox";

type MyCheckBoxGroupProps = Pick<
    CheckboxGroupProps,
    "options" | "value" | "onChange" | "disabled" | "defaultValue" | "className"
  >

const CcheckBoxGroup: React.FC<MyCheckBoxGroupProps> = ({
  options,
  value,
  onChange,
  disabled,
  defaultValue,
  className,
}) => {
  return (
    <Checkbox.Group
      className={className}
      options={options} // Danh sách các lựa chọn cho checkbox group
      value={value} // Giá trị hiện tại của các checkbox được chọn
      onChange={onChange} // Hàm callback khi giá trị thay đổi
      disabled={disabled} // Tùy chọn để vô hiệu hóa cả nhóm checkbox
      defaultValue={defaultValue} // Giá trị mặc định của checkbox group
    />
  );
};

export default CcheckBoxGroup;
