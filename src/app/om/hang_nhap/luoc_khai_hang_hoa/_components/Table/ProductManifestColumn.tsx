/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";

/**
 * Column definitions for Product Manifest Grid
 * Handles complex cell editors, validators, and conditional styling
 */

interface SelectOption {
  value: string;
  label: string;
  dataItem?: {
    sztp?: string;
    [key: string]: any;
  };
}

interface GetColumnParams {
  t: (key: string) => string;
  itemErrorCellStyle: (itemId: string, field: string, params: any) => any;
  getItemId: (data: any) => string;

  // Options for select editors
  oprOptions: SelectOption[];
  portCDOptions: SelectOption[];
  podOptions: SelectOption[];
  fPodOptions: SelectOption[];
  modeOptions: SelectOption[];
  deliveryMethodOptions: SelectOption[];
  ownerOptions: SelectOption[];
  cargoOptions: SelectOption[];
  commodityOptions: SelectOption[];
  cntrClassOptions: SelectOption[];
  hangNoiNgoaiOptions: SelectOption[];
  transitModeOptions: SelectOption[];
  terminalOptions: SelectOption[];
  rowOptions: SelectOption[][];

  // Conditional flags for header styling
  reeferDangerousCargo: boolean;
  dangerousCargo: boolean;
  oogCargo: boolean;
  odCargo: boolean;

  // Value setters
  uppercase: (params: any) => boolean;
}

export const getProductManifestColumns = ({
  t,
  itemErrorCellStyle,
  getItemId,
  oprOptions,
  portCDOptions,
  podOptions,
  fPodOptions,
  modeOptions,
  deliveryMethodOptions,
  ownerOptions,
  cargoOptions,
  commodityOptions,
  cntrClassOptions,
  hangNoiNgoaiOptions,
  transitModeOptions,
  terminalOptions,
  rowOptions,
  reeferDangerousCargo,
  dangerousCargo,
  oogCargo,
  odCargo,
  uppercase,
}: GetColumnParams): any[] => {
  return [
    {
      field: "quantity",
      headerName: t("quantity"),
      editable: false,
    },
    {
      field: "blNo",
      headerClass: "header-with-asterisk",
      headerName: t("blNumber"),
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "blNo", params);
      },
      editable: true,
    },
    {
      field: "cntrNo",
      headerClass: "header-with-asterisk",
      headerName: t("containerNumber"),
      cellEditorParams: {
        maxLength: 11,
      },
      valueSetter: uppercase,
      type: "string",
      cellRendererSelector: CustomInvalidCntrNoISORenderer,
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "cntrNo", params);
      },
    },
    {
      field: "oprCD",
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: oprOptions,
      },
      valueFormatter: (params: any) => {
        const found = oprOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
      headerName: t("operator"),
      editable: true,
    },
    {
      field: "localSztp",
      headerClass: "header-with-asterisk",
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: (params: any) => {
        const rowIndex = params.node.rowIndex;
        return {
          values: rowOptions[rowIndex] || [],
        };
      },
      valueFormatter: (params: any) => {
        const rowIndex = params.node.rowIndex;
        const found = rowOptions[rowIndex]?.find(
          (item: any) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
      headerName: t("size"),
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "localSztp", params);
      },
    },
    {
      field: "isoSztp",
      headerName: t("isoSize"),
      editable: false,
      valueGetter: (params: any) => {
        const localSztp = params.data.localSztp;
        const rowIndex = params.node.rowIndex;
        const found = rowOptions[rowIndex]?.find(
          (item: any) => item.value === localSztp
        );
        return found ? found.dataItem?.sztp : "";
      },
    },
    {
      field: "status",
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: [
          { value: "F", label: "F" },
          { value: "E", label: "E" },
        ],
      },
      valueFormatter: (params: any) => {
        const feOptions = [
          { value: "F", label: "F" },
          { value: "E", label: "E" },
        ];
        const found = feOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
      headerName: t("feType"),
      editable: true,
    },
    {
      field: "cmdWeight",
      type: "number",
      headerName: t("cargoWeight"),
      headerClass: "header-with-asterisk",
      editable: true,
      valueGetter: (params: any) => {
        // Tự động thêm 2 chữ số sau dấu phẩy
        const value = params.data.cmdWeight;
        return value ? parseFloat(value).toFixed(2) : "";
      },
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "cmdWeight", params);
      },
    },
    {
      field: "vgm",
      headerName: t("vgm"),
      editable: true,
    },
    {
      field: "wgtGrp",
      headerName: t("category"),
      editable: false,
    },
    {
      field: "sealNo",
      headerName: t("sealNumber"),
      type: "string",
      headerClass: "header-with-asterisk",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "sealNo", params);
      },
    },
    {
      field: "sealNo2",
      headerName: t("secondarySealNumber"),
      editable: true,
    },
    {
      field: "cCangXD",
      headerName: t("portOfLoading"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: portCDOptions,
      },
      type: "string",
    },
    {
      field: "pod",
      headerName: t("pod"),
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: podOptions,
      },
      type: "string",
      editable: true,
    },
    {
      field: "fpod",
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: fPodOptions,
      },
      type: "string",
      headerName: t("fpod"),
      editable: true,
    },
    {
      field: "cjModeCD",
      headerClass: "header-with-asterisk",
      headerName: t("cjModeCD"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: modeOptions,
      },
      type: "string",
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "cjModeCD", params);
      },
      valueFormatter: (params: any) => {
        const found = modeOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },
    {
      field: "dMethodCD",
      headerClass: "header-with-asterisk",
      headerName: t("dMethodCD"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: deliveryMethodOptions,
      },
      valueFormatter: (params: any) => {
        const found = deliveryMethodOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
      type: "string",
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "dMethodCD", params);
      },
    },
    {
      field: "cusCD",
      headerName: t("CusID"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      type: "string",
      typeColumn: "Select",
      selectOptions: ownerOptions,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "cusCD", params);
      },
    },
    {
      field: "cargoTypeCD",
      headerClass: "header-with-asterisk",
      headerName: t("cargoTypeCD"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      type: "string",
      cellEditorParams: {
        values: cargoOptions,
      },
      valueFormatter: (params: any) => {
        const found = cargoOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "cargoTypeCD", params);
      },
    },
    {
      field: "cmdCD",
      headerName: t("cmdCD"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: commodityOptions,
        allowAddOption: true,
      },
      valueFormatter: (params: any) => {
        const found = commodityOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "class",
      headerName: t("class"),
      headerClass:
        reeferDangerousCargo || dangerousCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "class", params);
      },
    },
    {
      field: "unno",
      headerName: t("unno"),
      headerClass:
        reeferDangerousCargo || dangerousCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "unno", params);
      },
    },
    {
      field: "temperature",
      headerName: t("temperature"),
      headerClass: reeferDangerousCargo ? "header-with-asterisk" : "",
      type: "string",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "temperature", params);
      },
    },
    {
      field: "vent",
      headerName: t("vent"),
      editable: true,
    },
    {
      field: "ventUnit",
      headerName: t("ventUnit"),
      editable: true,
    },
    {
      field: "cntrClass",
      headerName: t("cntrClass"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      type: "string",
      cellEditorParams: {
        values: cntrClassOptions,
      },
      valueFormatter: (params: any) => {
        const found = cntrClassOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "isLocal",
      headerClass: "header-with-asterisk",
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: hangNoiNgoaiOptions,
      },
      valueFormatter: (params: any) => {
        const found = hangNoiNgoaiOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
      headerName: t("isLocal"),
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "isLocal", params);
      },
    },
    {
      field: "note",
      headerName: t("note"),
      editable: true,
    },
    {
      field: "oogTop",
      headerName: t("oogTop"),
      headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "oogTop", params);
      },
    },
    {
      field: "oogLeft",
      headerName: t("oogLeft"),
      headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "oogLeft", params);
      },
    },
    {
      field: "oogRight",
      headerName: t("oogRight"),
      headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "oogRight", params);
      },
    },
    {
      field: "oogBack",
      headerName: t("oogBack"),
      headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "oogBack", params);
      },
    },
    {
      field: "oogFront",
      headerName: t("oogFront"),
      headerClass: oogCargo || odCargo ? "header-with-asterisk" : "",
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "oogFront", params);
      },
    },
    {
      field: "term",
      headerName: t("term"),
      editable: true,
    },
    {
      field: "sttMnf",
      headerName: t("sttMnf"),
      editable: true,
    },
    {
      field: "transistCD",
      headerClass: "header-with-asterisk",
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: transitModeOptions,
      },
      valueFormatter: (params: any) => {
        const found = transitModeOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
      headerName: t("transistCD"),
      editable: true,
      cellStyle: (params: any) => {
        const itemId = params.data ? getItemId(params.data) : "";
        return itemErrorCellStyle(itemId, "transistCD", params);
      },
    },
    {
      field: "terminalCD",
      headerName: t("terminalCD"),
      editable: true,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: terminalOptions,
      },
      valueFormatter: (params: any) => {
        const found = terminalOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
  ];
};
