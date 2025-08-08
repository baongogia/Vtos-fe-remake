// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useContext, useRef, useEffect, useState } from "react";
// import { Button, Select, Input } from "antd";
// import {
//   BoldOutlined,
//   ItalicOutlined,
//   UnderlineOutlined,
//   BgColorsOutlined,
// } from "@ant-design/icons";
// import ReactQuill from "react-quill";
// import "react-quill/dist/quill.snow.css";
// import { AddTextElementContext } from "./page";
// import { FaAlignCenter, FaAlignLeft, FaAlignRight } from "react-icons/fa";
// import { IoIosAddCircleOutline } from "react-icons/io";
// import { MdFormatColorText, MdOutlineDelete, MdSaveAlt } from "react-icons/md";
// import Cselect from "@/components/basicUI/Cselect";
// import { AiOutlineMergeCells } from "react-icons/ai";
// import { getMenu } from "@/services/sa/api";
// import { showSuccess } from "@/hooks/useNotification";

// const { Option } = Select;

// interface ToolbarProps {
//   quillRefs: React.MutableRefObject<{ [key: string]: ReactQuill | null }>;
//   editingId: string | null;
//   setEditingId: React.Dispatch<React.SetStateAction<string | null>>;
//   textElements: any[];
//   setTextElements: React.Dispatch<React.SetStateAction<any[]>>;
//   defaultTextBoxContent: string;
//   setDefaultTextBoxContent: React.Dispatch<React.SetStateAction<string>>;
//   selectedId: string | null;
//   setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
//   handleSave: () => void;
//   handleMergeColumns: () => void;
//   selectedColor: string;
//   setSelectedColor: React.Dispatch<React.SetStateAction<string>>;
//   selectedBgColor: string;
//   setSelectedBgColor: React.Dispatch<React.SetStateAction<string>>;
//   selectedFont: string;
//   setSelectedFont: React.Dispatch<React.SetStateAction<string>>;
//   selectedFontSize: string;
//   setSelectedFontSize: React.Dispatch<React.SetStateAction<string>>;
//   selectedFormat: Set<string>;
//   setSelectedFormat: React.Dispatch<React.SetStateAction<Set<string>>>;
//   selectedAlign: Set<string>;
//   setSelectedAlign: React.Dispatch<React.SetStateAction<Set<string>>>;
//   printOrientation: "portrait" | "landscape";
//   setPrintOrientation: React.Dispatch<
//     React.SetStateAction<"portrait" | "landscape">
//   >;
// }

// const Toolbar: React.FC<ToolbarProps> = ({
//   quillRefs,
//   setEditingId,
//   textElements,
//   setTextElements,
//   setDefaultTextBoxContent,
//   selectedId,
//   setSelectedId,
//   handleSave,
//   handleMergeColumns,
//   selectedColor,
//   setSelectedColor,
//   selectedBgColor,
//   setSelectedBgColor,
//   selectedFont,
//   setSelectedFont,
//   selectedFontSize,
//   setSelectedFontSize,
//   selectedFormat,
//   setSelectedFormat,
//   selectedAlign,
//   setSelectedAlign,
//   printOrientation,
//   setPrintOrientation,
// }) => {
//   const [reportScreen, setReportScreen] = useState([]);
//   // Get report menu
//   const getReportScreen = async () => {
//     try {
//       const response = await getMenu();
//       const allData = response.data;
//       const options = allData
//         .filter((item: any) => item.name?.startsWith("rp"))
//         .map((item: any) => ({
//           value: item.name,
//           label: item.displayName,
//         }));
//       setReportScreen(options);
//     } catch (error) {
//       console.error("Error fetching report screen:", error);
//     }
//   };

//   useEffect(() => {
//     getReportScreen();
//   }, []);
//   // State to manage selected font and size
//   const lastRangeRef = useRef<any>(null);
//   useEffect(() => {
//     const handleMouseDown = () => {
//       const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//       if (quillEditor) {
//         const editor = quillEditor.getEditor();
//         const range = editor.getSelection();
//         if (range) {
//           lastRangeRef.current = range;
//         }
//       }
//     };
//     document.addEventListener("mousedown", handleMouseDown);
//     return () => {
//       document.removeEventListener("mousedown", handleMouseDown);
//     };
//   }, [selectedId, quillRefs]);

//   // Context to add text element
//   const addTextElement = useContext(AddTextElementContext);
//   const toggleFormat = (format: string) => {
//     const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       editor.format(format, !editor.getFormat()[format]);
//       const newFormats = new Set(selectedFormat);
//       if (newFormats.has(format)) {
//         newFormats.delete(format);
//       } else {
//         newFormats.add(format);
//       }
//       setSelectedFormat(newFormats);
//     }
//   };
//   // Handle font and size changes
//   const handleFontChange = (value: string) => {
//     const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       const range = lastRangeRef.current;
//       if (range) {
//         editor.setSelection(range);
//         editor.format("font", value);
//       }
//     }
//   };

//   const handleFontSizeChange = (value: string) => {
//     const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       const range = lastRangeRef.current;
//       if (range) {
//         editor.setSelection(range);
//         editor.format("size", value);
//       }
//     }
//   };
//   // Handle background color change
//   const handleBgColorChange = (color: string) => {
//     const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       editor.format("background", color);
//     }
//   };

//   // Handle text color change
//   const handleTextColorChange = (color: string) => {
//     const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       editor.format("color", color);
//     }
//   };

//   // Handle alignment change
//   const handleAlignmentChange = (alignment: "left" | "center" | "right") => {
//     setSelectedAlign(new Set([alignment]));
//     const quillEditor = selectedId ? quillRefs.current[selectedId] : null;
//     if (quillEditor) {
//       const editor = quillEditor.getEditor();
//       const range = editor.getSelection();
//       const currentAlignment = editor.getFormat().align;
//       if (alignment === "left" && currentAlignment !== "left") {
//         editor.format("align", false);
//       } else if (alignment !== "left" && currentAlignment !== alignment) {
//         editor.format("align", alignment);
//       }
//       if (!range) {
//         editor.format("align", alignment);
//       }
//     }
//   };

//   // Handle delete text element
//   const handleDetele = () => {
//     if (selectedId) {
//       const targetElement = textElements.find((el) => el.i === selectedId);
//       if (targetElement) {
//         setTextElements(textElements.filter((el) => el.i !== selectedId));
//       }
//       if (selectedId === "defaultTextBox") {
//         setDefaultTextBoxContent("");
//       }
//       setSelectedId(null);
//       setEditingId(null);
//       showSuccess("Text box deleted successfully");
//     }
//   };

//   return (
//     <>
//       <div className="toolbar">
//         {/* Select screen */}
//         <Cselect
//           style={{ width: 245, height: 32 }}
//           label="Print Screen"
//           options={reportScreen}
//           mode="multiple"
//         ></Cselect>
//         <Select
//           style={{ width: 140, height: 32 }}
//           value={printOrientation}
//           placeholder="Select mode"
//           onChange={(value) => setPrintOrientation(value)}
//         >
//           <Option value="portrait">Portrait</Option>
//           <Option value="landscape">Landscape</Option>
//         </Select>
//         {/* Font and Size Selectors */}
//         <Select
//           value={selectedFont}
//           style={{ width: 200, height: 32 }}
//           onChange={(value) => {
//             handleFontChange(value);
//             setSelectedFont(value);
//           }}
//         >
//           <Option value="Arial">Arial</Option>
//           <Option value="Times New Roman">Times New Roman</Option>
//           <Option value="Courier New">Courier New</Option>
//         </Select>

//         <Select
//           value={selectedFontSize}
//           style={{ width: 100, height: 32 }}
//           onChange={(value) => {
//             handleFontSizeChange(value);
//             setSelectedFontSize(value);
//           }}
//         >
//           <Option value="12px">12px</Option>
//           <Option value="14px">14px</Option>
//           <Option value="16px">16px</Option>
//           <Option value="18px">18px</Option>
//           <Option value="20px">20px</Option>
//         </Select>
//         <Button
//           icon={<BoldOutlined />}
//           onClick={() => toggleFormat("bold")}
//           style={{
//             color: selectedFormat.has("bold") ? "rgba(12, 166, 218)" : "black",
//             borderColor: selectedFormat.has("bold") ? "rgba(12, 166, 218)" : "",
//           }}
//         ></Button>
//         <Button
//           icon={<ItalicOutlined />}
//           onClick={() => toggleFormat("italic")}
//           style={{
//             color: selectedFormat.has("italic")
//               ? "rgba(12, 166, 218)"
//               : "black",
//             borderColor: selectedFormat.has("italic")
//               ? "rgba(12, 166, 218)"
//               : "",
//           }}
//         ></Button>

//         <Button
//           icon={<UnderlineOutlined />}
//           onClick={() => toggleFormat("underline")}
//           style={{
//             color: selectedFormat.has("underline")
//               ? "rgba(12, 166, 218)"
//               : "black",
//             borderColor: selectedFormat.has("underline")
//               ? "rgba(12, 166, 218)"
//               : "",
//           }}
//         ></Button>

//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             border: "1px solid #ccc",
//             height: 32,
//             borderRadius: 4,
//             padding: "0 10px",
//           }}
//         >
//           <BgColorsOutlined />
//           <Input
//             type="color"
//             value={selectedBgColor}
//             style={{
//               width: 35,
//               backgroundColor: "transparent",
//               border: "none",
//               padding: 3.5,
//             }}
//             onChange={(e) => {
//               handleBgColorChange(e.target.value);
//               setSelectedBgColor(e.target.value);
//             }}
//           />
//         </div>

//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             border: "1px solid #ccc",
//             height: 32,
//             borderRadius: 4,
//             padding: "0 10px",
//           }}
//         >
//           <MdFormatColorText />
//           <Input
//             type="color"
//             value={selectedColor}
//             style={{
//               width: 35,
//               backgroundColor: "transparent",
//               border: "none",
//               padding: 3.5,
//             }}
//             onChange={(e) => {
//               handleTextColorChange(e.target.value);
//               setSelectedColor(e.target.value);
//             }}
//           />
//         </div>

//         {/* Add Alignment Buttons */}
//         <Button
//           onClick={() => handleAlignmentChange("left")}
//           style={{
//             color: selectedAlign.has("left") ? "rgba(12, 166, 218)" : "black",
//             borderColor: selectedAlign.has("left") ? "rgba(12, 166, 218)" : "",
//           }}
//         >
//           <FaAlignLeft />
//         </Button>
//         <Button
//           onClick={() => handleAlignmentChange("center")}
//           style={{
//             color: selectedAlign.has("center") ? "rgba(12, 166, 218)" : "black",
//             borderColor: selectedAlign.has("center")
//               ? "rgba(12, 166, 218)"
//               : "",
//           }}
//         >
//           <FaAlignCenter />
//         </Button>
//         <Button
//           onClick={() => handleAlignmentChange("right")}
//           style={{
//             color: selectedAlign.has("right") ? "rgba(12, 166, 218)" : "black",
//             borderColor: selectedAlign.has("right") ? "rgba(12, 166, 218)" : "",
//           }}
//         >
//           <FaAlignRight />
//         </Button>

//         {/* Function Button */}
//         <Button
//           icon={<IoIosAddCircleOutline size={20} />}
//           className="toolbar_button"
//           onClick={addTextElement}
//         >
//           Text
//         </Button>
//         <Button
//           className="toolbar_button"
//           icon={<AiOutlineMergeCells size={20} />}
//           onClick={handleMergeColumns}
//         >
//           Merge
//         </Button>
//         <Button
//           danger
//           icon={<MdOutlineDelete size={20} />}
//           onClick={handleDetele}
//         >
//           Delete
//         </Button>

//         {/* Save */}
//         <Button
//           className="toolbar_button"
//           icon={<MdSaveAlt size={20} />}
//           onClick={handleSave}
//         >
//           Apply
//         </Button>
//       </div>
//     </>
//   );
// };

// export default Toolbar;
