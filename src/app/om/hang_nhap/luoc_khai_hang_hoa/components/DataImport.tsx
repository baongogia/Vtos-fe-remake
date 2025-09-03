// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// import { useCallback } from "react";
// import { dtoMnfLd } from "@/model/om/hang_xuat/mnfLd";
// import { MesError } from "@/model/error";
// import { createListContainerExport } from "@/services/om/api";
// import {
//   showError,
//   showInfo,
//   showSuccess,
//   showWarning,
// } from "@/hooks/useNotification";
// import { store } from "@/lib/store";
// import { clearAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";

// interface DataImportProps {
//   mes: (key: string, params?: any) => string;
//   selectedShipKey: string;
//   currentPage: number;
//   defaultPageSize: number;
//   params?: string;
//   form: any;
//   setLoading: React.Dispatch<React.SetStateAction<boolean>>;
//   setEditedRows: React.Dispatch<React.SetStateAction<dtoMnfLd[]>>;
//   setDuplicateCusIDs: React.Dispatch<React.SetStateAction<string[]>>;
//   setChangedValues: React.Dispatch<React.SetStateAction<any[]>>;
//   fetchDataCus: (
//     currentPage: number,
//     pageSize: number,
//     params?: string,
//     selectedShipKey?: string,
//     blNo?: string,
//     fpod?: string,
//     isLoadMore?: boolean
//   ) => void;
//   isActionRef: React.MutableRefObject<string>;
// }

// export const useDataImport = ({
//   mes,
//   selectedShipKey,
//   currentPage,
//   defaultPageSize,
//   params,
//   form,
//   setLoading,
//   setEditedRows,
//   setDuplicateCusIDs,
//   setChangedValues,
//   fetchDataCus,
//   isActionRef,
// }: DataImportProps) => {
//   // Utility function để normalize data types
//   const normalizeDataTypes = useCallback((item: Partial<dtoMnfLd>) => {
//     const stringFields = [
//       "blNo",
//       "cntrNo",
//       "oprCD",
//       "localSztp",
//       "isoSztp",
//       "status",
//       "cmdWeight",
//       "sealNo",
//       "sealNo2",
//       "cCangXD",
//       "pod",
//       "fpod",
//       "note",
//       "cjModeCD",
//       "dMethodCD",
//       "cargoTypeCD",
//       "cmdCD",
//       "class",
//       "unno",
//       "temperature",
//       "vent",
//       "ventUnit",
//       "cntrClass",
//       "isLocal",
//       "oogTop",
//       "oogLeft",
//       "oogRight",
//       "oogBack",
//       "oogFront",
//       "term",
//       "sttMnf",
//       "transistCD",
//       "terminalCD",
//       "hInsCD",
//       "cusCD",
//     ];

//     const normalizedData: Partial<dtoMnfLd> = { ...item };
//     stringFields.forEach((field) => {
//       const value = item[field as keyof dtoMnfLd];
//       if (value === undefined || value === null || value === "") {
//         normalizedData[field as keyof dtoMnfLd] = undefined;
//       } else {
//         normalizedData[field as keyof dtoMnfLd] = String(value) as any;
//       }
//     });

//     // Handle boolean field (vgm)
//     const vgmValue = item.vgm as any;
//     if (vgmValue === undefined || vgmValue === null || vgmValue === "") {
//       normalizedData.vgm = undefined;
//     } else if (typeof vgmValue === "boolean") {
//       normalizedData.vgm = vgmValue;
//     } else if (typeof vgmValue === "string") {
//       normalizedData.vgm =
//         vgmValue.toLowerCase() === "true" || vgmValue === "1";
//     } else {
//       normalizedData.vgm = Boolean(vgmValue);
//     }

//     return normalizedData;
//   }, []);

//   const handleImportData = useCallback(
//     async (data: Partial<dtoMnfLd>[]): Promise<MesError[]> => {
//       setLoading(true);
//       let dataMes: MesError[] = [];
//       const batchSize = 100;

//       try {
//         console.log("Importing data:", data);
//         const dataWithShipKey = data.map((item) => ({
//           ...normalizeDataTypes(item),
//           shipKey: selectedShipKey,
//           unitKey: item.unitKey || `${Date.now()}_${Math.random()}`,
//         }));

//         // Chia dữ liệu thành các batch
//         const batches = [];
//         for (let i = 0; i < dataWithShipKey.length; i += batchSize) {
//           batches.push(dataWithShipKey.slice(i, i + batchSize));
//         }

//         showInfo(`Đang trong quá trình lưu dữ liệu, vui lòng đợi ....`);

//         // Xử lý tất cả batch song song
//         const batchPromises = batches.map(async (batch, batchIndex) => {
//           try {
//             const res = await createListContainerExport(batch);

//             let batchErrors: MesError[] = [];
//             if (res.data.length > 0) {
//               batchErrors = res.data.map((erro: any) => {
//                 const mesError = {
//                   unitKey: erro.unitKey,
//                   field: "cntrNo",
//                   mes: erro.message,
//                 };
//                 return mesError;
//               });
//             }

//             return {
//               batchIndex,
//               success: true,
//               errors: batchErrors,
//               processedCount: batch.length,
//             };
//           } catch (batchError: any) {
//             console.error(`Lỗi khi xử lý batch ${batchIndex + 1}:`, batchError);
//             const batchErrors = batch.map((item, index) => ({
//               unitKey: item.unitKey || `batch_${batchIndex}_${index}`,
//               field: "cntrNo",
//               mes:
//                 batchError.response?.data?.message ||
//                 batchError.message ||
//                 "Lỗi không xác định",
//             }));

//             return {
//               batchIndex,
//               success: false,
//               errors: batchErrors,
//               processedCount: batch.length,
//             };
//           }
//         });

//         // Chờ tất cả batch hoàn thành
//         const batchResults = await Promise.all(batchPromises);

//         // Tổng hợp kết quả
//         batchResults.forEach((result) => {
//           dataMes = [...dataMes, ...result.errors];
//         });

//         const successfulBatches = batchResults.filter((r) => r.success).length;
//         showInfo(
//           `Đã hoàn thành ${successfulBatches}/${batches.length} batch(s) thành công`
//         );

//         const successCount = data.length - dataMes.length;
//         if (successCount > 0) {
//           showSuccess(
//             `Đã import thành công ${successCount}/${data.length} records`
//           );
//           isActionRef.current = "action";
//           setEditedRows([]);
//           setDuplicateCusIDs([]);
//           setChangedValues([]);
//           fetchDataCus(currentPage, defaultPageSize, params, selectedShipKey);
//           form.resetFields();
//           store.dispatch(clearAllItemErrors());
//         }

//         if (dataMes.length > 0) {
//           showWarning(`Có ${dataMes.length} records gặp lỗi khi import`);
//         }
//       } catch (error: any) {
//         console.error("Lỗi tổng quát khi import:", error);
//         showError(
//           error.response?.data?.message ||
//             error.message ||
//             "Lỗi không xác định khi import dữ liệu"
//         );
//       } finally {
//         setLoading(false);
//       }
//       return dataMes;
//     },
//     [
//       normalizeDataTypes,
//       selectedShipKey,
//       setLoading,
//       isActionRef,
//       setEditedRows,
//       setDuplicateCusIDs,
//       setChangedValues,
//       fetchDataCus,
//       currentPage,
//       defaultPageSize,
//       params,
//       form,
//     ]
//   );

//   return {
//     handleImportData,
//   };
// };
