// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";
// import { Button, Form } from "antd";
// import { useTranslations } from "next-intl";
// import { useSelector } from "react-redux";
// import { AgGridReact } from "@ag-grid-community/react";
// import { AiOutlineLoading3Quarters } from "react-icons/ai";

// // Components
// import LayoutContent from "@/components/layoutContent";
// import Filter from "./_components/Filter/Filter";
// import { ProductManifestGrid } from "./_components/Table/ProductManifestGrid";
// import { getProductManifestColumns } from "./_components/Table/ProductManifestColumn";

// // Hooks
// import { useTableData } from "./_hooks/useTableData";
// import { useSelectOptions } from "./_hooks/useSelectOptions";
// import { useValidation } from "./_hooks/useValidation";
// import { useCellEditor } from "./_hooks/useCellEditor";
// import { useSaveData } from "./_hooks/useSaveData";
// import { useImportExport } from "./_hooks/useImportExport";

// // Utils & Types
// import { dtoMnfLd, FormValues } from "./types";
// import { selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
// import {
//   getItemId,
//   useHasItemFieldError,
//   useItemErrorCellStyle,
// } from "@/utils/client/validationHelpers";
// import usePasteHandler from "@/utils/client/usePasteHandler";
// import { ImportExcel } from "@/utils/client/importExport/importUtils";

// import "./index.scss";

// /**
//  * Product Manifest Page (Refactored)
//  * Manages import container manifest with validation, editing, and Excel import/export
//  */
// const ProductManifest: React.FC = () => {
//   // Translations
//   const mes = useTranslations("HandleNotion");
//   const t = useTranslations("ProductManifest");

//   // Form & Grid Refs
//   const [form] = Form.useForm();
//   const gridRef = useRef<AgGridReact>(null);

//   // Redux State
//   const itemErrorsFromRedux = useSelector(selectAllItemErrors);
//   const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
//   const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

//   // Local State
//   const [isClient, setIsClient] = useState(false);
//   const [selectedShipKey, setSelectedShipKey] = useState<string>("");
//   const [selectedShipData, setSelectedShipData] = useState<any>(null);
//   const defaultPageSize = 1000;

//   // Column definitions placeholder (will be memoized later)
//   const [columnDefsForHook, setColumnDefsForHook] = useState<any[]>([]);

//   // Custom Hooks - Select Options (no parameters)
//   const {
//     modeOptions,
//     cntrClassOptions,
//     cargoOptions,
//     commodityOptions,
//     deliveryMethodOptions,
//     ownerOptions,
//     terminalOptions,
//     transitModeOptions,
//     localSztpOptions,
//     rowOptions,
//     fetchFilteredLocalSZPTOptions,
//     loadRowOptions,
//   } = useSelectOptions();

//   // Custom Hooks - Table Data Management
//   const {
//     rowData,
//     loading,
//     total,
//     currentPage,
//     rowSelected,
//     params,
//     oprOptions,
//     portCDOptions,
//     podOptions,
//     fPodOptions,
//     fetchDataCus,
//     handleLoadMore,
//     onSelectionChanged,
//     deleteRow,
//     handleQuicksearch,
//     setRowData,
//   } = useTableData({
//     mes,
//     gridRef,
//     getItemId,
//     columnDefs: columnDefsForHook,
//   });

//   // Track edited rows and changes
//   const [editedRows, setEditedRowsLocal] = useState<dtoMnfLd[]>([]);
//   const [changedValues, setChangedValuesLocal] = useState<any[]>([]);
//   const [duplicateCusIDs, setDuplicateCusIDsLocal] = useState<string[]>([]);
//   const [isJustSaved, setIsJustSaved] = useState(false);

//   // Custom Hooks - Validation
//   const { validateRowData } = useValidation({
//     mes,
//     rowData,
//     setRowData,
//     getItemId,
//   });

//   // Custom Hooks - Cell Editor
//   const { onCellValueChanged } = useCellEditor({
//     mes,
//     gridRef,
//     getItemId,
//     validateRowData,
//     fetchFilteredLocalSZPTOptions,
//     rowData,
//     isJustSaved,
//     setRowData,
//     setEditedRows: setEditedRowsLocal,
//     setDuplicateCusIDs: setDuplicateCusIDsLocal,
//     setChangedValues: setChangedValuesLocal,
//     setRowOptions: () => {}, // Not used in this version
//   });

//   // Custom Hooks - Save Data
//   const { onSave, handleModalOk } = useSaveData({
//     mes,
//     gridRef,
//     getItemId,
//     validateRowData,
//     editedRows,
//     changedValues,
//     duplicateCusIDs,
//     rowData,
//     currentPage,
//     defaultPageSize,
//     params,
//     selectedShipKey,
//     fetchDataCus,
//     setRowData,
//     setEditedRows: setEditedRowsLocal,
//     setChangedValues: setChangedValuesLocal,
//     setDuplicateCusIDs: setDuplicateCusIDsLocal,
//     setIsJustSaved,
//     form,
//   });

//   // Uppercase value setter for container number
//   const uppercase = useCallback((params: any) => {
//     if (params.newValue) {
//       params.data[params.colDef.field] = params.newValue.toUpperCase();
//       return true;
//     }
//     return false;
//   }, []);

//   // Detect cargo type flags for conditional column headers
//   const reeferDangerousCargo = useMemo(
//     () => editedRows.some((row: dtoMnfLd) => row.cargoTypeCD === "DR"),
//     [editedRows]
//   );
//   const dangerousCargo = useMemo(
//     () => editedRows.some((row: dtoMnfLd) => row.cargoTypeCD === "DG"),
//     [editedRows]
//   );
//   const oogCargo = useMemo(
//     () =>
//       editedRows.some(
//         (row: dtoMnfLd) => row.cargoTypeCD === "OG" || row.cargoTypeCD === "OO"
//       ),
//     [editedRows]
//   );
//   const odCargo = useMemo(
//     () => editedRows.some((row: dtoMnfLd) => row.cargoTypeCD === "OD"),
//     [editedRows]
//   );

//   // Column Definitions
//   const columnDefs = useMemo(
//     () =>
//       getProductManifestColumns({
//         t,
//         itemErrorCellStyle,
//         getItemId,
//         oprOptions,
//         portCDOptions,
//         podOptions,
//         fPodOptions,
//         modeOptions: modeOptions as any,
//         deliveryMethodOptions: deliveryMethodOptions as any,
//         ownerOptions: ownerOptions as any,
//         cargoOptions: cargoOptions as any,
//         commodityOptions: commodityOptions as any,
//         cntrClassOptions: cntrClassOptions as any,
//         hangNoiNgoaiOptions: [
//           { value: "N", label: t("domestic") },
//           { value: "NG", label: t("foreign") },
//         ],
//         transitModeOptions: transitModeOptions as any,
//         terminalOptions: terminalOptions as any,
//         rowOptions: rowOptions as any,
//         reeferDangerousCargo,
//         dangerousCargo,
//         oogCargo,
//         odCargo,
//         uppercase,
//       }),
//     [
//       t,
//       itemErrorCellStyle,
//       oprOptions,
//       portCDOptions,
//       podOptions,
//       fPodOptions,
//       modeOptions,
//       deliveryMethodOptions,
//       ownerOptions,
//       cargoOptions,
//       commodityOptions,
//       cntrClassOptions,
//       transitModeOptions,
//       terminalOptions,
//       rowOptions,
//       reeferDangerousCargo,
//       dangerousCargo,
//       oogCargo,
//       odCargo,
//       uppercase,
//     ]
//   );

//   // Update columnDefs for hook when it changes
//   useEffect(() => {
//     setColumnDefsForHook(columnDefs);
//   }, [columnDefs]);

//   // Custom Hooks - Import/Export
//   const { handleGenerateTemplate, handleImportData } = useImportExport({
//     columnDefs,
//     selectedShipKey,
//     currentPage,
//     defaultPageSize,
//     params,
//     modeOptions: modeOptions as any,
//     cntrClassOptions: cntrClassOptions as any,
//     cargoOptions: cargoOptions as any,
//     commodityOptions: commodityOptions as any,
//     deliveryMethodOptions: deliveryMethodOptions as any,
//     oprOptions,
//     portCDOptions,
//     fPodOptions,
//     transitModeOptions: transitModeOptions as any,
//     terminalOptions: terminalOptions as any,
//     hangNoiNgoaiOptions: [
//       { value: "N", label: t("domestic") },
//       { value: "NG", label: t("foreign") },
//     ],
//     fetchDataCus,
//     setEditedRows: setEditedRowsLocal,
//     setDuplicateCusIDs: setDuplicateCusIDsLocal,
//     setChangedValues: setChangedValuesLocal,
//     setLoading: () => {}, // Loading is managed by useTableData
//     form,
//   });

//   // Paste Handler for multi-row paste
//   const { handleFillChanges: fillChangesHandler } = usePasteHandler(
//     () => rowData,
//     (newData) => {
//       // Convert string boolean values to actual booleans
//       const processedData = newData.map((item) => {
//         const processedItem = { ...item };

//         // Handle boolean field (vgm)
//         if (processedItem.vgm !== undefined) {
//           if (typeof processedItem.vgm === "string") {
//             processedItem.vgm =
//               processedItem.vgm?.toString().toLowerCase() === "true" ||
//               processedItem.vgm === "1";
//           }
//         }

//         return processedItem;
//       });

//       setRowData(processedData);
//       setEditedRowsLocal((prevEditedRows) => {
//         const updatedEditedRows = [...prevEditedRows];

//         processedData.forEach((newItem) => {
//           const existingIndex = updatedEditedRows.findIndex(
//             (editedItem) => getItemId(editedItem) === getItemId(newItem)
//           );

//           if (existingIndex !== -1) {
//             updatedEditedRows[existingIndex] = {
//               ...updatedEditedRows[existingIndex],
//               ...newItem,
//             };
//           } else {
//             updatedEditedRows.push(newItem);
//           }
//         });

//         return updatedEditedRows;
//       });
//     },
//     gridRef,
//     (changes) => {
//       // Apply the same boolean conversion to changes
//       const processedChanges = changes.map((change) => {
//         if (!change.id || !change.data) return change;

//         const processedData = { ...change.data };
//         if (
//           processedData.vgm !== undefined &&
//           typeof processedData.vgm === "string"
//         ) {
//           processedData.vgm =
//             processedData.vgm?.toString().toLowerCase() === "true" ||
//             processedData.vgm === "1";
//         }

//         return { ...change, data: processedData };
//       });

//       setChangedValuesLocal((prevChangedValues) => {
//         const updatedChanges = [...prevChangedValues];

//         processedChanges.forEach((newChange) => {
//           if (!newChange.id || !newChange.data) return;

//           // Check if this is a new row (has unitKey but no id)
//           const targetRow = rowData.find(
//             (row) => getItemId(row) === newChange.id
//           );
//           if (!targetRow || !targetRow.id) {
//             return;
//           }

//           const existingIndex = updatedChanges.findIndex(
//             (change) => change.id === newChange.id
//           );

//           if (existingIndex !== -1) {
//             updatedChanges[existingIndex] = {
//               ...updatedChanges[existingIndex],
//               data: {
//                 ...updatedChanges[existingIndex].data,
//                 ...newChange.data,
//               },
//             };
//           } else {
//             updatedChanges.push(newChange);
//           }
//         });

//         return updatedChanges;
//       });
//     }
//   );

//   // Import Excel Component
//   const importExcelComponent = (
//     <div
//       style={{
//         display: "flex",
//         flexDirection: "column",
//         gap: "8px",
//         minWidth: "120px",
//       }}
//     >
//       <ImportExcel
//         onImport={handleImportData}
//         columns={columnDefs}
//         mes={mes as any}
//       />
//       <Button onClick={handleGenerateTemplate} style={{ width: "100%" }}>
//         {mes("generateTemplate")}
//       </Button>
//     </div>
//   );

//   // Handle Form Submit (Filter)
//   const handleFormFinish = useCallback(
//     (values: FormValues) => {
//       console.log("values", values);

//       if (values.shipKey) {
//         fetchDataCus(
//           1,
//           defaultPageSize,
//           undefined,
//           values.shipKey,
//           values.blNo,
//           values.fpod
//         );
//       }
//     },
//     [defaultPageSize]
//   );

//   // Wrapper for handleLoadMore with correct signature
//   const onLoadMore = useCallback(() => {
//     handleLoadMore(currentPage + 1, defaultPageSize, form, selectedShipKey);
//   }, [currentPage, defaultPageSize]);

//   // Wrapper for handleQuicksearch with correct signature
//   const onQuicksearch = useCallback(
//     (quicksearch: string) => {
//       // Call with required parameters
//       handleQuicksearch(
//         quicksearch,
//         [],
//         "",
//         defaultPageSize,
//         selectedShipKey,
//         form
//       );
//     },
//     [handleQuicksearch, defaultPageSize, selectedShipKey, form]
//   );

//   // Load row-specific localSztp options when rowData changes
//   useEffect(() => {
//     if (rowData.length > 0) {
//       loadRowOptions(rowData);
//     }
//   }, [rowData, loadRowOptions]);

//   // Apply custom tooltip CSS
//   useEffect(() => {
//     const styleElement = document.createElement("style");
//     styleElement.textContent = `
//       .ag-tooltip {
//         background-color: #ffeeee !important;
//         color: #d32f2f !important;
//         font-weight: bold !important;
//         border: 1px solid #d32f2f !important;
//         padding: 6px 10px !important;
//       }
//     `;
//     document.head.appendChild(styleElement);

//     return () => {
//       document.head.removeChild(styleElement);
//     };
//   }, []);

//   // Set client-side flag
//   useEffect(() => {
//     setIsClient(true);
//   }, []);

//   // Loading Overlay
//   if (!isClient) {
//     return (
//       <div className="loading-container">
//         <AiOutlineLoading3Quarters className="loading-icon" />
//         <p>Đang tải...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="product-manifest">
//       <LayoutContent
//         layoutType={3}
//         content1={<Filter form={form} onFinish={handleFormFinish} t={t} />}
//         content2={
//           <ProductManifestGrid
//             rowData={rowData}
//             loading={loading}
//             columnDefs={columnDefs}
//             total={total}
//             currentPage={currentPage}
//             defaultPageSize={defaultPageSize}
//             rowSelected={rowSelected > 0}
//             selectedShipData={selectedShipData}
//             gridRef={gridRef}
//             importExcelComponent={importExcelComponent}
//             onCellValueChanged={onCellValueChanged}
//             onSelectionChanged={onSelectionChanged}
//             onLoadMore={onLoadMore}
//             onQuicksearch={onQuicksearch}
//             fillChangesHandler={fillChangesHandler}
//             deleteRow={deleteRow}
//             onSave={onSave}
//             handleModalOk={handleModalOk}
//           />
//         }
//       />
//     </div>
//   );
// };

// export default ProductManifest;
