/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { showError, showSuccess, showInfo } from "@/hooks/useNotification";
import { store } from "@/lib/store";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { getCntrSztpMap } from "@/services/ca/api";
import {
  getLocalSZPT,
  getOPRShipKey,
  getPORTTableByShipKey,
} from "@/services/selectTableApi";
import { AddCreditLenhHaContHang } from "@/services/so/api";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Card } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useCollectErrorMessagesForItem } from "@/utils/client/errorMessageHelpers";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

interface ContainerData {
  id: string;
  cntrNo: string;
  bookingNo: string;
  oprCD: string;
  localSztp: string;
  isoSztp: string;
  status: string;
  pod: string;
  fpod: string;
  cargoTypeCD: string;
  goods?: string;
  vgm?: number;
  cmdWeight?: number | null;
  sealNo?: string;
  sealNo1?: string;
  isLocal: string;
  terminalCD?: string;
}

interface ContainerListProps {
  showRadioButtons?: boolean;
  radioButtonsProps?: {
    options: { label: string; value: string }[];
    value?: string;
    onChange?: (value: string) => void;
  };
  selectedShipKey?: string;
}

export default function ContainerList({
  showRadioButtons,
  radioButtonsProps,
  selectedShipKey,
}: ContainerListProps) {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("UnloadCont");
  const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
  const [editedRows, setEditedRows] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
  const [localSztpOptions, setLocalSztpOptions] = useState<
    { oprCD: string; localSztp: string }[]
  >([]);
  const [cargoOptions, setCargoOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const itemErrorsFromRedux = useSelector(selectAllItemErrors);
  const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
  const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);

  const collectErrorMessagesForItem =
    useCollectErrorMessagesForItem(itemErrorsFromRedux);

  const [rowData, setRowData] = useState<ContainerData[]>([]);

  const gridRef = useRef<AgGridReact>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [terminalptions, setTerminalOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const offsetRef = useRef<number>(0);

  useEffect(() => {
    setRowData((prevRowData) =>
      prevRowData.map((row) => {
        const itemId = getItemId(row);
        const errorMessages = collectErrorMessagesForItem(itemId);
        return {
          ...row,
          errorMessages: errorMessages,
        };
      })
    );
  }, [itemErrorsFromRedux, collectErrorMessagesForItem]);

  // Fetch data when selectedShipKey changes
  const fetchData = useCallback(async () => {
    if (!selectedShipKey) {
      return;
    }
    try {
      setLoading(true);
      const oprCd = await getOPRShipKey(selectedShipKey);
      setOprOptions(oprCd.data.data);
      const pod = await getPORTTableByShipKey(selectedShipKey, "POD", "1");
      setPodOptions(pod.data.data);
      const fpod = await getPORTTableByShipKey(selectedShipKey, "FPOD", "1");
      setFPodOptions(fpod.data.data);
      setEditedRows([]);
      setDuplicateCusIDs([]);
      setChangedValues([]);
      store.dispatch(clearAllItemErrors());
    } catch (error: any) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedShipKey]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchAllOptions = useCallback(async () => {
    try {
      await fetchAllDropdownOptions(
        {
          setTerminalOptions,
          setCargoOptions,
        },
        offsetRef,
        {
          terminal: true,
          cargo: true,
        }
      );
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, []);

  useEffect(() => {
    const fetchInitialLocalSztp = async () => {
      try {
        const response = await getLocalSZPT();
        setLocalSztpOptions(response.data.data);
      } catch (error) {
        console.error("Error fetching initial localSztp data:", error);
      }
    };

    fetchAllOptions();
    fetchInitialLocalSztp();
  }, [fetchAllOptions]);

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD)
        .map((item) => item.localSztp);
    },
    [localSztpOptions]
  );

  const updateRowDataAndTrackChanges = useCallback(
    (
      id: string,
      idChange: string,
      updatedData: Partial<any>,
      event?: CellValueChangedEvent
    ) => {
      setRowData((prev) =>
        prev.map((row) =>
          getItemId(row) === id ? { ...row, ...updatedData } : row
        )
      );

      if (idChange) {
        setChangedValues((prev) => {
          const index = prev.findIndex((item) => item.id === idChange);
          if (index !== -1) {
            const updatedChanges = [...prev];
            updatedChanges[index].data = {
              ...updatedChanges[index].data,
              ...updatedData,
            };
            return updatedChanges;
          } else {
            return [...prev, { id: idChange, data: updatedData }];
          }
        });
      }

      setEditedRows((prev) => {
        const existingRowIndex = prev.findIndex((row) => getItemId(row) === id);

        if (existingRowIndex !== -1) {
          const updatedRows = [...prev];
          updatedRows[existingRowIndex] = {
            ...updatedRows[existingRowIndex],
            ...updatedData,
          };
          return updatedRows;
        }

        const fullRowData = rowData.find((row) => getItemId(row) === id);
        if (fullRowData) {
          return [...prev, { ...fullRowData, ...updatedData }];
        }
        return prev;
      });

      if (event && gridRef.current && gridRef.current.api) {
        event.api.refreshCells({
          rowNodes: [event.node],
          columns: Object.keys(updatedData),
        });
      }
    },
    [rowData]
  );

  const onCellValueChanged = useCallback(
    async (event: CellValueChangedEvent) => {
      const id = event.data.id;
      const itemId = getItemId(event.data);
      const { newValue } = event;
      const fieldName: any = event.colDef.field;
      validateField(
        fieldName,
        newValue,
        true,
        fieldName,
        "string",
        itemId,
        mes
      );

      if (fieldName === "oprCD" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCD: newValue,
              localSztp,
            });
            if (!localSztp) {
              return;
            }
            setValidationErrors((prev) => {
              if (!prev.includes("localSztp")) {
                return [...prev, "localSztp"];
              }
              return prev;
            });
            return;
          }
          const rowIndex = event.rowIndex ?? -1;
          if (rowIndex !== -1) {
            setRowOptions((prev) => ({
              ...prev,
              [rowIndex]: options,
            }));
          }
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Lỗi khi lấy localSZPTOptions:", error);
        }
      }

      if (fieldName === "localSztp" && newValue) {
        const searchFilter = [
          {
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: event.data.oprCD,
          },
          {
            key: "localSztp",
            type: FilterOperationType.IContains,
            value: newValue,
          },
        ];

        try {
          const res = await getCntrSztpMap(searchFilter);
          if (res.data.data.length <= 0) {
            updateRowDataAndTrackChanges(itemId, id, { isoSztp: null });
            setValidationErrors((prev) => [...prev, "localSztp"]);
            return;
          }

          const isoSztp = res.data.data[0]?.isoSztp || "";
          updateRowDataAndTrackChanges(itemId, id, { isoSztp });
          setValidationErrors((prev) =>
            prev.filter((error) => error !== "localSztp")
          );
        } catch (error) {
          console.error("Error validating localSztp:", error);
        }
      }

      setChangedValues((prevChangedValues) => {
        if (!id) return prevChangedValues;

        const existingItemIndex = prevChangedValues.findIndex(
          (item) => item.id === id
        );

        if (existingItemIndex !== -1) {
          const updatedChangedValues = [...prevChangedValues];
          updatedChangedValues[existingItemIndex] = {
            ...updatedChangedValues[existingItemIndex],
            data: {
              ...updatedChangedValues[existingItemIndex].data,
              [fieldName]: newValue,
            },
          };
          return updatedChangedValues;
        } else {
          return [
            ...prevChangedValues,
            { id, data: { [fieldName]: newValue } },
          ];
        }
      });
      setEditedRows((prev) => {
        const updatedRows = prev.filter((row) => getItemId(row) !== itemId);
        updatedRows.push({ ...event.data, [fieldName]: newValue });
        const allCusIDs = rowData
          .map((row) => row.cntrNo)
          .filter((id) => id && id.trim() !== "");
        const duplicates = allCusIDs.filter(
          (id, index) => allCusIDs.indexOf(id) !== index
        );
        setDuplicateCusIDs(Array.from(new Set(duplicates)));

        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.refreshCells({
            force: true,
            rowNodes: [event.node],
          });
        }

        return updatedRows;
      });
    },
    [rowData, fetchFilteredLocalSZPTOptions, updateRowDataAndTrackChanges, mes]
  );

  useEffect(() => {
    const loadRowOptions = () => {
      const newRowOptions: Record<number, string[]> = {};
      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCD) {
          const options = fetchFilteredLocalSZPTOptions(row.oprCD);
          newRowOptions[i] = options;
        } else {
          newRowOptions[i] = [];
        }
      }
      setRowOptions(newRowOptions);
    };

    if (rowData.length > 0) {
      loadRowOptions();
    }
  }, [rowData, fetchFilteredLocalSZPTOptions]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerClass: "header-with-asterisk",
        headerName: t("containerNo"),
        editable: true,
        filter: true,
        valueSetter: (params) => {
          if (params.newValue) {
            params.data.cntrNo = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
        cellStyle: (params) => {
          if (duplicateCusIDs.includes(params.value)) {
            return { border: "1px solid red", backgroundColor: "#ffe6e6" };
          }
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cntrNo", params);
        },
      },
      {
        field: "bookingNo",
        headerName: t("bookingNo"),
        sortable: true,
      },
      {
        field: "oprCD",
        headerClass: "header-with-asterisk",
        headerName: t("operatingCarrier"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "oprCD", params);
        },
      },
      {
        field: "localSztp",
        headerClass: "header-with-asterisk",
        headerName: t("internalSize"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: (params: any) => {
          const rowIndex = params.node.rowIndex;
          return {
            values: rowOptions[rowIndex] || [],
          };
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "localSztp", params);
        },
      },
      {
        field: "isoSztp",
        headerName: t("isoSize"),
        editable: false,
        valueGetter: (params: any) => {
          return params.data.localSztp ? params.data.isoSztp : null;
        },
      },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: [
            { label: "Full", value: "F" },
            { label: "Empty", value: "E" },
          ],
        },
        valueFormatter: (params) => {
          const fe = [
            { label: "Full", value: "F" },
            { label: "Empty", value: "E" },
          ];
          const found = fe.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
      },
      {
        field: "pod",
        headerClass: "header-with-asterisk",
        headerName: t("portOfDischarge"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: podOptions,
        },
        editable: true,
        filter: true,
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "pod", params);
        },
      },
      {
        field: "fpod",
        headerClass: "header-with-asterisk",
        headerName: t("portOfDestination"),
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: fPodOptions,
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "fpod", params);
        },
        editable: true,
        filter: true,
      },
      {
        field: "cargoTypeCD",
        headerClass: "header-with-asterisk",
        headerName: t("cargoType"),
        editable: true,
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
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cargoTypeCD", params);
        },
      },
      {
        field: "goods",
        headerName: t("goods"),
        sortable: true,
      },
      {
        field: "vgm",
        headerName: "VGM",
        editable: true,
        filter: true,
      },
      {
        field: "cmdWeight",
        headerClass: "header-with-asterisk",
        headerName: t("cmdWeight"),
        editable: true,
        filter: true,
        valueGetter: (params) => {
          const value = params.data.cmdWeight;
          return value ? parseFloat(value).toFixed(2) : "";
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "cmdWeight", params);
        },
      },
      {
        field: "sealNo",
        headerName: "Seal H/Tàu",
        editable: true,
        filter: true,
      },
      {
        field: "sealNo1",
        headerName: "Seal H/Quan",
        editable: true,
        filter: true,
      },
      {
        field: "isLocal",
        headerClass: "header-with-asterisk",
        headerName: t("isLocal"),
        editable: true,
        filter: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: [
            { value: "L", label: t("domestic") },
            { value: "F", label: t("foreign") },
          ],
        },
        valueFormatter: (params) => {
          const hangNoiNgoaiOptions = [
            { value: "L", label: t("domestic") },
            { value: "F", label: t("foreign") },
          ];
          const found = hangNoiNgoaiOptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
        cellStyle: (params) => {
          const itemId = params.data ? getItemId(params.data) : "";
          return itemErrorCellStyle(itemId, "isLocal", params);
        },
      },
      {
        field: "terminalCD",
        headerName: t("terminalCD"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: terminalptions,
        },
        valueFormatter: (params) => {
          const found = terminalptions.find(
            (item) => item.value === params.value
          );
          return found ? found.label : params.value;
        },
      },
    ],
    [
      cargoOptions,
      duplicateCusIDs,
      fPodOptions,
      itemErrorCellStyle,
      oprOptions,
      podOptions,
      rowOptions,
      t,
      terminalptions,
    ]
  );

  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      if (duplicateCusIDs.length > 0) {
        showError(mes("error.duplicateIDs"));
        return;
      }

      const newRows = editedRows.filter((row) => !row.id);
      try {
        const newEntries = newRows.map((row) => {
          const filteredRow = Object.fromEntries(
            Object.entries(row).filter(([, value]) => value !== null)
          );
          return {
            ...filteredRow,
            shipKey: selectedShipKey || "selectedShipKey",
          };
        });

        try {
          const erro = await AddCreditLenhHaContHang(newEntries);
          if (erro.data.length > 0) {
            console.log("Errors from AddCreditLenhHaContHang:", erro.data);
          } else {
            showSuccess(mes("success.rowsAdded", { count: newEntries.length }));
          }
        } catch (error: any) {
          console.log("Error from AddCreditLenhHaContHang:", error);
          showError(
            mes("error.processingRows", {
              error: error.response?.data?.message || "Lỗi khi lưu dữ liệu",
              count: newRows.length,
            })
          );
        }

        setEditedRows([]);
        setDuplicateCusIDs([]);
        setChangedValues([]);
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [editedRows, mes, duplicateCusIDs, selectedShipKey]);

  const handleModalOk = useCallback(
    (count: number) => {
      if (count > 0) {
        const newRows: ContainerData[] = [];
        for (let i = 0; i < count; i++) {
          newRows.push({
            id: `${Date.now()}_${i}`,
            cntrNo: "",
            bookingNo: "",
            oprCD: "",
            localSztp: "",
            isoSztp: "",
            status: "",
            pod: "",
            fpod: "",
            cargoTypeCD: "",
            goods: "",
            vgm: 0,
            cmdWeight: 0,
            sealNo: "",
            sealNo1: "",
            isLocal: "",
            terminalCD: "",
          });
        }
        setRowData((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: count }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  return (
    <Card className="table-card">
      <AgGridComponent
        loading={loading}
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
        columnFlex={0}
        rowSelection="multiple"
        headerHeight={40}
        defaultColDef={{
          resizable: true,
          sortable: true,
          filter: true,
          flex: 1,
          minWidth: 100,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onSave: onSave,
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
        showRadioButtons={showRadioButtons}
        radioButtonsProps={radioButtonsProps}
      />
    </Card>
  );
}
