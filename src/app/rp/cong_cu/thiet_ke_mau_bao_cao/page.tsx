// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";
// import React, {
//   useRef,
//   useState,
//   createContext,
//   useEffect,
//   useCallback,
// } from "react";
// import "./index.scss";
// import "react-grid-layout/css/styles.css";
// import "react-resizable/css/styles.css";
// import "react-quill/dist/quill.snow.css";
// import Quill from "quill";
// import Toolbar from "./Toolbar";
// import { GetProp } from "antd/lib";
// import ReactQuill from "react-quill";
// import Ruler from "@scena/react-ruler";
// import ReactGridLayout from "react-grid-layout";
// import { AgGridReact } from "@ag-grid-community/react";
// import CInputLabel from "@/components/basicUI/CInputLabel";
// import AgGridComponent from "@/components/basicUI/cTableAG";
// import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
// import { Image, message, Upload, UploadProps, Modal } from "antd";
// import { PrintPreview } from "./PrintPreview";
// import { createReportDesign } from "@/services/rp/api";
// import { showError, showSuccess } from "@/hooks/useNotification";

// const Size = Quill.import("attributors/style/size");
// Size.whitelist = ["12px", "14px", "16px", "18px", "20px"];
// Quill.register(Size, true);

// const Font = Quill.import("attributors/style/font");
// Font.whitelist = ["Arial", "Times New Roman", "Courier New"];
// Quill.register(Font, true);

// export const AddTextElementContext = createContext<() => void>(() => {});
// const TemplatePage: React.FC = () => {
//   const gridRef = useRef<AgGridReact>(null);
//   const [data, setData] = useState<any>([]);
//   const quillRefs = useRef<{ [key: string]: ReactQuill | null }>({});
//   const [printOrientation, setPrintOrientation] = useState<
//     "portrait" | "landscape"
//   >("portrait");
//   // State to manage the layout of the grid
//   const [layoutData, setLayoutData] = useState<any>([
//     { i: "imageUpload", x: 0, y: 8, w: 2, h: 6 },
//     { i: "defaultTextBox", x: 6.5, y: 14, w: 5.4, h: 6 },
//     { i: "centerTitle", x: 3, y: 18, w: 6, h: 2 },
//     { i: "agGridTable", x: 1, y: 20, w: 10, h: 7.2 },
//   ]);

//   //#region State to manage the selected text element for editing
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [selectedId, setSelectedId] = useState<string | null>(null);
//   const [textElements, setTextElements] = useState<any[]>([]);
//   const [selectedFormat, setSelectedFormat] = useState<Set<string>>(new Set());
//   const [selectedAlign, setSelectedAlign] = useState<Set<string>>(new Set());
//   const [selectedColor, setSelectedColor] = useState("black");
//   const [selectedBgColor, setSelectedBgColor] = useState("transparent");
//   const [selectedFont, setSelectedFont] = useState("Arial");
//   const [selectedFontSize, setSelectedFontSize] = useState("14px");
//   //#endregion

//   //#region Set default text box content
//   const [defaultTextBoxContent, setDefaultTextBoxContent] = useState<any>(
//     `<div style="text-align: right">Address: 1st Floor, Hai An Building, Km2 Dinh Vu Street, Dong Hai 2 Ward, Hai An District,</br>Hai Phong City,VietNam</br>Tel: 0225 710 6886 - 0225 3979 721</br>Fax: 0225 3979 721</div>`
//   );
//   const [centerTitleContent, setCenterTitleContent] = useState<any>(
//     `<div style="text-align: center"><h2>BÁO CÁO TỔNG KẾT GATE IN-OUT</h2><p>Từ ngày: 01/01/2020 00:00:00 Đến ngày: 14/03/2025 23:59:59</p></div>`
//   );
//   //#endregion

//   //#region Initial table
//   const [rowData, setRowData] = useState([
//     {
//       column1: "Data 1",
//       column2: "Data 2",
//       column3: "Data 3",
//       column4: "Data 45",
//       column5: "Data 8",
//     },
//     {
//       column1: "Data 4",
//       column2: "Data 5",
//       column3: "Data 6",
//       column4: "Data 45",
//       column5: "Data 8",
//     },
//     {
//       column1: "Data 7",
//       column2: "Data 8",
//       column3: "Data 9",
//       column4: "Data 45",
//       column5: "Data 8",
//     },
//     {
//       column1: "Data 21",
//       column2: "Data 128",
//       column3: "Data 93",
//       column4: "Data 425",
//       column5: "Data 83",
//     },
//   ]);
//   const [columnDefs, setColumnDefs] = useState([
//     {
//       headerName: "Column 1",
//       field: "column1",
//       sortable: false,
//       resizable: false,
//       pinned: false,
//       lockPosition: true,
//       filter: false,
//     },
//     {
//       headerName: "Column 2",
//       field: "column2",
//       sortable: false,
//       resizable: false,
//       pinned: false,
//       lockPosition: true,
//       filter: false,
//     },
//     {
//       headerName: "Column 3",
//       field: "column3",
//       sortable: false,
//       resizable: false,
//       pinned: false,
//       lockPosition: true,
//       filter: false,
//     },
//     {
//       headerName: "Column 4",
//       field: "column4",
//       sortable: false,
//       resizable: false,
//       pinned: false,
//       lockPosition: true,
//       filter: false,
//     },
//     {
//       headerName: "Column 5",
//       field: "column5",
//       sortable: false,
//       resizable: false,
//       pinned: false,
//       lockPosition: true,
//       filter: false,
//     },
//   ]);
//   //#endregion

//   //#region handle layout change
//   // Handle layout change
//   const handleLayoutChange = (newLayout: any) => {
//     const updatedLayout = newLayout.filter(
//       (item: any, index: number, self: any) =>
//         index === self.findIndex((t: any) => t.i === item.i)
//     );

//     setLayoutData(updatedLayout);

//     // Cập nhật layout trong textElements
//     setTextElements((prevElements) =>
//       prevElements.map((element) => {
//         const layoutElement = updatedLayout.find(
//           (item: any) => item.i === element.i
//         );

//         if (!layoutElement) {
//           // Nếu không có layout cho phần tử, gán giá trị mặc định
//           return {
//             ...element,
//             x: 0,
//             y: 0,
//             w: 12,
//             h: 2,
//           };
//         }

//         // Nếu có layout, cập nhật các giá trị của phần tử
//         return {
//           ...element,
//           x: layoutElement.x || 0,
//           y: layoutElement.y || 0,
//           w: layoutElement.w || 12,
//           h: layoutElement.h || 2,
//         };
//       })
//     );
//   };

//   // Handle sync toolbar format
//   const syncToolbarFormat = () => {
//     if (!selectedId) return;
//     const quillEditor = quillRefs.current[selectedId];
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       const currentFormat = editor.getFormat();
//       console.log("Current Format", currentFormat);
//       setSelectedFormat(
//         new Set(
//           Object.keys(currentFormat).filter((key) =>
//             ["bold", "italic", "underline"].includes(key)
//           )
//         )
//       );
//       if (currentFormat.align) {
//         setSelectedAlign(new Set([currentFormat.align]));
//       } else {
//         setSelectedAlign(new Set(["left"]));
//       }
//       const color =
//         currentFormat.color || currentFormat["style"]?.color || "black";
//       const background =
//         currentFormat.background ||
//         currentFormat["style"]?.backgroundColor ||
//         "transparent";
//       setSelectedColor(color);
//       setSelectedBgColor(background);
//       setSelectedFont(currentFormat.font || "Arial");
//       setSelectedFontSize(currentFormat.size || "14px");
//     }
//   };

//   // Handle add text element
//   const addTextElement = () => {
//     const newElement = {
//       i: `text-${Date.now()}`,
//       x: 0,
//       y: 0,
//       w: 12,
//       h: 4,
//       content: "",
//       isEditable: true,
//     };
//     setTextElements([...textElements, newElement]);
//   };

//   // Handle merge columns
//   const [isMergeModalVisible, setIsMergeModalVisible] = useState(false);
//   const [newMergedColumnName, setNewMergedColumnName] = useState("");
//   const [selectedColumnsToMerge, setSelectedColumnsToMerge] = useState<
//     string[]
//   >([]);

//   // Handle grid ready
//   const handleGridReady = (params: any) => {
//     // Đăng ký sự kiện khi người dùng click vào header cell
//     params.api.addEventListener("columnHeaderClicked", (event: any) => {
//       const clickedColumn = event.column;
//       const clickedColId = clickedColumn.getColId();
//       setSelectedColumnsToMerge((prev) => {
//         if (prev.includes(clickedColId)) {
//           const updated = prev.filter((id) => id !== clickedColId);
//           const el = document.querySelector(
//             `.ag-header-cell[col-id="${clickedColId}"]`
//           );
//           if (el) (el as HTMLElement).style.border = "";
//           return updated;
//         } else {
//           const el = document.querySelector(
//             `.ag-header-cell[col-id="${clickedColId}"]`
//           );
//           if (el) (el as HTMLElement).style.border = "2px solid #1890ff";
//           return [...prev, clickedColId];
//         }
//       });
//     });
//   };
//   // Handle merge columns
//   const handleMergeColumns = () => {
//     if (selectedColumnsToMerge.length !== 2) {
//       showError("Please select exactly 2 columns to merge.");
//       return;
//     }
//     setIsMergeModalVisible(true);
//   };
//   // Confirm merge columns
//   const handleConfirmedMerge = () => {
//     if (selectedColumnsToMerge.length !== 2 || !newMergedColumnName.trim()) {
//       showError("Please select 2 columns and enter a new column name.");
//       return;
//     }

//     const [col1, col2] = selectedColumnsToMerge;
//     const mergedField = newMergedColumnName.trim();

//     const mergedColumnDef = {
//       headerName: mergedField,
//       field: mergedField,
//       sortable: false,
//       resizable: false,
//       pinned: false,
//       lockPosition: true,
//       filter: false,
//       valueGetter: (params: any) => {
//         const val1 = params.data[col1] || "";
//         const val2 = params.data[col2] || "";
//         return `${val1} - ${val2}`;
//       },
//     };

//     setColumnDefs((prev) => {
//       const index = prev.findIndex((col) => col.field === col1);
//       const filtered = prev.filter(
//         (col) => col.field !== col1 && col.field !== col2
//       );
//       const updated = [...filtered];
//       updated.splice(index, 0, mergedColumnDef);
//       return updated;
//     });

//     setRowData((prev) =>
//       prev.map((row) => ({
//         ...row,
//         [mergedField]: `${(row as any)[col1] || ""} - ${
//           (row as any)[col2] || ""
//         }`,
//       }))
//     );

//     showSuccess("Columns merged successfully!");
//     setSelectedColumnsToMerge([]);
//     setNewMergedColumnName("");
//     setIsMergeModalVisible(false);
//   };

//   // Set default text element
//   const handleChangeText = useCallback((value: any, id: string) => {
//     const format = quillRefs.current[id]?.getEditor()?.getFormat() || {};
//     setTextElements((prevElements) =>
//       prevElements.map((element) =>
//         element.i === id ? { ...element, content: value, format } : element
//       )
//     );
//   }, []);

//   // Handle image change
//   const [loading, setLoading] = useState(false);
//   const [imageUrl, setImageUrl] = useState<string>();
//   type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

//   const getBase64 = (file: FileType): Promise<string> =>
//     new Promise((resolve, reject) => {
//       const reader = new FileReader();
//       reader.readAsDataURL(file);
//       reader.onload = () => resolve(reader.result as string);
//       reader.onerror = (error) => reject(error);
//     });

//   const handleChange: UploadProps["onChange"] = (info) => {
//     if (info.file.status === "uploading") {
//       setLoading(true);
//     }
//     if (info.file.status === "done") {
//       getBase64(info.file.originFileObj as FileType).then((imageUrl) => {
//         setLoading(false);
//         setImageUrl(imageUrl);
//       });
//       message.success("Image uploaded successfully");
//     } else if (info.file.status === "error") {
//       setLoading(false);
//       getBase64(info.file.originFileObj as FileType).then((imageUrl) => {
//         setLoading(false);
//         setImageUrl(imageUrl);
//       });
//       message.success("Image uploaded successfully");
//     }
//   };

//   const beforeUpload = (file: File) => {
//     const isImage = file.type.startsWith("image/");
//     if (!isImage) {
//       message.error("You can only upload image files!");
//     }
//     return isImage;
//   };

//   const uploadButton = (
//     <button
//       style={{
//         border: 0,
//         background: "none",
//       }}
//       type="button"
//     >
//       {loading ? <LoadingOutlined /> : <PlusOutlined />}
//       <div style={{ marginTop: 8 }}>Upload</div>
//     </button>
//   );

//   // Handle start editing
//   const handleStartEditing = (id: string) => {
//     setEditingId(id);
//     setSelectedId(id);
//     setTimeout(() => {
//       syncToolbarFormat();
//     }, 0);
//   };

//   // Handle click outside to close the editor
//   const handleClickOutside = useCallback(
//     (event: MouseEvent) => {
//       const isClickInsideDropdown = (event.target as Element)?.closest(
//         ".ant-select-dropdown, .ant-select"
//       );
//       if (isClickInsideDropdown) return;

//       if (
//         editingId &&
//         !(event.target as Element)?.closest(".react-quill") &&
//         !(event.target as Element)?.closest(
//           `.editing-container-${editingId}`
//         ) &&
//         !(event.target as Element)?.closest(".toolbar")
//       ) {
//         const quillEditor = quillRefs.current[editingId];
//         if (quillEditor) {
//           const editor = quillEditor.getEditor();
//           // const updatedContent = editor.getContents();
//           // const updatedHTML = editor.root.innerHTML;

//           if (editingId === "defaultTextBox") {
//             setDefaultTextBoxContent(editor.root.innerHTML);
//           } else if (editingId === "centerTitle") {
//             setCenterTitleContent(editor.root.innerHTML);
//           }
//         }
//         // Nếu click ra ngoài editor
//         setEditingId(null);
//         setSelectedId(null);
//         setSelectedFormat(new Set());
//         setSelectedAlign(new Set(["left"]));
//         setSelectedColor("black");
//         setSelectedBgColor("transparent");
//         setSelectedFont("Arial");
//         setSelectedFontSize("14px");
//       }
//     },
//     [editingId]
//   );

//   useEffect(() => {
//     document.addEventListener("click", handleClickOutside);
//     return () => {
//       document.removeEventListener("click", handleClickOutside);
//     };
//   }, [editingId, handleClickOutside]);
//   //#endregion

//   // Apply data to print preview
//   const handleSave = async () => {
//     const updatedElements = textElements.map((element) => {
//       const htmlContent = element.content || "";
//       const format = element.format || {};

//       const layoutElement = layoutData.find(
//         (item: any) => item.i === element.i
//       );

//       return {
//         id: element.i,
//         content: htmlContent,
//         bold: format.bold || false,
//         italic: format.italic || false,
//         underline: format.underline || false,
//         background: format.background || "transparent",
//         color: format.color || "black",
//         font: format.font || "sans-serif",
//         size: format.size || "16px",
//         lineHeight: format.lineHeight || "1.5",
//         textDecoration: format.textDecoration || "none",
//         align: format.align || "left",
//         x: layoutElement?.x || 0,
//         y: layoutElement?.y || 0,
//         w: layoutElement?.w || 12,
//         h: layoutElement?.h || 2,
//       };
//     });

//     //#region Validate data
//     // Lấy dữ liệu cho defaultTextBox và centerTitle
//     const defaultTextBoxEditor = quillRefs.current["defaultTextBox"];
//     const defaultTextBoxFormat = defaultTextBoxEditor?.getEditor()?.getFormat();

//     const centerTitleEditor = quillRefs.current["centerTitle"];
//     const centerTitleFormat = centerTitleEditor?.getEditor()?.getFormat();

//     const defaultTextBoxHTML = defaultTextBoxContent || "";
//     const centerTitleHTML = centerTitleContent || "";

//     const layoutDefault = layoutData.find(
//       (item: any) => item.i === "defaultTextBox"
//     );
//     const layoutTitle = layoutData.find(
//       (item: any) => item.i === "centerTitle"
//     );

//     const defaultTextBoxData = {
//       id: "defaultTextBox",
//       content: defaultTextBoxHTML,
//       bold: defaultTextBoxFormat?.bold || false,
//       italic: defaultTextBoxFormat?.italic || false,
//       underline: defaultTextBoxFormat?.underline || false,
//       background: defaultTextBoxFormat?.background || "transparent",
//       color: defaultTextBoxFormat?.color || "black",
//       font: defaultTextBoxFormat?.font || "sans-serif",
//       size: defaultTextBoxFormat?.size || "16px",
//       lineHeight: defaultTextBoxFormat?.lineHeight || "1.5",
//       textDecoration: defaultTextBoxFormat?.textDecoration || "none",
//       align: defaultTextBoxFormat?.align || "left",
//       x: layoutDefault?.x || 0,
//       y: layoutDefault?.y || 0,
//       w: layoutDefault?.w || 12,
//       h: layoutDefault?.h || 2,
//     };
//     const centerTitleData = {
//       id: "centerTitle",
//       content: centerTitleHTML,
//       bold: centerTitleFormat?.bold || false,
//       italic: centerTitleFormat?.italic || false,
//       underline: centerTitleFormat?.underline || false,
//       background: centerTitleFormat?.background || "transparent",
//       color: centerTitleFormat?.color || "black",
//       font: centerTitleFormat?.font || "sans-serif",
//       size: centerTitleFormat?.size || "16px",
//       lineHeight: centerTitleFormat?.lineHeight || "1.5",
//       textDecoration: centerTitleFormat?.textDecoration || "none",
//       align: centerTitleFormat?.align || "center",
//       x: layoutTitle?.x || 0,
//       y: layoutTitle?.y || 0,
//       w: layoutTitle?.w || 12,
//       h: layoutTitle?.h || 2,
//     };

//     const imageLayout = layoutData.find(
//       (item: any) => item.i === "imageUpload"
//     );
//     const imageUploadData = {
//       id: "imageUpload",
//       src: imageUrl || "",
//       x: imageLayout?.x || 0,
//       y: imageLayout?.y || 0,
//       w: imageLayout?.w || 2,
//       h: imageLayout?.h || 6,
//     };
//     const agGridLayout = layoutData.find(
//       (item: any) => item.i === "agGridTable"
//     );
//     const agGridTableData = {
//       id: "agGridTable",
//       x: agGridLayout?.x || 0,
//       y: agGridLayout?.y || 0,
//       w: agGridLayout?.w || 12,
//       h: agGridLayout?.h || 2,
//     };
//     // #endregion

//     const finalData = {
//       elements: [
//         imageUploadData,
//         agGridTableData,
//         ...(updatedElements.find((el) => el.id === "defaultTextBox")
//           ? []
//           : [defaultTextBoxData]),
//         ...(updatedElements.find((el) => el.id === "centerTitle")
//           ? []
//           : [centerTitleData]),
//         ...updatedElements,
//       ],
//       gridConfig: {
//         columnDefs,
//         rowData,
//       },
//     };

//     if (!finalData.elements || finalData.elements.length === 0) {
//       showError("Error when get data");
//       return;
//     } else {
//       setData(finalData);
//     }

//     // Payload
//     const contentElements = finalData.elements.map((element: any) => ({
//       templateCode: element.id || "",
//       templateName: element.id || "",
//       h: parseFloat(element.h) || 0,
//       w: parseFloat(element.w) || 0,
//       x: parseFloat(element.x) || 0,
//       y: parseFloat(element.y) || 0,
//       align: element.align || "",
//       background: element.background || "",
//       textDecoration: element.textDecoration || "",
//       size: element.size || "",
//       font: element.font || "",
//       color: element.color || "",
//       content: element.content || "",
//       lineHeight: element.lineHeight || "",
//       bold: element.bold || false,
//       italic: element.italic || false,
//       underline: element.underline || false,
//     }));
//     try {
//       await createReportDesign(contentElements);
//       showSuccess("Apply data successfully !");
//     } catch (error: any) {
//       showError(error.message);
//     }
//   };

//   return (
//     <>
//       <AddTextElementContext.Provider value={addTextElement}>
//         <div style={{ position: "relative" }}>
//           <div className="template-page" style={{ marginLeft: 14 }}>
//             {/* Toolbar */}
//             <Toolbar
//               quillRefs={quillRefs}
//               editingId={editingId}
//               handleSave={handleSave}
//               selectedId={selectedId}
//               setEditingId={setEditingId}
//               setSelectedId={setSelectedId}
//               textElements={textElements}
//               setTextElements={setTextElements}
//               handleMergeColumns={handleMergeColumns}
//               selectedFormat={selectedFormat}
//               setSelectedFormat={setSelectedFormat}
//               selectedAlign={selectedAlign}
//               setSelectedAlign={setSelectedAlign}
//               selectedColor={selectedColor}
//               setSelectedColor={setSelectedColor}
//               selectedBgColor={selectedBgColor}
//               setSelectedBgColor={setSelectedBgColor}
//               selectedFont={selectedFont}
//               setSelectedFont={setSelectedFont}
//               selectedFontSize={selectedFontSize}
//               setSelectedFontSize={setSelectedFontSize}
//               defaultTextBoxContent={defaultTextBoxContent}
//               setDefaultTextBoxContent={setDefaultTextBoxContent}
//               printOrientation={printOrientation}
//               setPrintOrientation={setPrintOrientation}
//             />

//             {/* Vertical Ruler */}
//             <div
//               className="ruler"
//               style={{ height: 30, marginTop: 12, marginLeft: 6 }}
//             >
//               <Ruler
//                 type="horizontal"
//                 unit={50}
//                 zoom={1}
//                 scrollPos={0}
//                 width={window.innerWidth - 45}
//                 height={30}
//                 backgroundColor="white"
//                 textColor="black"
//               />
//             </div>
//             {/* Content */}
//             <ReactGridLayout
//               className="layout"
//               layout={layoutData || []}
//               cols={12}
//               rowHeight={30}
//               width={window.innerWidth - 45}
//               isDraggable={!loading && !editingId}
//               isResizable={!editingId}
//               onLayoutChange={handleLayoutChange}
//             >
//               {/* Image & Logo */}
//               <div key="imageUpload" className="left-section">
//                 <Upload
//                   name="avatar"
//                   listType="picture-card"
//                   className="avatar-uploader"
//                   showUploadList={false}
//                   action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
//                   onChange={handleChange}
//                   beforeUpload={beforeUpload}
//                 >
//                   {imageUrl ? (
//                     <Image
//                       src={imageUrl}
//                       alt="avatar"
//                       style={{
//                         width: "100%",
//                         height: "100%",
//                         objectFit: "cover",
//                         objectPosition: "center",
//                       }}
//                       preview={false}
//                     />
//                   ) : (
//                     uploadButton
//                   )}
//                 </Upload>
//               </div>
//               {/* Right default content */}
//               <div
//                 key="defaultTextBox"
//                 onClick={() => setSelectedId("defaultTextBox")}
//               >
//                 {editingId === "defaultTextBox" ? (
//                   <div className="editing-container-defaultTextBox">
//                     <ReactQuill
//                       ref={(el) => {
//                         quillRefs.current["defaultTextBox"] = el;
//                       }}
//                       theme="snow"
//                       value={defaultTextBoxContent}
//                       placeholder="Edit your text here"
//                       onChange={(value) => setDefaultTextBoxContent(value)}
//                       style={{
//                         width: "100%",
//                         backgroundColor: "white",
//                       }}
//                     />
//                   </div>
//                 ) : (
//                   <div
//                     style={{
//                       width: "100%",
//                       height: "90%",
//                       backgroundColor: "transparent",
//                       cursor: "pointer",
//                     }}
//                     onDoubleClick={() => handleStartEditing("defaultTextBox")}
//                     onMouseDown={(e) => e.stopPropagation()}
//                     dangerouslySetInnerHTML={{
//                       __html: defaultTextBoxContent,
//                     }}
//                   />
//                 )}
//               </div>
//               {/* Center Title */}
//               <div
//                 key="centerTitle"
//                 onClick={() => setSelectedId("centerTitle")}
//               >
//                 {editingId === "centerTitle" ? (
//                   <div
//                     className="editing-container-centerTitle"
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       display: "flex",
//                       alignItems: "center",
//                     }}
//                   >
//                     <ReactQuill
//                       ref={(el) => {
//                         quillRefs.current["centerTitle"] = el;
//                       }}
//                       theme="snow"
//                       value={centerTitleContent}
//                       placeholder="Edit your title here"
//                       onChange={(value) => setCenterTitleContent(value)}
//                       style={{
//                         width: "100%",
//                         height: "auto",
//                         backgroundColor: "white",
//                       }}
//                     />
//                   </div>
//                 ) : (
//                   <div
//                     style={{
//                       width: "100%",
//                       height: "auto",
//                       cursor: "pointer",
//                     }}
//                     onDoubleClick={() => handleStartEditing("centerTitle")}
//                     onMouseDown={(e) => e.stopPropagation()}
//                     dangerouslySetInnerHTML={{
//                       __html: centerTitleContent,
//                     }}
//                   />
//                 )}
//               </div>
//               {/* AG Grid Table */}
//               <div key="agGridTable">
//                 <div
//                   style={{ height: "100%", width: "100%" }}
//                   className="ag-theme-alpine"
//                 >
//                   <AgGridComponent
//                     columnDefs={columnDefs}
//                     rowData={rowData}
//                     maxRowsVisible={12}
//                     columnFlex={1}
//                     gridRef={gridRef}
//                     onGridReady={handleGridReady}
//                     rowSelection="multiple"
//                   />
//                 </div>
//               </div>
//               {/* Dynamically added text boxes */}
//               {textElements.map((element) => (
//                 <div
//                   key={element.i}
//                   style={{
//                     display: "flex",
//                     alignItems: "center",
//                   }}
//                   onClick={() => setSelectedId(element.i)}
//                 >
//                   <div
//                     className={`editing-container-${element.i}`}
//                     style={{
//                       width: "100%",
//                       height: "100%",
//                       display: "flex",
//                       alignItems: "center",
//                       overflow: "hidden",
//                     }}
//                   >
//                     {editingId === element.i ? (
//                       <ReactQuill
//                         ref={(el) => {
//                           quillRefs.current[element.i] = el;
//                         }}
//                         theme="snow"
//                         value={element.content}
//                         placeholder="Edit your text here"
//                         onChange={(value) => handleChangeText(value, element.i)}
//                         style={{
//                           width: "100%",
//                           height: "94%",
//                           backgroundColor: "white",
//                         }}
//                       />
//                     ) : (
//                       <div
//                         onDoubleClick={() => handleStartEditing(element.i)}
//                         onMouseDown={(e: any) => e.stopPropagation()}
//                         style={{ height: `${element.h * 30}px`, width: "100%" }}
//                       >
//                         <ReactQuill
//                           value={element.content}
//                           readOnly
//                           theme="bubble"
//                           style={{ width: "100%" }}
//                         />
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </ReactGridLayout>
//             {/* Merge columns modal */}
//             {isMergeModalVisible && (
//               <Modal
//                 title="Select 2 columns to merge"
//                 open={isMergeModalVisible}
//                 onOk={handleConfirmedMerge}
//                 onCancel={() => setIsMergeModalVisible(false)}
//               >
//                 <CInputLabel
//                   value={newMergedColumnName}
//                   onChange={(e) => setNewMergedColumnName(e.target.value)}
//                   label="New Column Name"
//                 />
//               </Modal>
//             )}
//           </div>
//           {/* Horizontal Rule */}
//           <div
//             className="ruler"
//             style={{ width: 30, position: "absolute", left: 0, top: 56 }}
//           >
//             <Ruler
//               type="vertical"
//               unit={50}
//               zoom={1}
//               scrollPos={0}
//               width={30}
//               height={window.innerHeight}
//               backgroundColor="white"
//               textColor="black"
//             />
//           </div>
//         </div>
//       </AddTextElementContext.Provider>
//       {/* Print */}
//       <div style={{ position: "fixed", bottom: 20, right: 20 }}>
//         <PrintPreview
//           printTemplateData={data}
//           printOrientation={printOrientation}
//         />
//       </div>
//     </>
//   );
// };

// export default TemplatePage;
import React from "react";

export default function TemplatePage() {
  return (
    <div style={{ padding: 20, color: "darkblue", fontWeight: "bold" }}>
      Thiết kế mẫu báo cáo
    </div>
  );
}
