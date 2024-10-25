import React from "react";
import { Radio } from "antd";
import type { RadioProps } from "antd";

type MyRadioProps = Pick<
  RadioProps,
  "checked" | "onChange" | "disabled" | "children" | "className" | "value"
>;

const CRadio: React.FC<MyRadioProps> = ({
  checked,
  onChange,
  disabled,
  children,
  className,
  value,
}) => {
  return (
    <Radio
      value={value}
      className={className}
      checked={checked} // Trạng thái được chọn (checked) của radio
      onChange={onChange} // Hàm xử lý khi giá trị của radio thay đổi
      disabled={disabled} // Vô hiệu hóa radio nếu cần
    >
      {children}
    </Radio>
  );
};

export default CRadio;
