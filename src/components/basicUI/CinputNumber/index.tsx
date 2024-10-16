import React from "react";
import { InputNumber } from "antd";
import type { InputNumberProps } from "antd";

type MyInputNumberProps = Pick<
    InputNumberProps,
    | "min"
    | "max"
    | "value"
    | "onChange"
    | "placeholder"
    | "disabled"
    | "defaultValue"
    | "className"
  >

const CinputNumber: React.FC<MyInputNumberProps> = ({
  min,
  max,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  className,
}) => {
  return (
    <InputNumber
      defaultValue={defaultValue}
      className={className}
      min={min} // Giá trị nhỏ nhất
      max={max} // Giá trị lớn nhất
      value={value} // Giá trị hiện tại
      onChange={onChange} // Hàm callback khi giá trị thay đổi
      placeholder={placeholder} // Văn bản nhắc trong input
      disabled={disabled} // Vô hiệu hóa InputNumber
    />
  );
};

export default CinputNumber;
