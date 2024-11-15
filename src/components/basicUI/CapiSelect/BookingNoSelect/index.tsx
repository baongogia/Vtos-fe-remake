import { getBookingNo } from "@/services/query/api";
import { Select, SelectProps } from "antd";
import React, { useEffect, useState } from "react";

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
>;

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
}) => {
  const [bookingNo, setBookingNo] = useState<BookingNoData[]>([]);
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
    <Select
      allowClear
      defaultValue={defaultValue}
      className={className}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      style={style}
      showSearch={showSearch}
      mode={mode}
      optionFilterProp="label"
      options={[
        { key: "0", value: null, label: "*" }, // Add a null option with an empty label
        ...bookingNo.map((bookingNo) => ({
          key: bookingNo.bookingNo,
          value: bookingNo.bookingNo,
          label: bookingNo.bookingNo,
        })),
      ]}
    />
  );
};

export default BookingNoSelect;
