/* eslint-disable @typescript-eslint/no-explicit-any */
import { SelectOption } from "@/model/select";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { ColDef } from "@ag-grid-community/core";

interface GetColumnParams {
  t: (key: string) => string;
  isRowValid: (row: any) => boolean;
  applyTextColor: (
    params: any,
    field1: string,
    field2: string,
    matchOption: string,
    option: string
  ) => any;
  matchOption: string;
  option: string;
  oprOptions: string[];
  rowOptions: Record<number, string[]>;
  fe: { value: string; label: string }[];
  portCDOptions: string[];
  podOptions: string[];
  fPodOptions: string[];
  cntrClassOptions: SelectOption[];
  modeOptions: SelectOption[];
  deliveryMethodOptions: SelectOption[];
  cargoOptions: SelectOption[];
  hangNoiNgoaiOptions: SelectOption[];
  terminalOptions: SelectOption[];
  transitModeOptions:SelectOption[];
}

export const getReconcileColumns = ({
  t,
  isRowValid,
  applyTextColor,
  matchOption,
  option,
  oprOptions,
  rowOptions,
  fe,
  portCDOptions,
  podOptions,
  fPodOptions,
  cntrClassOptions,
  modeOptions,
  deliveryMethodOptions,
  cargoOptions,
  hangNoiNgoaiOptions,
  terminalOptions,
  transitModeOptions,
}: GetColumnParams): ColDef[] => {
  return [
    {
      field: "hasCompared",
      headerName: t("reconcile"),
      cellStyle: { display: "flex", justifyContent: "center" },
      editable: (params: any) => isRowValid(params.data),
    },
    {
      field: "mCntrNo",
      headerName: t("containerNumber"),
      editable: false,
      cellEditorParams: {
        maxLength: 11,
      },
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCntrNo",
          "cCntrNo",
          matchOption,
          option
        );
      },
    },
    {
      field: "mShipCd",
      headerName: t("vesselCode"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mShipCd",
          "cShipCd",
          matchOption,
          option
        );
      },
    },
    {
      field: "mShipYear",
      headerName: t("year"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mShipYear",
          "cShipYear",
          matchOption,
          option
        );
      },
    },
    {
      field: "mShipVoy",
      headerName: t("voyage"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mShipVoy",
          "cShipVoy",
          matchOption,
          option
        );
      },
    },
    {
      field: "mOprCd",
      headerName: t("operator"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mOprCd",
          "cOprCd",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: oprOptions,
      },
    },
    {
      field: "mLocalSzpt",
      headerName: t("size"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mLocalSzpt",
          "cLocalSzpt",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: (params: any) => {
        const rowIndex = params.node.rowIndex;
        return {
          values: rowOptions[rowIndex] || [],
        };
      },
    },
    {
      field: "mIsoSztp",
      headerName: t("isoSize"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mIsoSztp",
          "cIsoSztp",
          matchOption,
          option
        );
      },
      valueGetter: (params: any) => {
        return params.data.mLocalSzpt ? params.data.mIsoSztp : null;
      },
    },
    {
      field: "mStatus",
      headerName: t("containerStatus"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mStatus",
          "cStatus",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: fe,
      },
      valueFormatter: (params) => {
        const found = fe.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },
    {
      field: "mCmdWeight",
      headerName: t("cargoWeight"),
      editable: true,
      valueGetter: (params) => {
        const value = params.data.mCmdWeight;
        return value ? parseFloat(value).toFixed(2) : "";
      },

      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCmdWeight",
          "cCmdWeight",
          matchOption,
          option
        );
      },
    },
    {
      field: "mVgm",
      headerName: t("vgm"),
      editable: true,
      cellStyle: (params) => {
        return {
          ...applyTextColor(params, "mVgm", "cVgm", matchOption, option),
          justifyContent: "center",
        };
      },
    },
    {
      field: "mcCangXd",
      headerName: t("portOfLoading"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mcCangXd",
          "cPortCd",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: portCDOptions,
      },
    },
    {
      field: "mPod",
      headerName: t("dischargePort"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(params, "mPod", "cPod", matchOption, option);
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: podOptions,
      },
    },
    {
      field: "mFpod",
      headerName: t("destinationPort"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(params, "mFpod", "cFpod", matchOption, option);
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: fPodOptions,
      },
    },
    {
      field: "mCntrClass",
      headerName: t("direction"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCntrClass",
          "cCntrClass",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: cntrClassOptions,
      },
      valueFormatter: (params) => {
        const found = cntrClassOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "mCjModeCd",
      headerName: t("planCode"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCjModeCd",
          "cCjModeCd",
          matchOption,
          option
        );
      },
      width: 200,
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: modeOptions,
      },
      valueFormatter: (params) => {
        const found = modeOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },
    {
      field: "mDMethodCd",
      headerName: t("gnMethod"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mDMethodCd",
          "cDMethodCd",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: deliveryMethodOptions,
      },
      valueFormatter: (params) => {
        const found = deliveryMethodOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "mCargoType",
      headerName: t("cargoType"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCargoType",
          "cCargoType",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: cargoOptions,
      },
      valueFormatter: (params) => {
        const found = cargoOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "mIsLocal",
      headerName: t("domesticOrForeign"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mIsLocal",
          "cIsLocal",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: hangNoiNgoaiOptions,
      },
      valueFormatter: (params) => {
        const found = hangNoiNgoaiOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "mClass",
      headerName: t("class"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mClass",
          "cClass",
          matchOption,
          option
        );
      },
    },
    {
      field: "mUnno",
      headerName: t("unno"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(params, "mUnno", "cUnno", matchOption, option);
      },
    },
    {
      field: "mTemperature",
      headerName: t("temperature"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mTemperature",
          "cTemperature",
          matchOption,
          option
        );
      },
    },
    {
      field: "mTerminalCd",
      headerName: t("deliveryPort"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mTerminalCd",
          "cTerminalCd",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: terminalOptions,
      },
      valueFormatter: (params) => {
        const found = terminalOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "mTransist",
      headerName: t("transitPort"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mTransist",
          "cTransist",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: transitModeOptions,
      },
      valueFormatter: (params) => {
        const found = transitModeOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },

    // Part 2
    {
      field: "cCntrNo",
      headerName: t("containerNumber"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCntrNo",
          "cCntrNo",
          matchOption,
          option
        );
      },
    },
    {
      field: "cShipID",
      headerName: t("vesselCode"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mShipCd",
          "cShipID",
          matchOption,
          option
        );
      },
    },
    {
      field: "cShipYear",
      headerName: t("year"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mShipYear",
          "cShipYear",
          matchOption,
          option
        );
      },
    },
    {
      field: "cShipVoy",
      headerName: t("voyage"),
      editable: false,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mShipVoy",
          "cShipVoy",
          matchOption,
          option
        );
      },
    },
    {
      field: "cOprCd",
      headerName: t("operator"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mOprCd",
          "cOprCD",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: oprOptions,
      },
    },
    {
      field: "cLocalSzpt",
      headerName: t("size"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mLocalSzpt",
          "cLocalSzpt",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: (params: any) => {
        const rowIndex = params.node.rowIndex;
        return {
          values: rowOptions[rowIndex] || [],
        };
      },
    },
    {
      field: "cIsoSztp",
      headerName: t("isoSize"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mIsoSztp",
          "cIsoSztp",
          matchOption,
          option
        );
      },
      valueGetter: (params: any) => {
        return params.data.localSztp ? params.data.isoSztp : null;
      },
    },
    {
      field: "cStatus",
      headerName: t("containerStatus"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "cStatus",
          "mStatus",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: fe,
      },
      valueFormatter: (params) => {
        const found = fe.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },
    {
      field: "cCmdWeight",
      headerName: t("cargoWeight"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCmdWeight",
          "cCmdWeight",
          matchOption,
          option
        );
      },
    },

    {
      field: "cVgm",
      headerName: t("vgm"),
      editable: true,
      cellEditor: "agCheckboxCellEditor",
      cellRenderer: "agCheckboxCellRenderer",
      cellStyle: (params) => {
        return {
          ...applyTextColor(params, "cVgm", "mVgm", matchOption, option),
          justifyContent: "center",
        };
      },
    },
    {
      field: "cPortCd",
      headerName: t("portOfLoading"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mcCangXd",
          "cPortCd",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: portCDOptions,
      },
    },
    {
      field: "cPod",
      headerName: t("dischargePort"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(params, "mPod", "cPod", matchOption, option);
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: podOptions,
      },
    },
    {
      field: "cFpod",
      headerName: t("destinationPort"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(params, "mFpod", "cFpod", matchOption, option);
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: fPodOptions,
      },
    },
    {
      field: "cCntrClass",
      headerName: t("direction"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCntrClass",
          "cCntrClass",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: cntrClassOptions,
      },
      valueFormatter: (params) => {
        const found = cntrClassOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "cCJModeOUTCD",
      headerName: t("planCode"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCjModeCd",
          "cCJMODEOUTCD",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: modeOptions,
      },
      valueFormatter: (params) => {
        const found = modeOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },
    {
      field: "cDMethodOUTCD",
      headerName: t("gnMethod"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mDMethodCd",
          "cDMethodOUTCD",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: deliveryMethodOptions,
      },

      valueFormatter: (params) => {
        const found = deliveryMethodOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "cCargoType",
      headerName: t("cargoType"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mCargoTypeCD",
          "cCargoType",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: cargoOptions,
      },
      valueFormatter: (params) => {
        const found = cargoOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "cIsLocal",
      headerName: t("domesticOrForeign"),
      editable: true,
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mIsLocal",
          "cIsLocal",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: hangNoiNgoaiOptions,
      },
      valueFormatter: (params) => {
        const found = hangNoiNgoaiOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      editable: (params: any) => {
        if (!params.data.cCntrNo) {
          return false;
        }
        return true;
      },
      field: "cClass",
      headerName: t("class"),
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mClass",
          "cClass",
          matchOption,
          option
        );
      },
    },
    {
      field: "cUnno",
      headerName: t("unno"),
      editable: (params: any) => {
        if (!params.data.cCntrNo) {
          return false;
        }
        return true;
      },
      cellStyle: (params) => {
        return applyTextColor(params, "mUnno", "cUnno", matchOption, option);
      },
    },
    {
      field: "cTemperature",
      headerName: t("temperature"),
      editable: (params: any) => {
        if (!params.data.cCntrNo) {
          return false;
        }
        return true;
      },
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mTemperature",
          "cTemperature",
          matchOption,
          option
        );
      },
    },
    {
      field: "cTerminalCd",
      headerName: t("deliveryPort"),
      editable: (params: any) => {
        if (!params.data.cCntrNo) {
          return false;
        }
        return true;
      },
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mTerminalCd",
          "cTerminalCd",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: terminalOptions,
      },
      valueFormatter: (params) => {
        const found = terminalOptions.find(
          (item) => item.value === params.value
        );
        return found ? found.label : params.value;
      },
    },
    {
      field: "cTransist",
      headerName: t("transitPort"),
      editable: (params: any) => {
        if (!params.data.cCntrNo) {
          return false;
        }
        return true;
      },
      cellStyle: (params) => {
        return applyTextColor(
          params,
          "mTransist",
          "cTransist",
          matchOption,
          option
        );
      },
      cellEditor: AntdSelectCellEditor,
      cellEditorParams: {
        values: transitModeOptions,
      },
      valueFormatter: (params) => {
        const found = transitModeOptions.find((item) => item.value === params.value);
        return found ? found.label : params.value;
      },
    },
    {
      field: "cCmStatus",
      headerName: t("cmstatus"),
      editable: false,
      cellEditor: AntdSelectCellEditor,
      
    },
    {
      field: "ccTLHQ",
      headerName: t("customsDeclaration"),
      editable: false,
    },
    { field: "cSealNo", headerName: t("sealNumber"), editable: false },
    {
      field: "cBooking",
      headerName: t("bookingNumber"),
      editable: true,
    },
  ];
};
