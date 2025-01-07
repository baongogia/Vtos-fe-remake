// "use client";
// import React, { useState, useMemo, useRef, useEffect } from "react";
// import { AgGridReact } from "@ag-grid-community/react";
// import { ModuleRegistry } from "@ag-grid-community/core";
// import { ClientSideRowModelModule } from "@ag-grid-community/client-side-row-model";
// import "@ag-grid-community/styles/ag-grid.css";
// import "@ag-grid-community/styles/ag-theme-alpine.css";

// // Đăng ký module của AG Grid
// ModuleRegistry.registerModules([ClientSideRowModelModule]);

// const AgGridRangeSelection = () => {
//   const [rowData, setRowData] = useState([
//     { athlete: "Usain Bolt", sport: "Sprinting", age: 34 },
//     { athlete: "Michael Phelps", sport: "Swimming", age: 36 },
//     { athlete: "Simone Biles", sport: "Gymnastics", age: 25 },
//   ]);

//   const [columnDefs] = useState([
//     { field: "athlete", headerName: "Athlete" },
//     { field: "sport", headerName: "Sport" },
//     { field: "age", headerName: "Age" },
//   ]);

//   const gridWrapperRef = useRef<HTMLDivElement>(null); // Tham chiếu đến vùng chứa bảng
//   const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
//   const [isSelecting, setIsSelecting] = useState(false);

//   const handleMouseDown = (event: any) => {
//     if (event.rowIndex != null && event.colDef?.field) {
//       const cellId = `${event.rowIndex}-${event.colDef.field}`;
//       // Reset vùng chọn với ô hiện tại
//       setSelectedCells(new Set([cellId]));
//       setIsSelecting(true); // Bật chế độ kéo chọn
//     }
//   };

//   const handleMouseOver = (event: any) => {
//     if (isSelecting && event.rowIndex != null && event.colDef?.field) {
//       const cellId = `${event.rowIndex}-${event.colDef.field}`;
//       setSelectedCells((prev) => {
//         const newSet = new Set(prev);
//         newSet.add(cellId); // Thêm ô vào vùng chọn
//         return newSet;
//       });
//     }
//   };

//   const handleMouseUp = () => {
//     setIsSelecting(false); // Kết thúc chế độ kéo chọn
//   };

//   // Đặt trạng thái rỗng khi nhấp bên ngoài vùng bảng
//   const handleClickOutside = (event: MouseEvent) => {
//     if (
//       gridWrapperRef.current &&
//       !gridWrapperRef.current.contains(event.target as Node)
//     ) {
//       setSelectedCells(new Set()); // Xóa tất cả ô được chọn
//     }
//   };

//   // Lắng nghe sự kiện
//   useEffect(() => {
//     document.addEventListener("mousedown", handleClickOutside);
//     document.addEventListener("keydown", handleKeyDown);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//       document.removeEventListener("keydown", handleKeyDown);
//     };
//   }, [selectedCells, rowData]);

//   // Định nghĩa các thuộc tính cột mặc định
//   const defaultColDef = useMemo(
//     () => ({
//       flex: 1,
//       resizable: true,
//       editable: false,
//       cellStyle: (params: any) => {
//         const cellId = `${params.rowIndex}-${params.colDef.field}`;
//         if (selectedCells.has(cellId)) {
//           // Màu cho các ô được chọn
//           return {
//             backgroundColor: "#d3ebf5", // Màu xanh nhạt
//             border: "1px solid #0074d9", // Đường viền xanh
//           };
//         } else {
//           // Màu mặc định cho các ô không được chọn
//           return {
//             backgroundColor: "white", // Màu trắng mặc định
//             border: "1px solid transparent", // Không hiển thị viền
//           };
//         }
//       },
//     }),
//     [selectedCells]
//   );

//   // Xử lý Ctrl + C và Ctrl + V
//   const handleKeyDown = (event: KeyboardEvent) => {
//     if (event.ctrlKey && event.key === "c") {
//       const clipboardData: string[] = [];
//       selectedCells.forEach((cellId) => {
//         const [rowIndex, field] = cellId.split("-");
//         const rowNode = gridWrapperRef.current?.querySelector(
//           `[row-index="${rowIndex}"] [col-id="${field}"]`
//         );
//         if (rowNode) {
//           clipboardData.push((rowNode as HTMLElement).innerText);
//         }
//       });
//       if (clipboardData.length > 0) {
//         navigator.clipboard.writeText(clipboardData.join("\t")).then(() => {
//           console.log("Copied to clipboard!");
//         });
//       }
//     }

//     if (event.ctrlKey && event.key === "v") {
//       navigator.clipboard.readText().then((data) => {
//         const pastedData = data.split("\t");
//         const newData = [...rowData];
//         Array.from(selectedCells).forEach((cellId, index) => {
//           const [rowIndex, field] = cellId.split("-");
//           if (newData[parseInt(rowIndex)]) {
//             newData[parseInt(rowIndex)][field] = pastedData[index] || "";
//           }
//         });
//         setRowData(newData);
//       });
//     }
//   };

//   return (
//     <div
//       ref={gridWrapperRef} // Tham chiếu đến vùng chứa bảng
//       onMouseUp={handleMouseUp} // Xử lý khi chuột được nhả
//       className="ag-theme-alpine"
//       style={{ height: 400, width: "100%" }}
//     >
//       <AgGridReact
//         rowData={rowData}
//         columnDefs={columnDefs}
//         defaultColDef={defaultColDef}
//         onCellMouseDown={handleMouseDown} // Sự kiện bắt đầu chọn
//         onCellMouseOver={handleMouseOver} // Sự kiện kéo qua
//         suppressRowClickSelection={true} // Vô hiệu hóa chọn hàng khi click
//       />
//     </div>
//   );
// };

// export default AgGridRangeSelection;
