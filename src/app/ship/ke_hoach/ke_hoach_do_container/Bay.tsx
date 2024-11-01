// // BayContainer.tsx
// "use client";
// import React from "react";
// import "./index.scss";
// import { Card, Col, Row, Typography } from "antd";
// import BaySlot from "./BaySlot";

// const { Text } = Typography;

// interface BayLayoutProps {
//   bayTitle: string;
//   highlightedSlot?: Array<{
//     row: number;
//     column: number;
//     content: {
//       top: string;
//       bottom: string;
//       number: string;
//     };
//     color: string;
//   }>;
//   // hiddenSlots?: Array<{ row: number; column: number }>;
//   // fadedSlots?: Array<{ row: number; column: number }>;
// }

// const BayLayout: React.FC<BayLayoutProps> = ({
//   bayTitle,
//   highlightedSlot,
//   // hiddenSlots = [],
//   // fadedSlots = [],
// }) => {
//   const rows = [86, 84, 82];
//   const columns = [4, 2, 0, 1, 3];
//   const bottomRows = [3, 0, 1];
//   const bottomColumns = [3, 0, 1];

//   // const isHidden = (row: number, column: number) => {
//   //   return hiddenSlots.some((slot) => slot.row === row && slot.column === column);
//   // };

//   // const isFaded = (row: number, column: number) => {
//   //   return fadedSlots.some((slot) => slot.row === row && slot.column === column);
//   // };

//   const getHighlightedSlot = (row: number, column: number) => {
//     return highlightedSlot?.find((slot) => slot.row === row && slot.column === column);
//   };

//   const renderSlot = (row: number, column: number) => {
//     const highlight = getHighlightedSlot(row, column);

//     return (
//       <BaySlot
//         id={`${row}-${column}`}
//         color={highlight ? highlight.color : "#fff"}
//         content={highlight?.content}
//         // isHidden={isHidden(row, column)}
//         // isFaded={isFaded(row, column)}
//       />
//     );
//   };

//   return (
//     <Card style={{ padding: 0, borderColor: "#000", overflow: "hidden", width: "700px", height: "420px" }}>
//       <Text strong style={{ display: "block", textAlign: "center", fontSize: "18px", marginBottom: "8px" }}>
//         {bayTitle}
//       </Text>

//       <Row justify="center" gutter={[0, 8]} style={{ display: "flex", width: "95%", justifyContent: "center", textAlign: "center", fontWeight: "700" }}>
//         <div style={{ display: "flex", width: "64%", marginBottom: "12px", justifyContent: "space-between", textAlign: "center", fontWeight: "700" }}>
//           {columns.map((col) => (
//             <Row key={col} justify="center" gutter={[8, 12]}>
//               <Col key={col} style={{ textAlign: "center", width: "80px" }}>
//                 <Text>{col.toString().padStart(2, "0")}</Text>
//               </Col>
//             </Row>
//           ))}
//         </div>
//       </Row>

//       {rows.map((row) => (
//         <Row key={row} justify="center" gutter={[8, 8]}>
//           {columns.map((col) => (
//             <Col key={col} style={{ textAlign: "center", marginBottom: "12px" }}>
//               {renderSlot(row, col)}
//             </Col>
//           ))}
//           <Col style={{ marginLeft: "8px", marginBottom: "12px", display: "flex", alignItems: "center", fontWeight: "700" }}>
//             <Text>{row}</Text>
//           </Col>
//         </Row>
//       ))}

//       <Row justify="center" gutter={[0, 8]} style={{ marginTop: "12px", display: "flex", width: "95%", justifyContent: "center", textAlign: "center" }}>
//         <div>
//           {bottomRows.map((row) => (
//             <Row key={row} justify="center" gutter={[8, 12]}>
//               {bottomColumns.map((col) => (
//                 <Col key={col} style={{ textAlign: "center", marginBottom: "12px" }}>
//                   {renderSlot(row, col)}
//                 </Col>
//               ))}
//             </Row>
//           ))}
//         </div>
//       </Row>

//       <Row justify="center" gutter={[8, 8]} style={{ display: "flex", width: "92%", justifyContent: "center", textAlign: "center", fontWeight: "700" }}>
//         {bottomRows.map((col) => (
//           <Col key={col} style={{ width: "88px", textAlign: "center" }}>
//             <Text>{col.toString().padStart(2, "0")}</Text>
//           </Col>
//         ))}
//       </Row>
//     </Card>
//   );
// };

// const BayContainer: React.FC = () => {
//   const bayTitles = [
//     "BAY 01",
//     "BAY 05",
//     "BAY 09",
//     "BAY 03 (O2)",
//     "BAY 07 (06)",
//     "BAY 11 (10)",
//     "BAY 11 (10)",
//     "BAY 11 (10)",
//   ];

//   return (
//     <Row gutter={[16, 16]} style={{ padding: "12px", overflow: "auto", borderRadius: "8px" }}>
//       {bayTitles.map((title, index) => (
//         <Col key={index} span={9.5}>
//           <BayLayout bayTitle={title} />
//         </Col>
//       ))}
//     </Row>
//   );
// };


// export default BayContainer;
