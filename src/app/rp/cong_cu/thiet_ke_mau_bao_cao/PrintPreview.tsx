// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { FC, useRef } from "react";
// import ReactGridLayout from "react-grid-layout";
// import AgGridComponent from "@/components/basicUI/cTableAG";
// import { AgGridReact } from "@ag-grid-community/react";
// import { Button } from "antd";
// import "react-grid-layout/css/styles.css";
// import "react-resizable/css/styles.css";
// import html2canvas from "html2canvas";
// // #region Interfaces
// interface ElementData {
//   id: string;
//   content?: string;
//   src?: string;
//   bold?: boolean;
//   italic?: boolean;
//   underline?: boolean;
//   background?: string;
//   color?: string;
//   font?: string;
//   size?: string;
//   lineHeight?: string;
//   textDecoration?: string;
//   align?: "left" | "center" | "right";
//   x: number;
//   y: number;
//   w: number;
//   h: number;
// }

// interface PrintTemplateData {
//   elements: ElementData[];
//   gridConfig: {
//     columnDefs: any[];
//     rowData: any[];
//   };
// }

// interface PrintPreviewProps {
//   printTemplateData: PrintTemplateData;
//   printOrientation: "portrait" | "landscape";
// }
// // #endregion

// export const PrintPreview: FC<PrintPreviewProps> = ({
//   printTemplateData,
//   printOrientation,
// }) => {
//   const { elements, gridConfig } = printTemplateData;
//   const gridRef = useRef<AgGridReact>(null);

//   const [pendingPrint, setPendingPrint] = React.useState(false);

//   const PAGE_WIDTH =
//     printOrientation === "landscape" ? 1123 : window.innerWidth - 45;
//   const PAGE_HEIGHT = printOrientation === "landscape" ? 794 : 1123;

//   // #region Print;
//   // handlePrint moved inside useEffect to avoid dependency issues

//   React.useEffect(() => {
//     if (pendingPrint) {
//       const handlePrint = async () => {
//         const previewElement = document.getElementById("print-preview");
//         if (!previewElement) return;

//         // Ẩn border dashed trước khi chụp
//         previewElement?.querySelectorAll(".react-grid-item").forEach((el) => {
//           (el as HTMLElement).style.border = "none";
//         });
//         // Xóa màu sắc của các phần tử
//         Array.from(previewElement.querySelectorAll("*")).forEach((el) => {
//           const style = getComputedStyle(el);
//           const element = el as HTMLElement;

//           if (style.color.includes("color(")) {
//             element.style.color = "#000";
//           }
//           if (style.backgroundColor.includes("color(")) {
//             element.style.backgroundColor = "transparent";
//           }
//           if (style.borderColor.includes("color(")) {
//             element.style.borderColor = "transparent";
//           }
//         });

//         const canvas = await html2canvas(previewElement, {
//           useCORS: true,
//           scale: 2,
//           logging: false,
//           backgroundColor: null,
//           ignoreElements: (el) => {
//             const style = window.getComputedStyle(el);
//             return style.color.includes("color(");
//           },
//         });

//         const dataUrl = canvas.toDataURL("image/png");

//         const printWindow = window.open("", "_blank", "width=900,height=600");
//         if (!printWindow) return;

//         printWindow.document.write(`
//           <html>
//             <head>
//               <title></title>
//               <style>
//                 @page { size: ${printOrientation}; }
//                 body {
//                   margin: 0;
//                   padding: 0;
//                 }
//                 img {
//                   width: 100%;
//                   height: auto;
//                 }
//               </style>
//             </head>
//             <body>
//               <img src="${dataUrl}" />
//             </body>
//           </html>
//         `);
//         printWindow.document.close();
//         printWindow.onload = () => {
//           printWindow.focus();
//           printWindow.print();
//           printWindow.close();
//           setTimeout(() => {
//             setPendingPrint(false);
//           }, 100);
//         };
//       };

//       const timeout = setTimeout(() => {
//         handlePrint();
//       }, 100); // Delay nhỏ để DOM update xong
//       return () => clearTimeout(timeout);
//     }
//   }, [printOrientation, pendingPrint]);
//   // #endregion
//   return (
//     <>
//       {/* Print button */}
//       <Button
//         type="primary"
//         style={{
//           zIndex: 9999,
//           padding: "6px 12px",
//           width: 100,
//           height: 40,
//         }}
//       >
//         In
//       </Button>
//       {/* Print preview */}
//       {elements ? (
//         <div
//           id="print-preview"
//           className="print-layout only-print"
//           style={{
//             position: "absolute",
//             top: 0,
//             left: "100vw",
//             border: "1px solid #ccc",
//             width: PAGE_WIDTH,
//             height: PAGE_HEIGHT,
//             display: pendingPrint ? "block" : "none",
//             zIndex: -1,
//           }}
//         >
//           <ReactGridLayout
//             key={printOrientation}
//             className="print-layout"
//             layout={elements.map((el) => ({
//               i: el.id,
//               x: el.x,
//               y: el.y,
//               w: el.w,
//               h: el.h,
//               static: true,
//             }))}
//             rowHeight={40}
//             width={
//               printOrientation === "landscape" ? 1123 : window.innerWidth - 45
//             }
//             cols={12}
//             margin={[0, 0]}
//             isDraggable={false}
//             isResizable={false}
//             useCSSTransforms={false}
//             style={{ width: "100%", height: PAGE_HEIGHT, position: "relative" }}
//           >
//             {/* Image */}
//             {elements?.map((el) => {
//               if (el.id === "imageUpload") {
//                 return (
//                   <div key={el.id}>
//                     <div
//                       style={{
//                         backgroundImage: `url(${el.src})`,
//                         width: `${el.w * 100}px`,
//                         height: `${el.h * 30}px`,
//                         backgroundSize: "contain",
//                         backgroundRepeat: "no-repeat",
//                         backgroundPosition: "center",
//                       }}
//                     ></div>
//                   </div>
//                 );
//               }
//               // AG Grid
//               if (el.id === "agGridTable") {
//                 return (
//                   <div key={el.id}>
//                     <div className="ag-theme-alpine">
//                       <AgGridComponent
//                         gridRef={gridRef}
//                         columnDefs={gridConfig.columnDefs || []}
//                         rowData={gridConfig.rowData || []}
//                         columnFlex={1}
//                       />
//                     </div>
//                   </div>
//                 );
//               }
//               // Elements
//               return (
//                 <div key={el.id}>
//                   <div
//                     style={{
//                       fontFamily: el.font,
//                       fontSize: el.size,
//                       color: el.color,
//                       backgroundColor: el.background,
//                       textAlign:
//                         (el.align as React.CSSProperties["textAlign"]) ||
//                         undefined,
//                       lineHeight: el.lineHeight,
//                       textDecoration: el.textDecoration,
//                       boxSizing: "border-box",
//                       overflow: "hidden",
//                       whiteSpace: "pre-wrap",
//                       wordBreak: "break-word",
//                     }}
//                     dangerouslySetInnerHTML={{ __html: el.content || "" }}
//                   />
//                 </div>
//               );
//             })}
//           </ReactGridLayout>
//         </div>
//       ) : (
//         <></>
//       )}
//     </>
//   );
// };
