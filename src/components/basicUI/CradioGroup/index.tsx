import React from "react";
import { Radio } from "antd";
import type { RadioGroupProps } from "antd/es/radio";

type MyRadioGroupProps = Pick<
  RadioGroupProps,
  "options" | "value" | "onChange" | "disabled" | "defaultValue" | "className"
>;

const CradioGroup: React.FC<MyRadioGroupProps> = ({
  options,
  value,
  onChange,
  disabled,
  defaultValue,
  className,
}) => {
  return (
    <Radio.Group
      className={className}
      options={options} // Danh sách các lựa chọn cho radio group
      value={value} // Giá trị hiện tại của radio được chọn
      onChange={onChange} // Hàm callback khi giá trị thay đổi
      disabled={disabled} // Tùy chọn để vô hiệu hóa cả nhóm radio
      defaultValue={defaultValue} // Giá trị mặc định của radio group
    />
  );
};

export default CradioGroup;
