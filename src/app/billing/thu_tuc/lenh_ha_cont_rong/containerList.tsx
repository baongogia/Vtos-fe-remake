/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Button, Card } from "antd";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import { GiMoneyStack } from "react-icons/gi";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import {
  clearAllItemErrors,
  selectAllItemErrors,
} from "@/lib/store/slices/validationErrorsSlice";
import { store } from "@/lib/store";
import { validateField } from "@/utils/client/validateTable/validateField ";
import {
  getItemId,
  useHasItemFieldError,
  useItemErrorCellStyle,
} from "@/utils/client/validationHelpers";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { getLocalSZPT } from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useSelector } from "react-redux";

import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { getCntrSztpMap } from "@/services/ca/api";
import { isValidISOContainerNo } from "@/utils/client/validateTable/validateCntrNoISO6346";
import CustomInvalidCntrNoISORenderer from "@/components/checkContainerISO/CustomInvalidCntrISO";
import { ContainerAttachService } from "@/model/billing/containerData";

interface ContainerListProps {
  selectedOwner?: string;
  rowData: ContainerAttachService[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerAttachService[]>>;
  selectedPayer?: string;
  onPaymentComplete?: (generatedOrderCode: string) => void;
}

export interface ContainerListRef {
  validateRows: () => boolean;
  resetData: () => void;
}

const ContainerList = forwardRef<ContainerListRef, ContainerListProps>(
  function ContainerList(
    { rowData, setRowData, selectedPayer }: ContainerListProps,
    ref
  ) {
    const t = useTranslations("EmptyContReleaseOrder");
    const gridRef = useRef<AgGridReact>(null);
    const mes = useTranslations("HandleNotion");
    const [duplicateCusIDs, setDuplicateCusIDs] = useState<string[]>([]);
    const [rowSelected, setRowSelected] = useState<number>(0);

    const [localSztpOptions, setLocalSztpOptions] = useState<
      { oprCD: string; localSztp: string }[]
    >([]);
    const [cargoOptions, setCargoOptions] = useState<
      { label: string; value: string }[]
    >([]);
    const offsetRef = useRef<number>(0);
    const itemErrorsFromRedux = useSelector(selectAllItemErrors);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const hasItemFieldError = useHasItemFieldError(itemErrorsFromRedux);
    const itemErrorCellStyle = useItemErrorCellStyle(hasItemFieldError);
    const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});
    const [hangNoiNgoaiOptions] = useState([
      { value: "L", label: mes("domestic") },
      { value: "F", label: mes("foreign") },
    ]);
    const fetchAllOptions = useCallback(async () => {
      try {
        await fetchAllDropdownOptions(
          {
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
    }, []);

    const onSelectionChanged = useCallback(() => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();
      setRowSelected(selectedNodes ? selectedNodes.length : 0);
    }, []);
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

        if (event && gridRef.current && gridRef.current.api) {
          event.api.refreshCells({
            rowNodes: [event.node],
            columns: Object.keys(updatedData),
          });
        }
      },
      [setRowData]
    );

    const columnDefs = useMemo(
      () => [
        {
          field: "cntrNo",
          headerClass: "header-with-asterisk",
          headerName: t("soCont"),
          editable: true,
          filter: true,
          cellEditorParams: { maxLength: 11 },
          valueSetter: (params: any) => {
            if (params.newValue) {
              params.data.cntrNo = params.newValue.toUpperCase();
              return true;
            }
            return false;
          },
          cellStyle: (params: any) => {
            if (duplicateCusIDs.includes(params.value)) {
              return { border: "1px solid red", backgroundColor: "#ffe6e6" };
            }
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cntrNo", params);
          },
          cellRendererSelector: (params: any) => {
            if (!isValidISOContainerNo(params.value)) {
              return {
                component: CustomInvalidCntrNoISORenderer,
                params: {
                  style: { color: "red" },
                },
              };
            } else {
              return undefined;
            }
          },
        },
        {
          headerName: t("hangKhaiThac"),
          field: "oprCD",
          headerClass: "header-with-asterisk",
          editable: true,
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "oprCD", params);
          },
        },
        {
          headerName: t("kichCoNoiBo"),
          field: "localSztp",
          headerClass: "header-with-asterisk",
          editable: true,
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: (params: any) => {
            const rowIndex = params.node.rowIndex;
            return {
              values: rowOptions[rowIndex] || [],
            };
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "localSztp", params);
          },
        },
        {
          headerName: t("kichCoISO"),
          field: "isoSztp",
          headerClass: "header-with-asterisk",
          editable: true,
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: (params: any) => {
            const rowIndex = params.node.rowIndex;
            return {
              values: rowOptions[rowIndex] || [],
            };
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isoSztp", params);
          },
        },
        {
          headerName: t("loaiHang"),
          field: "cargoTypeCD",
          headerClass: "header-with-asterisk",
          editable: true,
          cellEditor: AntdSelectCellEditor,
          cellEditorParams: {
            values: cargoOptions,
          },
          valueFormatter: (params: any) => {
            const found = cargoOptions.find(
              (item) => item.value === params.value
            );
            return found ? found.label : params.value;
          },
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cargoTypeCD", params);
          },
        },
        {
          headerName: t("trongLuong"),
          field: "cmdWeight",
          headerClass: "header-with-asterisk",
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "cmdWeight", params);
          },
        },
        {
          headerName: t("noiNgoai"),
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
          cellStyle: (params: any) => {
            const itemId = params.data ? getItemId(params.data) : "";
            return itemErrorCellStyle(itemId, "isLocal", params);
          },
        },
      ],
      [
        cargoOptions,
        duplicateCusIDs,
        hangNoiNgoaiOptions,
        itemErrorCellStyle,
        rowOptions,
        t,
      ]
    );

    const validateRowData = useCallback(
      (data: ContainerAttachService): boolean => {
        let isValid = true;
        const itemId = getItemId(data);
        const errorMessages: string[] = [];

        // Chỉ validate những trường có headerClass: "header-with-asterisk"
        const requiredFields: Array<{
          field: keyof ContainerAttachService;
          label: string;
        }> = [
          { field: "cntrNo", label: t("soCont") },
          { field: "oprCD", label: t("hangKhaiThac") },
          { field: "localSztp", label: t("kichCoNoiBo") },
          { field: "isoSztp", label: t("kichCoISO") },
          { field: "cargoTypeCD", label: t("loaiHang") },
          { field: "cmdWeight", label: t("trongLuong") },
          { field: "isLocal", label: t("noiNgoai") },
        ];

        requiredFields.forEach(({ field, label }) => {
          if (
            !validateField(
              label,
              data[field],
              true,
              field as string,
              "string",
              itemId,
              mes
            )
          ) {
            isValid = false;
          }
        });

        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            getItemId(row) === itemId
              ? {
                  ...row,
                  isError: !isValid,
                  isSaved: isValid,
                  errorMessages: errorMessages.join("\n"),
                }
              : row
          )
        );

        return isValid;
      },
      [t, mes]
    );

    useEffect(() => {
      store.dispatch(clearAllItemErrors());
      if (rowData.length > 0) {
        rowData.forEach((row) => {
          validateRowData(row);
        });
      }
    }, [validateRowData]);

    useEffect(() => {
      const styleElement = document.createElement("style");
      styleElement.textContent = `
          .ag-tooltip {
            background-color: #ffeeee !important;
            color: #d32f2f !important;
            font-weight: bold !important;
            border: 1px solid #d32f2f !important;
            padding: 6px 10px !important;
          }
        `;
      document.head.appendChild(styleElement);

      return () => {
        document.head.removeChild(styleElement);
      };
    }, []);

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

        if (fieldName === "cntrNo" && newValue) {
          const duplicates = rowData
            .filter(
              (row) => row.cntrNo === newValue && getItemId(row) !== itemId
            )
            .map((row) => row.cntrNo);
          setDuplicateCusIDs(duplicates);
        }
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
                showWarning(mes("noLocalSztpForOperator"));
                return;
              }
              setValidationErrors((prev) => {
                if (!prev.includes("localSztp")) {
                  return [...prev, "localSztp"];
                }
                return prev;
              });
              showWarning(mes("noLocalSztpForOperator"));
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
            showError(mes("error.errorSztp"));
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
      },
      [fetchFilteredLocalSZPTOptions, updateRowDataAndTrackChanges, mes]
    );

    const handleModalOk = useCallback(
      (count: number) => {
        if (count > 0) {
          const newRows: ContainerAttachService[] = [];
          for (let i = 0; i < count; i++) {
            newRows.push({
              unitKey: `${Date.now()}_${i}`,
              cntrNo: "",
              oprCD: "",
              localSztp: "",
              isoSztp: "",
              cargoTypeCD: "",
              cmdWeight: 0,
              isLocal: "",
            });
          }
          setRowData((prev) => [...newRows, ...prev]);
          showSuccess(mes("success.rowsAdded", { count: count }));
        } else {
          showError(mes("error.invalidRowCount"));
        }
      },
      [mes, selectedPayer]
    );

    const deleteRow = useCallback(async () => {
      const selectedNodes = gridRef.current?.api.getSelectedNodes();

      if (selectedNodes && selectedNodes.length > 0) {
        const selectedData = selectedNodes.map((node) => node.data);
        const remainingRows = [...rowData];

        for (const data of selectedData) {
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }
        }

        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } else {
        showWarning(mes("warning.noRowsSelected"));
      }
    }, [rowData, mes]);

    useImperativeHandle(ref, () => ({
      validateRows: () => {
        if (!rowData || rowData.length === 0) {
          return false;
        }
        const invalid = rowData.filter((row) => !validateRowData(row));
        if (invalid.length > 0) {
          if (gridRef.current && gridRef.current.api) {
            const firstIndex = rowData.findIndex(
              (r) => getItemId(r) === getItemId(invalid[0])
            );
            if (firstIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(firstIndex, "middle");
            }
          }
          return false;
        }
        return true;
      },
      resetData: () => {
        setRowData([]);
        setDuplicateCusIDs([]);
        setRowSelected(0);
        setValidationErrors([]);
        setRowOptions({});
        if (gridRef.current && gridRef.current.api) {
          gridRef.current.api.clearFocusedCell();
        }
      },
    }));

    useEffect(() => {
      if (gridRef.current && gridRef.current.api) {
        gridRef.current.api.refreshHeader();
      }
    }, [validationErrors]);

    const importExcelComponent = (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          minWidth: "120px",
        }}
      >
        <ImportExcel
          columns={columnDefs}
          onImport={async () => {
            return [];
          }}
          buttonText="Nhập Excel"
          uniqueFields={["cntrNo"]}
        />
        <Button style={{ width: "100%" }}>Tải mẫu Excel</Button>
      </div>
    );

    return (
      <Card
        style={{
          // marginTop: 12,
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
          borderRadius: 8,
        }}
      >
        <AgGridComponent
          gridRef={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          onCellValueChanged={onCellValueChanged}
          showSearch={false}
          showActionButtons={true}
          onSelectionChanged={onSelectionChanged}
          exportFileName="Mẫu-lệnh-hạ-công-rỗng.xlsx"
          importComponent={importExcelComponent}
          showExportExcel={true}
          actionButtonsProps={{
            rowSelected,
            hideSave: true,
            showAddRowsModal: true,
            onModalOk: handleModalOk,
            onDelete: deleteRow,
            modalInitialCount: 1,
            saveButtonContent: (
              <>
                <GiMoneyStack size={20} /> Thanh toán
              </>
            ),
          }}
        />
      </Card>
    );
  }
);

export default ContainerList;
