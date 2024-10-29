import React from "react";
import { DatePicker } from "antd";
import type { RangePickerProps } from "antd/es/date-picker";
import "./index.scss";

const { RangePicker } = DatePicker;

type MyRangePickerProps = Pick<
  RangePickerProps,
  | "value"
  | "onChange"
  | "placeholder"
  | "disabled"
  | "style"
  | "format"
  | "showTime"
  | "className"
>;

const CRangePicker: React.FC<MyRangePickerProps> = ({
  value,
  onChange,
  className,
  placeholder,
  disabled,
  style,
  format = "YYYY-MM-DD HH:mm",
  showTime = { format: "HH:mm" },
}) => {
  return (
    <div className="range-container">
      <div  className="text">
      <RangePicker
        className="input-field"
        value={value}
        onChange={onChange}
        placeholder={placeholder as [string, string]} // vì RangePicker có 2 placeholder
        disabled={disabled}
        style={style}
        format={format}
        showTime={showTime}
      />
      </div>
      
    </div>

  );
};

export default CRangePicker;
