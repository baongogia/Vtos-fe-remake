import React from "react";
import { Checkbox } from "antd";
import type { CheckboxProps } from "antd";

type MyCheckBoxProps = Pick<
    CheckboxProps,
    "checked" | "onChange" | "disabled" | "children" | "className"
  >

const CcheckBox: React.FC<MyCheckBoxProps> = ({
  checked,
  onChange,
  disabled,
  children,
  className,
}) => {
  return (
    <Checkbox
      className={className}
      checked={checked} // Trạng thái được chọn (checked) của checkbox
      onChange={onChange} // Hàm xử lý khi giá trị của checkbox thay đổi
      disabled={disabled} // Vô hiệu hóa checkbox nếu cần
    >
      {children}
    </Checkbox>
  );
};

export default CcheckBox;
