// // BaySlot.tsx
// import React from "react";
// import { Typography } from "antd";

// const { Text } = Typography;

// interface BaySlotProps {
//   id: string | number;
//   color?: string;
//   content?: {
//     top?: string;
//     bottom?: string;
//     number?: string;
//   };
//   isHidden?: boolean;
//   isFaded?: boolean;
// }

// const BaySlot: React.FC<BaySlotProps> = ({ id, color = "#fff", content, isHidden, isFaded }) => {
//   if (isHidden) return <div style={{ width: "80px", height: "40px" }} />;

//   return (
//     <div
//       style={{
//         width: "80px",
//         height: "40px",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         backgroundColor: color,
//         border: isFaded ? "1px solid #000" : "1.4px solid #000",
//         textAlign: "center",
//         fontSize: "14px",
//         fontWeight: content ? "bold" : "normal",
//       }}
//     >
//       {content ? (
//         <div
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             width: "100%",
//           }}
//         >
//           <div>
//             <div style={{ fontSize: "10px", textAlign: "left" }}>{content.top}</div>
//             <div style={{ fontSize: "10px" }}>{content.bottom}</div>
//           </div>
//           <div style={{ fontSize: "16px", fontWeight: "bold" }}>{content.number}</div>
//         </div>
//       ) : null}
//     </div>
//   );
// };

// export default BaySlot;
