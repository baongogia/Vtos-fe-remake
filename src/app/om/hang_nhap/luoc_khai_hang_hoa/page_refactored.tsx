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
// import { Form } from "antd";
// import { useTranslations } from "next-intl";
// import { useSelector } from "react-redux";
// import { AgGridReact } from "@ag-grid-community/react";

// // Components
// import LayoutContent from "@/components/layoutContent";
// import AgGridComponent from "@/components/basicUI/cTableAG";
// import SearchForm from "./components/SearchForm";
// import ExcelOperations from "./components/ExcelOperations";

// // Hooks and utilities
// import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";
// import { showInfo, showSuccess, showWarning } from "@/hooks/useNotification";
// import { store } from "@/lib/store";
// import {
//   clearAllItemErrors,
//   selectAllItemErrors,
// } from "@/lib/store/slices/validationErrorsSlice";
// import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
// import { buildQuicksearchParams } from "@/utils/client/buildQuicksearchParams/buildQuicksearchParams";
// import usePasteHandler from "@/utils/client/usePasteHandler";
// import {
//   getItemId,
//   useHasItemFieldError,
//   useItemErrorCellStyle,
// } from "@/utils/client/validationHelpers";

// // Models
// import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
// import { ChangedValue } from "@/model/dtoUpdate";

// // Custom hooks from components
// import { useValidationHelper } from "./components/ValidationHelper";
// import { useColumnDefinitions } from "./components/ColumnDefinitions";
// import { useDataOperations } from "./components/DataOperations";
// import { useCellChangeHandler } from "./components/CellChangeHandler";
// import { useDataImport } from "./components/DataImport";
// import { useOptionsManager } from "./components/OptionsManager";
// import { createForeignKeyMappings } from "./components/ForeignKeyMappings";

// // Styles
// import "./index.scss";

// interface BoardCastChannelNew {
//   quickSearch: string;
// }

// interface FormValues {
//   shipKey: string;
//   blNo?: string;
//   fpod?: string;
// }

// const ProductManifest: React.FC = () => {
//   // Translations
//   const mes = useTranslations("HandleNotion");
//   const t = useTranslations("ProductManifest");

//   // Refs
//   const gridRef = useRef<AgGridReact>(null);
//   const isActionRef = useRef("");

//   // State
//   const [isClient, setIsClient] = useState(false);
//   const [editedRows, setEditedRows] = useState<dtoMnfLd[]>([]);
//   const [rowData, setRowData] = useState<dtoMnfLd[]>([]);
//   const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
//   const [rowSelected, setRowSelected] = useState<number>(0);
//   const [selectedShipKey, setSelectedShipKey] = useState<string>("");
//   const [selectedShipData, setSelectedShipData] = useState<any>(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [params, setParams] = useState<string | undefined>(undefined);
//   const [isJustSaved, setIsJustSaved] = useState(false);
//   const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
//   const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
//   const [loading, setLoading] = useState<boolean>(false);

//   // Ship-related options state
//   const [oprOptions, setOprOptions] = useState<string[]>([]);
//   const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
//   const [podOptions, setPodOptions] = useState<string[]>([]);
//   const [fPodOptions, setFPodOptions] = useState<string[]>([]);

//   const defaultPageSize = 1000;
//   const [form] = Form.useForm();

//   // Redux
//   const itemErrorsFromRedux = useSelector(selectAllItemErrors);
//   const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
//   const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

//   // Custom hooks
//   const optionsManager = useOptionsManager();
//   const { validateRowData } = useValidationHelper({ t, mes, setRowData });

//   // Data operations
//   const { fetchDataCus, onSave, deleteRow } = useDataOperations({
//     mes,
//     form,
//     setLoading,
//     setTotal,
//     setRowData,
//     setOprOptions,
//     setPortCDOptions,
//     setPodOptions,
//     setFPodOptions,
//     setEditedRows,
//     setDuplicateCusIDs,
//     setChangedValues,
//     isActionRef,
//     validateRowData,
//     duplicateCusIDs,
//     editedRows,
//     changedValues,
//     rowData,
//     currentPage,
//     defaultPageSize,
//     params,
//     selectedShipKey,
//   });

//   // Cell change handler
//   const { onCellValueChanged } = useCellChangeHandler({
//     t,
//     mes,
//     rowData,
//     isJustSaved,
//     fetchFilteredLocalSZPTOptions: optionsManager.fetchFilteredLocalSZPTOptions,
//     setRowOptions,
//     setChangedValues,
//     setEditedRows,
//     setDuplicateCusIDs,
//     setRowData,
//     validateRowData,
//     gridRef,
//   });

//   // Data import
//   const { handleImportData } = useDataImport({
//     mes,
//     selectedShipKey,
//     currentPage,
//     defaultPageSize,
//     params,
//     form,
//     setLoading,
//     setEditedRows,
//     setDuplicateCusIDs,
//     setChangedValues,
//     fetchDataCus,
//     isActionRef,
//   });

//   // Column definitions
//   const columnDefs = useColumnDefinitions({
//     t,
//     duplicateCusIDs,
//     ownerOptions: optionsManager.ownerOptions,
//     hangNoiNgoaiOptions: optionsManager.hangNoiNgoaiOptions,
//     podOptions,
//     commodity: optionsManager.commodity,
//     dmgOptions: optionsManager.dmgOptions,
//     portCDOptions,
//     fPodOptions,
//     cargoOptions: optionsManager.cargoOptions,
//     transitMode: optionsManager.transitMode,
//     modeOptions: optionsManager.modeOptions,
//     methodOptions: optionsManager.methodOptions,
//     fe: optionsManager.fe,
//     oprOptions,
//     cntrClassOptions: optionsManager.cntrClassOptions,
//     rowOptions,
//     handleOwnerScroll: optionsManager.handleOwnerScroll,
//     isLoadingOwnerOptions: optionsManager.isLoadingOwnerOptions,
//     itemErrorCellStyle,
//     reeferDangerousCargo: rowData.some((row) => row.cargoTypeCD === "DR"),
//     dangerousCargo: rowData.some((row) => row.cargoTypeCD === "DG"),
//     oogCargo: rowData.some(
//       (row) =>
//         row.cargoTypeCD?.includes("OG") || row.cargoTypeCD?.includes("OO")
//     ),
//     odCargo: rowData.some((row) => row.cargoTypeCD === "OD"),
//   });

//   // Error handling
//   const collectErrorMessagesForItem =
//     useCollectErrorMessagesForItem(itemErrorsFromRedux);

//   useEffect(() => {
//     setRowData((prevRowData) =>
//       prevRowData.map((row) => {
//         const itemId = getItemId(row);
//         const errorMessages = collectErrorMessagesForItem(itemId);
//         return {
//           ...row,
//           errorMessages: errorMessages,
//         };
//       })
//     );
//   }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

//   // Validation effects
//   useEffect(() => {
//     store.dispatch(clearAllItemErrors());
//     if (rowData.length > 0) {
//       rowData.forEach((row) => {
//         validateRowData(row);
//       });
//     }
//   }, [t, mes, rowData, validateRowData]);

//   useEffect(() => {
//     if (gridRef.current && gridRef.current.api) {
//       gridRef.current.api.refreshHeader();
//     }
//   }, [itemErrorsFromRedux]);

//   // Row options management
//   useEffect(() => {
//     const loadRowOptions = () => {
//       const newRowOptions: Record<number, string[]> = {};
//       for (let i = 0; i < rowData.length; i++) {
//         const row = rowData[i];
//         if (row.oprCD) {
//           const options = optionsManager.fetchFilteredLocalSZPTOptions(
//             row.oprCD
//           );
//           newRowOptions[i] = options;
//         } else {
//           newRowOptions[i] = [];
//         }
//       }
//       setRowOptions(newRowOptions);
//     };

//     if (rowData.length > 0) {
//       loadRowOptions();
//     }
//   }, [rowData, optionsManager]);

//   // Client-side rendering check
//   useEffect(() => {
//     setIsClient(true);
//   }, []);

//   // Body overflow management
//   useEffect(() => {
//     document.body.style.overflowX = "hidden";
//     document.documentElement.style.overflowX = "hidden";

//     return () => {
//       document.body.style.overflowX = "auto";
//       document.documentElement.style.overflowX = "auto";
//     };
//   }, []);

//   // Grid refresh effects
//   useEffect(() => {
//     if (gridRef.current && gridRef.current.api) {
//       gridRef.current.api.refreshHeader();
//     }
//   }, [t]);

//   useEffect(() => {
//     if (gridRef.current && gridRef.current.api) {
//       gridRef.current.api.redrawRows();
//     }
//   }, [
//     duplicateCusIDs,
//     rowData,
//     editedRows,
//     changedValues,
//     currentPage,
//     defaultPageSize,
//     params,
//     selectedShipKey,
//     validateRowData,
//     mes,
//     fetchDataCus,
//   ]);

//   // Tooltip styles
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

//   // Handlers
//   const handleLoadMore = async (nextPage: number, pageSize: number) => {
//     setLoading(true);
//     try {
//       await fetchDataCus(
//         nextPage,
//         pageSize,
//         params,
//         selectedShipKey,
//         form.getFieldValue("blNo"),
//         form.getFieldValue("fpod"),
//         true
//       );
//       setCurrentPage(nextPage);
//     } catch (error) {
//       console.error("Lỗi khi load thêm dữ liệu:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const onFinish = (values: FormValues) => {
//     isActionRef.current = "";
//     setCurrentPage(1);
//     fetchDataCus(
//       1,
//       defaultPageSize,
//       params,
//       selectedShipKey,
//       values.blNo,
//       values.fpod,
//       false
//     );
//   };

//   const handleSelectShip = (selectedShip: any) => {
//     form.setFieldsValue({ shipKey: selectedShip.shipKey });
//     setSelectedShipKey(selectedShip.shipKey);
//     setSelectedShipData(selectedShip);
//     setCurrentPage(1);
//     setRowData([]);
//   };

//   const onSelectionChanged = useCallback(() => {
//     const selectedNodes = gridRef.current?.api.getSelectedNodes();
//     setRowSelected(selectedNodes ? selectedNodes.length : 0);
//   }, []);

//   const handleModalOk = useCallback(
//     (count: number) => {
//       if (count > 0) {
//         const newRows: dtoMnfLd[] = [];
//         for (let i = 0; i < count; i++) {
//           newRows.push({
//             unitKey: `${Date.now()}_${i}`,
//             shipKey: selectedShipKey,
//             quantity: 0,
//             blNo: null,
//             cntrNo: "",
//             oprCD: null,
//             localSztp: null,
//             isoSztp: null,
//             status: null,
//             cmdWeight: null,
//             vgm: false,
//             wgtGrp: null,
//             sealNo: null,
//             sealNo2: null,
//             cCangXD: null,
//             pod: null,
//             fpod: null,
//             cjModeCD: "",
//             dMethodCD: "",
//             cusCD: null,
//             cargoTypeCD: "",
//             cmdCD: null,
//             class: null,
//             unno: null,
//             temperature: null,
//             vent: "",
//             ventUnit: null,
//             cntrClass: "1",
//             isLocal: "",
//             note: null,
//             oogTop: null,
//             oogLeft: null,
//             oogRight: null,
//             oogBack: null,
//             oogFront: null,
//             term: null,
//             sttMnf: null,
//             transistCD: "",
//             terminalCD: "",
//             hInsCD: "",
//           });
//         }
//         setRowData((prev) => [...newRows, ...prev]);
//         showSuccess(mes("success.rowsAdded", { count: count }));
//       } else {
//         showWarning(mes("error.invalidRowCount"));
//       }
//     },
//     [mes, selectedShipKey]
//   );

//   // Paste handler
//   const { handleFillChanges: fillChangesHandler } = usePasteHandler(
//     () => rowData,
//     (newData) => {
//       const processedData = newData.map((item) => {
//         const processedItem = { ...item };
//         columnDefs.forEach((col) => {
//           const field = col.field as string;
//           if (field && processedItem[field] !== undefined) {
//             if (field === "vgm") {
//               if (typeof processedItem[field] === "string") {
//                 processedItem[field] =
//                   processedItem[field]?.toString().toLowerCase() === "true" ||
//                   processedItem[field] === "1";
//               }
//             }
//           }
//         });
//         return processedItem;
//       });

//       setRowData(processedData);
//       setEditedRows((prevEditedRows) => {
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
//       const processedChanges = changes.map((change) => {
//         if (!change.id || !change.data) return change;
//         const processedData = { ...change.data };
//         if ("vgm" in processedData && typeof processedData.vgm === "string") {
//           processedData.vgm =
//             processedData.vgm?.toString().toLowerCase() === "true" ||
//             processedData.vgm === "1";
//         }
//         return { ...change, data: processedData };
//       });

//       setChangedValues((prevChangedValues) => {
//         if (isJustSaved) {
//           return prevChangedValues;
//         }
//         const updatedChanges = [...prevChangedValues];
//         processedChanges.forEach((newChange) => {
//           if (!newChange.id) return;
//           const currentRowData = rowData;
//           const targetRow = currentRowData.find(
//             (row: any) => getItemId(row) === newChange.id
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

//   // Foreign key mappings for Excel
//   const foreignKeyMappings = useMemo(
//     () =>
//       createForeignKeyMappings(
//         optionsManager,
//         oprOptions,
//         portCDOptions,
//         fPodOptions
//       ),
//     [optionsManager, oprOptions, portCDOptions, fPodOptions]
//   );

//   // Quick search handler
//   const handleQuicksearch = useCallback(
//     (
//       searchText: string | "",
//       selectedFilterColumns: any[],
//       filterValues: string | "",
//       paginationSize: number
//     ) => {
//       setCurrentPage(1);
//       if (!searchText && !filterValues) {
//         setParams(undefined);
//         fetchDataCus(
//           1,
//           paginationSize,
//           undefined,
//           selectedShipKey,
//           form.getFieldValue("blNo"),
//           form.getFieldValue("fpod"),
//           false
//         );
//         return;
//       }
//       const params = buildQuicksearchParams(
//         searchText,
//         selectedFilterColumns,
//         filterValues,
//         columnDefs
//       );
//       setParams(params);
//       fetchDataCus(
//         1,
//         paginationSize,
//         params,
//         selectedShipKey,
//         form.getFieldValue("blNo"),
//         form.getFieldValue("fpod"),
//         false
//       );
//     },
//     [selectedShipKey, columnDefs, form, fetchDataCus]
//   );

//   if (!isClient) {
//     return null;
//   }

//   return (
//     <div style={{ width: "100%", height: "100%" }}>
//       <LayoutContent
//         layoutType={3}
//         content1={
//           <SearchForm
//             t={t}
//             form={form}
//             onFinish={onFinish}
//             onSelectShip={handleSelectShip}
//           />
//         }
//         content2={
//           <AgGridComponent
//             rowData={rowData}
//             loading={loading}
//             columnDefs={columnDefs}
//             onCellValueChanged={onCellValueChanged}
//             onSelectionChanged={onSelectionChanged}
//             gridRef={gridRef}
//             maxRowsVisible={10}
//             showExportExcel={true}
//             exportFileName={
//               selectedShipData
//                 ? `LKKH-${selectedShipData.shipCD}-${selectedShipData.vessel?.shipName}-${selectedShipData.imVoy}-${selectedShipData.exVoy}`
//                 : "Mẫu-lược-khai-hàng-hóa"
//             }
//             importComponent={
//               <ExcelOperations
//                 columnDefs={columnDefs}
//                 foreignKeyMappings={foreignKeyMappings}
//                 onImport={handleImportData}
//               />
//             }
//             enableInfiniteScroll={true}
//             onLoadMore={handleLoadMore}
//             hasMore={rowData.length < total}
//             infiniteScrollThreshold={100}
//             total={total}
//             paginationPageSize={defaultPageSize}
//             paginationCurrentPage={currentPage}
//             onQuicksearch={handleQuicksearch}
//             onFillChanges={fillChangesHandler}
//             showSearch={true}
//             showActionButtons={true}
//             actionButtonsProps={{
//               onDelete: () => deleteRow(gridRef),
//               onSave,
//               rowSelected,
//               showAddRowsModal: true,
//               modalInitialCount: 1,
//               onModalOk: handleModalOk,
//             }}
//           />
//         }
//       />
//     </div>
//   );
// };

// export default ProductManifest;
