// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { ColDef } from "@ag-grid-community/core";
// import { useMemo } from "react";
// import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
// import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
// import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
// import { getItemId } from "@/utils/client/validationHelpers";

// interface ColumnDefinitionProps {
//   t: (key: string) => string;
//   duplicateCusIDs: string[];
//   ownerOptions: { label: string; value: string }[];
//   hangNoiNgoaiOptions: { value: string; label: string }[];
//   podOptions: string[];
//   commodity: { label: string; value: string }[];
//   dmgOptions: { label: string; value: string }[];
//   portCDOptions: string[];
//   fPodOptions: string[];
//   cargoOptions: { label: string; value: string }[];
//   transitMode: { label: string; value: string }[];
//   modeOptions: { value: string; label: string }[];
//   methodOptions: { label: string; value: string }[];
//   fe: { label: string; value: string }[];
//   oprOptions: string[];
//   cntrClassOptions: { value: string | null; label: string }[];
//   rowOptions: Record<number, string[]>;
//   handleOwnerScroll: (itemIndex: number, totalLength: number) => void;
//   isLoadingOwnerOptions: boolean;
//   itemErrorCellStyle: (itemId: string, field: string, params: any) => any;
//   reeferDangerousCargo: boolean;
//   dangerousCargo: boolean;
//   oogCargo: boolean;
//   odCargo: boolean;
// }

// export const useColumnDefinitions = ({
//   t,
//   duplicateCusIDs,
//   ownerOptions,
//   hangNoiNgoaiOptions,
//   podOptions,
//   commodity,
//   dmgOptions,
//   portCDOptions,
//   fPodOptions,
//   cargoOptions,
//   transitMode,
//   modeOptions,
//   methodOptions,
//   fe,
//   oprOptions,
//   cntrClassOptions,
//   rowOptions,
//   handleOwnerScroll,
//   isLoadingOwnerOptions,
//   itemErrorCellStyle,
//   reeferDangerousCargo,
//   dangerousCargo,
//   oogCargo,
//   odCargo,
// }: ColumnDefinitionProps): ColDef[] => {
//   return useMemo(
//     () => [
//       {
//         field: "quantity",
//         headerName: t("quantity"),
//         editable: false,
//       },
//       {
//         field: "blNo",
//         headerName: t("blNumber"),
//         headerClass: "header-with-asterisk",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "blNo", params);
//         },
//       },
//       {
//         field: "cntrNo",
//         cellEditorParams: { maxLength: 11 },
//         headerClass: "header-with-asterisk",
//         headerName: t("containerNumber"),
//         editable: true,
//         valueSetter: (params) => {
//           if (params.newValue) {
//             params.data.cntrNo = params.newValue.toUpperCase();
//             return true;
//           }
//           return false;
//         },
//         cellStyle: (params) => {
//           if (duplicateCusIDs.includes(params.value)) {
//             return { border: "1px solid red", backgroundColor: "#ffe6e6" };
//           }
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "cntrNo", params);
//         },
//         cellRendererSelector: (params: any) => {
//           if (!isValidISOContainerNo(params.value)) {
//             return {
//               component: CustomInvalidCntrNoISORenderer,
//               params: {
//                 style: { color: "red" },
//               },
//             };
//           } else {
//             return undefined;
//           }
//         },
//       },
//       {
//         field: "oprCD",
//         type: "string",
//         headerClass: "header-with-asterisk",
//         headerName: t("operator"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: oprOptions,
//         },
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "oprCD", params);
//         },
//       },
//       {
//         field: "localSztp",
//         headerClass: "header-with-asterisk",
//         headerName: t("size"),
//         type: "string",
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: (params: any) => {
//           const rowIndex = params.node.rowIndex;
//           return {
//             values: rowOptions[rowIndex] || [],
//           };
//         },
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "localSztp", params);
//         },
//       },
//       {
//         field: "isoSztp",
//         headerName: t("isoSize"),
//         editable: false,
//         valueGetter: (params: any) => {
//           return params.data.localSztp ? params.data.isoSztp : null;
//         },
//       },
//       {
//         field: "status",
//         headerName: t("feType"),
//         headerClass: "header-with-asterisk",
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: fe,
//         },
//         valueFormatter: (params) => {
//           const found = fe.find((item) => item.value === params.value);
//           return found ? found.label : params.value;
//         },
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "status", params);
//         },
//       },
//       {
//         field: "cmdWeight",
//         type: "number",
//         headerName: t("cargoWeight"),
//         headerClass: "header-with-asterisk",
//         editable: true,
//         valueGetter: (params) => {
//           const value = params.data.cmdWeight;
//           return value ? parseFloat(value).toFixed(2) : "";
//         },
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "cmdWeight", params);
//         },
//       },
//       { field: "vgm", headerName: t("vgm"), editable: true },
//       { field: "wgtGrp", headerName: t("category"), editable: false },
//       {
//         field: "sealNo",
//         headerName: t("sealNumber"),
//         type: "string",
//         headerClass: "header-with-asterisk",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "sealNo", params);
//         },
//       },
//       {
//         field: "sealNo2",
//         headerName: t("secondarySealNumber"),
//         editable: true,
//       },
//       {
//         field: "cCangXD",
//         headerName: t("portOfLoading"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: portCDOptions,
//         },
//         type: "string",
//       },
//       {
//         field: "pod",
//         headerName: t("pod"),
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: podOptions,
//         },
//         type: "string",
//         editable: true,
//       },
//       {
//         field: "fpod",
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: fPodOptions,
//         },
//         type: "string",
//         headerName: t("fpod"),
//         editable: true,
//       },
//       {
//         field: "cjModeCD",
//         headerClass: "header-with-asterisk",
//         headerName: t("cjModeCD"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: modeOptions,
//         },
//         type: "string",
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "cjModeCD", params);
//         },
//         valueFormatter: (params) => {
//           const found = modeOptions.find((item) => item.value === params.value);
//           return found ? found.label : params.value;
//         },
//       },
//       {
//         field: "dMethodCD",
//         headerClass: "header-with-asterisk",
//         headerName: t("dMethodCD"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: methodOptions,
//         },
//         valueFormatter: (params) => {
//           const found = methodOptions.find(
//             (item) => item.value === params.value
//           );
//           return found ? found.label : params.value;
//         },
//         type: "string",
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "dMethodCD", params);
//         },
//       },
//       {
//         field: "cusCD",
//         headerName: t("CusID"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: ownerOptions,
//           onScroll: (itemIndex: number) =>
//             handleOwnerScroll(itemIndex, ownerOptions.length),
//           isLoading: isLoadingOwnerOptions,
//         },
//         valueFormatter: (params) => {
//           const found = ownerOptions.find(
//             (item) => item.value === params.value
//           );
//           return found ? found.label : params.value;
//         },
//         type: "string",
//       },
//       {
//         field: "cargoTypeCD",
//         headerClass: "header-with-asterisk",
//         headerName: t("cargoTypeCD"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         type: "string",
//         cellEditorParams: {
//           values: cargoOptions,
//         },
//         valueFormatter: (params) => {
//           const found = cargoOptions.find(
//             (item) => item.value === params.value
//           );
//           return found ? found.label : params.value;
//         },
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "cargoTypeCD", params);
//         },
//       },
//       {
//         field: "cmdCD",
//         headerName: t("cmdCD"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: commodity,
//           allowAddOption: true,
//         },
//         valueFormatter: (params) => {
//           const found = commodity.find((item) => item.value === params.value);
//           return found ? found.label : params.value;
//         },
//       },
//       {
//         field: "class",
//         headerName: t("class"),
//         headerClass:
//           reeferDangerousCargo || dangerousCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "class", params);
//         },
//       },
//       {
//         field: "unno",
//         headerName: t("unno"),
//         headerClass:
//           reeferDangerousCargo || dangerousCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "unno", params);
//         },
//       },
//       {
//         field: "temperature",
//         headerName: t("temperature"),
//         headerClass: reeferDangerousCargo ? "header-with-asterisk" : "",
//         type: "string",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "temperature", params);
//         },
//       },
//       { field: "vent", headerName: t("vent"), editable: true },
//       { field: "ventUnit", headerName: t("ventUnit"), editable: true },
//       {
//         field: "cntrClass",
//         headerName: t("cntrClass"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         type: "string",
//         cellEditorParams: {
//           values: cntrClassOptions,
//         },
//         valueFormatter: (params) => {
//           const found = cntrClassOptions.find(
//             (item) => item.value === params.value
//           );
//           return found ? found.label : params.value;
//         },
//       },
//       {
//         field: "isLocal",
//         headerClass: "header-with-asterisk",
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: hangNoiNgoaiOptions,
//         },
//         valueFormatter: (params) => {
//           const found = hangNoiNgoaiOptions.find(
//             (item) => item.value === params.value
//           );
//           return found ? found.label : params.value;
//         },
//         headerName: t("isLocal"),
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "isLocal", params);
//         },
//       },
//       { field: "note", headerName: t("note"), editable: true },
//       {
//         field: "oogTop",
//         headerName: t("oogTop"),
//         headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "oogTop", params);
//         },
//       },
//       {
//         field: "oogLeft",
//         headerName: t("oogLeft"),
//         headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "oogLeft", params);
//         },
//       },
//       {
//         field: "oogRight",
//         headerName: t("oogRight"),
//         headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "oogRight", params);
//         },
//       },
//       {
//         field: "oogBack",
//         headerName: t("oogBack"),
//         headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "oogBack", params);
//         },
//       },
//       {
//         field: "oogFront",
//         headerName: t("oogFront"),
//         headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "oogFront", params);
//         },
//       },
//       { field: "term", headerName: t("term"), editable: true },
//       { field: "sttMnf", headerName: t("sttMnf"), editable: true },
//       {
//         field: "transistCD",
//         headerClass: "header-with-asterisk",
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: transitMode,
//         },
//         valueFormatter: (params) => {
//           const found = transitMode.find((item) => item.value === params.value);
//           return found ? found.label : params.value;
//         },
//         headerName: t("transistCD"),
//         editable: true,
//         cellStyle: (params) => {
//           const itemId = params.data ? getItemId(params.data) : "";
//           return itemErrorCellStyle(itemId, "transistCD", params);
//         },
//       },
//       {
//         field: "terminalCD",
//         headerName: t("terminalCD"),
//         editable: true,
//         cellEditor: AntdSelectCellEditor,
//         cellEditorParams: {
//           values: dmgOptions,
//         },
//         valueFormatter: (params) => {
//           const found = dmgOptions.find((item) => item.value === params.value);
//           return found ? found.label : params.value;
//         },
//       },
//     ],
//     [
//       t,
//       ownerOptions,
//       hangNoiNgoaiOptions,
//       podOptions,
//       commodity,
//       dmgOptions,
//       portCDOptions,
//       fPodOptions,
//       duplicateCusIDs,
//       cargoOptions,
//       transitMode,
//       modeOptions,
//       methodOptions,
//       fe,
//       oprOptions,
//       cntrClassOptions,
//       rowOptions,
//       handleOwnerScroll,
//       isLoadingOwnerOptions,
//       itemErrorCellStyle,
//       reeferDangerousCargo,
//       dangerousCargo,
//       oogCargo,
//       odCargo,
//     ]
//   );
// };
