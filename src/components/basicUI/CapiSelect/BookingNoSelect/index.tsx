import { getBookingNo } from "@/services/query/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";
import "@/components/styles/CustomSelect.scss";

type MySelectProps = Pick<
  SelectProps,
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
> & {
  label?: string;
};

type BookingNoData = {
  bookingNo: string;
};

const BookingNoSelect: React.FC<MySelectProps> = ({
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  style,
  showSearch = true,
  className,
  mode,
  label,
}) => {
  const [bookingNo, setBookingNo] = useState<BookingNoData[]>([]);
  const [isLabelFloating, setIsLabelFloating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    setIsLabelFloating(!!value || value === null);
  }, [value]);
  const fetchBookingNo = async () => {
    try {
      const res = await getBookingNo();
      console.log(res);

      const allData = res.data.data;
      const formattedData: BookingNoData[] = allData.map(
        (bookingNo: { bookingNo: string }): BookingNoData => ({
          bookingNo: bookingNo.bookingNo || "",
        })
      );
      setBookingNo(formattedData);
    } catch (error) {
      console.error("Error fetching operator data:", error);
    }
  };

  useEffect(() => {
    fetchBookingNo();
  }, []);

  return (
    <div
      className={`custom-select-container ${
        isLabelFloating || defaultValue || isFocused ? "focused" : ""
      } ${disabled ? "disabled" : ""}`}
    >
      {label && <label className="floating-label">{label}</label>}
      <Select
        allowClear
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        defaultValue={defaultValue}
        className={`custom-select ${className || ""}`}
        value={value === null ? "*" : value}
        onChange={(val, option) => {
          onChange?.(val, option);
          setIsLabelFloating(!!val || val === null);
        }}
        style={{ height: 36, ...style }}
        placeholder={placeholder}
        disabled={disabled}
        showSearch={showSearch}
        mode={mode}
        optionFilterProp="label"
        options={[
          { key: "0", value: null, label: "*" },
          ...bookingNo.map((bookingNo, index) => ({
            key: `${bookingNo.bookingNo}-${index}`,
            value: bookingNo.bookingNo,
            label: bookingNo.bookingNo,
          })),
        ]}
      />
    </div>
  );
};

export default BookingNoSelect;
