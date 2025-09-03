// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { useCallback, useRef } from "react";
// import { FilterOperationType } from "@chax-at/prisma-filter-common";
// import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
// import {
//   createListContainerExport,
//   deleteLkhh,
//   getLkhh,
//   updateListContainerExportLkhh,
// } from "@/services/om/api";
// import {
//   getOPRShipKey,
//   getPORTTableByShipKey,
// } from "@/services/selectTableApi";
// import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
// import { getItemId } from "@/utils/client/validationHelpers";
// import { ChangedValue } from "@/model/dtoUpdate";
// import { store } from "@/lib/store";
// import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
// import { AgGridReact } from "@ag-grid-community/react";

// interface DataOperationsProps {
//   mes: (key: string, params?: any) => string;
//   form: any;
//   setLoading: React.Dispatch<React.SetStateAction<boolean>>;
//   setTotal: React.Dispatch<React.SetStateAction<number>>;
//   setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
//   setOprOptions: React.Dispatch<React.SetStateAction<string[]>>;
//   setPortCDOptions: React.Dispatch<React.SetStateAction<string[]>>;
//   setPodOptions: React.Dispatch<React.SetStateAction<string[]>>;
//   setFPodOptions: React.Dispatch<React.SetStateAction<string[]>>;
//   setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
//   setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
//   setChangedValues: React.Dispatch<React.SetStateAction<ChangedValue[]>>;
//   isActionRef: React.MutableRefObject<string>;
//   validateRowData: (data: dtoMnfLd) => boolean;
//   duplicateCusIDs: string[];
//   editedRows: dtoMnfLd[];
//   changedValues: ChangedValue[];
//   rowData: dtoMnfLd[];
//   currentPage: number;
//   defaultPageSize: number;
//   params?: string;
//   selectedShipKey: string;
// }

// export const useDataOperations = ({
//   mes,
//   form,
//   setLoading,
//   setTotal,
//   setRowData,
//   setOprOptions,
//   setPortCDOptions,
//   setPodOptions,
//   setFPodOptions,
//   setEditedRows,
//   setDuplicateCusIDs,
//   setChangedValues,
//   isActionRef,
//   validateRowData,
//   duplicateCusIDs,
//   editedRows,
//   changedValues,
//   rowData,
//   currentPage,
//   defaultPageSize,
//   params,
//   selectedShipKey,
// }: DataOperationsProps) => {
//   const setIsJustSaved = useRef(false);

//   const fetchDataCus = useCallback(
//     async (
//       currentPage: number,
//       pageSize: number,
//       params?: string,
//       selectedShipKey?: string,
//       blNo?: string,
//       fpod?: string,
//       isLoadMore: boolean = false
//     ) => {
//       if (!selectedShipKey) {
//         showWarning(mes("warning.selectShipFirst"));
//         return;
//       }
//       setLoading(true);
//       let offset = currentPage - 1;
//       if (offset <= 0) {
//         offset = 0;
//       } else {
//         offset = (currentPage - 1) * pageSize;
//       }
//       try {
//         const searchFilter: any = [
//           { key: "limit", type: "=", value: pageSize },
//           { key: "offset", type: "=", value: offset },
//         ];
//         if (selectedShipKey)
//           searchFilter.push({
//             key: "shipKey",
//             type: "ilike",
//             value: selectedShipKey,
//           });
//         if (blNo)
//           searchFilter.push({
//             key: "blNo",
//             type: FilterOperationType.IContains,
//             value: blNo,
//           });
//         if (fpod)
//           searchFilter.push({
//             key: "fpod",
//             type: FilterOperationType.IContains,
//             value: fpod,
//           });

//         const res = await getLkhh(searchFilter, params);
//         const allData = res.data.data;
//         setTotal(res.data.count);

//         const oprCd = await getOPRShipKey(selectedShipKey);
//         setOprOptions(oprCd.data.data);
//         const portCd = await getPORTTableByShipKey(selectedShipKey, "POL", "1");
//         setPortCDOptions(portCd.data.data);
//         const pod = await getPORTTableByShipKey(selectedShipKey, "POD", "1");
//         setPodOptions(pod.data.data);
//         const fpol = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
//         setFPodOptions(fpol.data.data);

//         // Tính toán quantity dựa trên blNo
//         const blNoCounts: Record<string, number> = {};

//         if (isLoadMore) {
//           const existingBlNos = new Set<string>();
//           setRowData((prevData) => {
//             prevData.forEach((item: dtoMnfLd) => {
//               if (item.blNo) {
//                 blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
//                 existingBlNos.add(item.blNo);
//               }
//             });
//             return prevData;
//           });

//           allData.forEach((item: dtoMnfLd) => {
//             if (item.blNo) {
//               blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
//             }
//           });
//         } else {
//           allData.forEach((item: dtoMnfLd) => {
//             if (item.blNo) {
//               blNoCounts[item.blNo] = (blNoCounts[item.blNo] || 0) + 1;
//             }
//           });
//         }

//         const data = allData.map((item: dtoMnfLd) => ({
//           ...item,
//           quantity: item.blNo ? blNoCounts[item.blNo] : 0,
//         }));

//         if (isLoadMore) {
//           setRowData((prevData) => {
//             const updatedPrevData = prevData.map((item) => ({
//               ...item,
//               quantity: item.blNo ? blNoCounts[item.blNo] : 0,
//             }));
//             return [...updatedPrevData, ...data];
//           });
//         } else {
//           setRowData(data);
//         }

//         if (isActionRef.current !== "action") {
//           if (allData.length <= 0) {
//             showWarning(mes("nofind"));
//           } else {
//             showSuccess(mes("successs"));
//           }
//         }

//         if (isActionRef.current !== "action") {
//           setEditedRows([]);
//           setDuplicateCusIDs([]);
//           setChangedValues([]);
//         }
//       } catch (error: any) {
//         showError(error.response.data || "Failed to fetch dataaa");
//       } finally {
//         setLoading(false);
//       }
//     },
//     [
//       mes,
//       setLoading,
//       setTotal,
//       setRowData,
//       setOprOptions,
//       setPortCDOptions,
//       setPodOptions,
//       setFPodOptions,
//       setEditedRows,
//       setDuplicateCusIDs,
//       setChangedValues,
//       isActionRef,
//     ]
//   );

//   const onSave = useCallback(async () => {
//     if (editedRows.length > 0 || changedValues.length > 0) {
//       const currentChangedValues = [...changedValues];
//       setChangedValues([]);
//       setIsJustSaved.current = true;

//       if (duplicateCusIDs.length > 0) {
//         showError(mes("error.duplicateIDs"));
//         return;
//       }

//       const updatedRowIds = new Set<string>();
//       const newRows = editedRows.filter((row) => row.unitKey !== undefined);
//       const updatedRows = editedRows.filter((row) => {
//         if (row.id) {
//           const isInChangedValues = changedValues.some(
//             (change) => change.id === row.id
//           );
//           if (isInChangedValues) {
//             updatedRowIds.add(row.id);
//             return true;
//           }
//         }
//         return false;
//       });

//       try {
//         let allRowsToValidate: any[] = [];
//         if (newRows.length > 0) {
//           allRowsToValidate = [...allRowsToValidate, ...newRows];
//         }
//         if (updatedRows.length > 0) {
//           allRowsToValidate = [...allRowsToValidate, ...updatedRows];
//         }

//         const invalidRows = allRowsToValidate.filter(
//           (row) => !validateRowData(row)
//         );

//         if (invalidRows.length > 0) {
//           setRowData((prevRowData) =>
//             prevRowData.map((row) =>
//               invalidRows.some(
//                 (invalidRow) => getItemId(invalidRow) === getItemId(row)
//               )
//                 ? { ...row, isError: true, isSaved: false }
//                 : row
//             )
//           );
//           return;
//         }

//         if (newRows.length > 0) {
//           const validNewRows = newRows.filter((row) => {
//             const hasData = Object.values(row).some(
//               (value) => value !== null && value !== undefined && value !== ""
//             );
//             return hasData;
//           });

//           if (validNewRows.length > 0) {
//             const newEntries = validNewRows.map((row) => {
//               const filteredRow = Object.fromEntries(
//                 Object.entries(row).filter(([, value]) => value !== null)
//               ) as dtoMnfLd;
//               return filteredRow;
//             });
//             const erro = await createListContainerExport(newEntries);

//             if (erro.data.length > 0) {
//               setRowData((prevRowData) =>
//                 prevRowData.map((row) => {
//                   const errorItem = erro.data.find(
//                     (errItem: any) => errItem.unitKey === row.unitKey
//                   );
//                   return errorItem
//                     ? {
//                         ...row,
//                         isError: true,
//                         isSaved: false,
//                         errorMessages: errorItem.message,
//                       }
//                     : row;
//                 })
//               );

//               setEditedRows((prevEditedRows) =>
//                 prevEditedRows.filter((row) => {
//                   if (row.id) return true;
//                   const isInErrorData = erro.data.some(
//                     (errItem: any) => errItem.unitKey === row.unitKey
//                   );
//                   return isInErrorData;
//                 })
//               );
//             } else {
//               showSuccess(
//                 mes("success.rowsAdded", { count: newEntries.length })
//               );
//               setChangedValues([]);
//             }
//           }
//         }

//         if (currentChangedValues.length > 0) {
//           const validChanges = currentChangedValues.filter((change) => {
//             return (
//               change.id && change.data && Object.keys(change.data).length > 0
//             );
//           });

//           if (validChanges.length > 0) {
//             const updatedEntries = validChanges.map((row: any) => {
//               return {
//                 mnfLdId: row.id,
//                 ...row.data,
//               };
//             });
//             const erro = await updateListContainerExportLkhh(updatedEntries);

//             if (erro.data.length > 0) {
//               setRowData((prevRowData) =>
//                 prevRowData.map((row) => {
//                   const errorItem = erro.data.find(
//                     (errItem: any) => errItem.mnfLdId === row.id
//                   );
//                   return errorItem
//                     ? {
//                         ...row,
//                         isError: true,
//                         isSaved: false,
//                         errorMessages: errorItem.message,
//                       }
//                     : row;
//                 })
//               );

//               setEditedRows((prevEditedRows) =>
//                 prevEditedRows.filter((row) => {
//                   if (row.unitKey) return true;
//                   const isInErrorData = erro.data.some(
//                     (errItem: any) => errItem.mnfLdId === row.id
//                   );
//                   return isInErrorData;
//                 })
//               );
//             } else {
//               showSuccess(
//                 mes("success.customersUpdated", { count: validChanges.length })
//               );
//             }
//           }
//         }

//         setRowData((prevRowData) =>
//           prevRowData.map((row) =>
//             editedRows.some(
//               (editedRow) => getItemId(editedRow) === getItemId(row)
//             )
//               ? { ...row, isError: false, isSaved: true }
//               : row
//           )
//         );

//         isActionRef.current = "action";
//         setEditedRows([]);
//         setDuplicateCusIDs([]);
//         setChangedValues([]);
//         store.dispatch(clearAllItemErrors());
//         form.resetFields();

//         setIsJustSaved.current = true;
//         setTimeout(() => {
//           setEditedRows([]);
//           setChangedValues([]);
//           setIsJustSaved.current = false;
//         }, 100);

//         if (selectedShipKey) {
//           fetchDataCus(currentPage, defaultPageSize, params, selectedShipKey);
//         }
//       } catch (error: any) {
//         const errorMessage =
//           error.response?.data?.message || error.message || "Unknown error";
//         showError(mes("error.processingRows", { error: errorMessage }));
//       }
//     }
//   }, [
//     editedRows,
//     changedValues,
//     duplicateCusIDs,
//     validateRowData,
//     setRowData,
//     setEditedRows,
//     setDuplicateCusIDs,
//     setChangedValues,
//     mes,
//     form,
//     isActionRef,
//     currentPage,
//     defaultPageSize,
//     params,
//     selectedShipKey,
//     fetchDataCus,
//   ]);

//   const deleteRow = useCallback(
//     async (gridRef: React.RefObject<AgGridReact>) => {
//       const selectedNodes = gridRef.current?.api.getSelectedNodes();

//       if (selectedNodes && selectedNodes.length > 0) {
//         const selectedData = selectedNodes.map((node) => node.data);
//         const remainingRows = [...rowData];
//         try {
//           for (const data of selectedData) {
//             if (data.id) {
//               await deleteLkhh(data.id);
//             }
//             const index = remainingRows.findIndex(
//               (row) => getItemId(row) === getItemId(data)
//             );
//             if (index !== -1) {
//               remainingRows.splice(index, 1);
//             }

//             setEditedRows((prevEditedRows) =>
//               prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
//             );
//           }
//           isActionRef.current = "action";
//           setRowData(remainingRows);
//           showSuccess(mes("success.rowsDeleted"));
//         } catch (error: any) {
//           showError(error.response?.data?.message);
//         }
//       } else {
//         showWarning(mes("warning.noRowsSelected"));
//       }
//     },
//     [rowData, mes, setEditedRows, setRowData, isActionRef]
//   );

//   return {
//     fetchDataCus,
//     onSave,
//     deleteRow,
//   };
// };
