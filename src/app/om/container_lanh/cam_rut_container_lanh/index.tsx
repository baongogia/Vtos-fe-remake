// import React, { useEffect, useState } from "react";
// import { DatePicker as AntDatePicker } from "antd";
// import moment from "moment";

// interface DatePickerEditorProps {
//   value: string; // Giá trị mặc định khi bắt đầu chỉnh sửa
//   onValueChanged: (newValue: string) => void; // Callback để cập nhật giá trị trong AG Grid
//   api: any; // API của AG Grid
// }

// const CustomDatePicker = (props: DatePickerEditorProps) => {
//   const { value, onValueChanged } = props;

//   // Sử dụng useState để kiểm soát giá trị hiện tại trong DatePicker
//   const [date, setDate] = useState(value ? moment(value, "YYYY-MM-DD") : null);

//   useEffect(() => {
//     // Cập nhật lại giá trị khi prop value thay đổi từ AG Grid
//     if (value !== date?.format("YYYY-MM-DD")) {
//       setDate(value ? moment(value, "YYYY-MM-DD") : null);
//     }
//   }, [value]);

//   const handleChange = (date: any, dateString: string) => {
//     // Khi người dùng thay đổi giá trị, gọi onValueChanged để cập nhật giá trị
//     setDate(date);
//     onValueChanged(dateString); // Gửi giá trị mới đã chọn
//   };

//   return (
//     <AntDatePicker
//       value={date} // Hiển thị giá trị hiện tại
//       onChange={handleChange} // Cập nhật giá trị khi người dùng chọn ngày
//       format="DD/MM/YYYY" // Định dạng ngày là "DD/MM/YYYY"
//       style={{ width: "100%" }} // Đảm bảo phần tử chiếm hết chiều rộng của ô trong grid
//     />
//   );
// };

// // Cell editor cho AG Grid
// export const DatePickerEditor = (props: any) => {
//   const { value, onValueChanged } = props;

//   const getValue = () => {
//     // Trả về giá trị khi người dùng chọn xong
//     return value;
//   };

//   return (
//     <div style={{ width: "100%" }}>
//       <CustomDatePicker
//         value={value} // Truyền giá trị mặc định vào từ AG Grid
//         onValueChanged={onValueChanged} // Callback để cập nhật giá trị khi thay đổi
//       />
//     </div>
//   );
// };
