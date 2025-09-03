// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { useCallback } from "react";
// import { CellValueChangedEvent } from "@ag-grid-community/core";
// import { FilterOperationType } from "@chax-at/prisma-filter-common";
// import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
// import { ChangedValue } from "@/model/dtoUpdate";
// import { getCntrSztpMap } from "@/services/ca/api";
// import { showError, showWarning } from "@/hooks/useNotification";
// import { validateField } from "@/utils/client/validateTable/validateField ";
// import { getItemId } from "@/utils/client/validationHelpers";
// import { store } from "@/lib/store";
// import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";

// interface CellChangeHandlerProps {
//   t: (key: string) => string;
//   mes: (key: string) => string;
//   rowData: dtoMnfLd[];
//   isJustSaved: boolean;
//   fetchFilteredLocalSZPTOptions: (oprCD: string) => string[];
//   setRowOptions: React.Dispatch<React.SetStateAction<Record<number, string[]>>>;
//   setChangedValues: React.Dispatch<React.SetStateAction<ChangedValue[]>>;
//   setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
//   setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
//   setRowData: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
//   validateRowData: (data: dtoMnfLd) => boolean;
//   gridRef: React.RefObject<any>;
// }

// export const useCellChangeHandler = ({
//   t,
//   mes,
//   rowData,
//   isJustSaved,
//   fetchFilteredLocalSZPTOptions,
//   setRowOptions,
//   setChangedValues,
//   setEditedRows,
//   setDuplicateCusIDs,
//   setRowData,
//   validateRowData,
//   gridRef,
// }: CellChangeHandlerProps) => {
//   const updateRowDataAndTrackChanges = useCallback(
//     (
//       id: string,
//       idChange: string,
//       updatedData: Partial<any>,
//       event?: CellValueChangedEvent
//     ) => {
//       setRowData((prev) =>
//         prev.map((row) =>
//           getItemId(row) === id ? { ...row, ...updatedData } : row
//         )
//       );

//       if (idChange) {
//         setChangedValues((prev) => {
//           const index = prev.findIndex((item) => item.id === idChange);
//           if (index !== -1) {
//             const updatedChanges = [...prev];
//             updatedChanges[index].data = {
//               ...updatedChanges[index].data,
//               ...updatedData,
//             };
//             return updatedChanges;
//           } else {
//             return [...prev, { id: idChange, data: updatedData }];
//           }
//         });
//       }

//       setEditedRows((prev) => {
//         const existingRowIndex = prev.findIndex((row) => getItemId(row) === id);

//         if (existingRowIndex !== -1) {
//           const updatedRows = [...prev];
//           updatedRows[existingRowIndex] = {
//             ...updatedRows[existingRowIndex],
//             ...updatedData,
//           };
//           return updatedRows;
//         }

//         const fullRowData = rowData.find((row) => getItemId(row) === id);
//         if (fullRowData) {
//           return [...prev, { ...fullRowData, ...updatedData }];
//         }
//         return prev;
//       });

//       if (event && gridRef.current && gridRef.current.api) {
//         event.api.refreshCells({
//           rowNodes: [event.node],
//           columns: Object.keys(updatedData),
//         });
//       }
//     },
//     [rowData, setRowData, setChangedValues, setEditedRows, gridRef]
//   );

//   const onCellValueChanged = useCallback(
//     async (event: CellValueChangedEvent) => {
//       const id = event.data.id;
//       const itemId = getItemId(event.data);
//       const { newValue } = event;
//       const fieldName: any = event.colDef.field;

//       validateField(
//         fieldName,
//         newValue,
//         true,
//         fieldName,
//         "string",
//         itemId,
//         mes
//       );

//       if (fieldName === "cargoTypeCD" && event.oldValue !== newValue) {
//         store.dispatch(clearAllItemErrors());
//         validateRowData(event.data);
//       }

//       if (fieldName === "oprCD" && event.oldValue !== newValue) {
//         try {
//           const options = await fetchFilteredLocalSZPTOptions(newValue);
//           const localSztp = options.length > 0 ? options[0] : null;

//           if (options.length === 0) {
//             updateRowDataAndTrackChanges(itemId, id, {
//               oprCD: newValue,
//               localSztp,
//             });
//             showWarning(mes("noLocalSztpForOperator"));
//             return;
//           }

//           const rowIndex = event.rowIndex ?? -1;
//           if (rowIndex !== -1) {
//             setRowOptions((prev) => ({
//               ...prev,
//               [rowIndex]: options,
//             }));
//           }
//         } catch (error) {
//           console.error("Lỗi khi lấy localSZPTOptions:", error);
//           showError(mes("error.errorSztp"));
//         }
//       }

//       if (fieldName === "localSztp" && newValue) {
//         try {
//           const searchFilter = [
//             {
//               key: "oprCD",
//               type: FilterOperationType.IContains,
//               value: event.data.oprCD,
//             },
//             {
//               key: "localSztp",
//               type: FilterOperationType.IContains,
//               value: newValue,
//             },
//           ];

//           const res = await getCntrSztpMap(searchFilter);
//           if (res.data.data.length <= 0) {
//             updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
//             showWarning(t("localSztpNotExist"));
//             return;
//           }

//           const isoSztp = res.data.data[0]?.isoSztp || "";
//           updateRowDataAndTrackChanges(itemId, id, { isoSztp });
//         } catch (error) {
//           console.error("Error validating localSztp:", error);
//           showError(t("errorValidateInternalSize"));
//         }
//       }

//       setChangedValues((prevChangedValues) => {
//         if (!id) return prevChangedValues;

//         if (isJustSaved) {
//           return prevChangedValues;
//         }

//         const isNewRow = event.data.unitKey && !event.data.id;
//         if (isNewRow) {
//           return prevChangedValues;
//         }

//         const existingItemIndex = prevChangedValues.findIndex(
//           (item) => item.id === id
//         );

//         if (existingItemIndex !== -1) {
//           const updatedChangedValues = [...prevChangedValues];
//           updatedChangedValues[existingItemIndex] = {
//             ...updatedChangedValues[existingItemIndex],
//             data: {
//               ...updatedChangedValues[existingItemIndex].data,
//               [fieldName]: newValue,
//             },
//           };
//           return updatedChangedValues;
//         } else {
//           return [
//             ...prevChangedValues,
//             { id, data: { [fieldName]: newValue } },
//           ];
//         }
//       });

//       setEditedRows((prev) => {
//         const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
//         updatedRows.push({ ...event.data, [fieldName]: newValue });

//         const allCusIDs = rowData
//           .map((row) => row.cntrNo)
//           .filter((id) => id && id.trim() !== "");
//         const duplicates = allCusIDs.filter(
//           (id, index) => allCusIDs.indexOf(id) !== index
//         );
//         setDuplicateCusIDs(Array.from(new Set(duplicates)));

//         if (gridRef.current && gridRef.current.api) {
//           gridRef.current.api.refreshCells({
//             force: true,
//             rowNodes: [event.node],
//           });
//         }

//         return updatedRows;
//       });
//     },
//     [
//       mes,
//       t,
//       validateRowData,
//       fetchFilteredLocalSZPTOptions,
//       updateRowDataAndTrackChanges,
//       setRowOptions,
//       setChangedValues,
//       setEditedRows,
//       setDuplicateCusIDs,
//       rowData,
//       isJustSaved,
//       gridRef,
//     ]
//   );

//   return {
//     onCellValueChanged,
//     updateRowDataAndTrackChanges,
//   };
// };
