// import React, { useEffect, useState } from "react";

// const CustomSelectCellEditor = (props: any) => {
//   const [value, setValue] = useState<string[]>(props.value);

//   useEffect(() => {
//     props.api.stopEditing(); // Đảm bảo chỉnh sửa kết thúc
//     props.onChange(value); // Gọi callback khi thay đổi
//   }, [value]);

//   return (
//     <select
//       value={value}
//       onChange={(e) => setValue(e.target.value)}
//       style={{ width: "100%" }}
//     >
//       {props.options.map((opt: string) => (
//         <option key={opt} value={opt}>
//           {opt}
//         </option>
//       ))}
//     </select>
//   );
// };

// export default CustomSelectCellEditor;
