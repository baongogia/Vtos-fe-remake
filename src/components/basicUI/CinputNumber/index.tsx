import React from "react";
import { InputNumber } from "antd";
import type { InputNumberProps } from "antd";

interface MyInputNumberProps
  extends Pick<
    InputNumberProps,
    | "min"
    | "max"
    | "value"
    | "onChange"
    | "placeholder"
    | "disabled"
    | "defaultValue"
  > {}

const CinputNumber: React.FC<MyInputNumberProps> = ({
  min,
  max,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
}) => {
  return (
    <InputNumber
      defaultValue={defaultValue}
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
