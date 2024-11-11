import React from "react";
import { DatePicker } from "antd";
import type { DatePickerProps } from "antd";

type MyDatePickerProps = Pick<
  DatePickerProps,
  | "value"
  | "onChange"
  | "placeholder"
  | "disabled"
  | "style"
  | "format"
  | "showTime"
  | "className"
  | "picker"
>;

const CdatePicker: React.FC<MyDatePickerProps> = ({
  value,
  onChange,
  picker,
  className,
  placeholder,
  disabled,
  style,
  format,
  showTime,
}) => {
  return (
    <DatePicker
      picker={picker}
      className={className}
      value={value} // Giá trị hiện tại (ngày và/hoặc thời gian được chọn)
      onChange={onChange} // Hàm callback khi chọn ngày hoặc thời gian
      placeholder={placeholder} // Văn bản nhắc trong DatePicker
      disabled={disabled} // Vô hiệu hóa DatePicker
      style={style} // Tùy chỉnh style
      format={format} // Định dạng ngày hoặc thời gian
      showTime={showTime} // Cho phép hiển thị và chọn thời gian
    />
  );
};

export default CdatePicker;
