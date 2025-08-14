/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { Button, Card } from "antd";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import { ImportExcel } from "@/utils/client/importExport/importUtils";
import { GiMoneyStack } from "react-icons/gi";
import { ContainerData } from "@/model/billing/containerData";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";
import { clearAllItemErrors, selectAllItemErrors } from "@/lib/store/slices/validationErrorsSlice";
import { store } from "@/lib/store";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { getItemId, useHasItemFieldError, useItemErrorCellStyle } from "@/utils/client/validationHelpers";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { getLocalSZPT } from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { useSelector } from "react-redux";
import { ChangedValue } from "@/model/dtoUpdate";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { getCntrSztpMap } from "@/services/ca/api";
import { AddCreditLenhHaContRong } from "@/services/billing/apti";

interface ContainerListProps {
  selectedOwner: string;
  rowData: ContainerData[];
  setRowData: React.Dispatch<React.SetStateAction<ContainerData[]>>;
  selectedPayer?: string;
}

export interface ContainerListRef {
  validateRows: () => boolean;
}

const ContainerList = forwardRef<ContainerListRef, ContainerListProps>(function ContainerList({
  selectedOwner,
  rowData,
  setRowData,
  selectedPayer,
}: ContainerListProps, ref) {
  const t = useTranslations("EmptyContReleaseOrder");
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  const [editedRows, setEditedRows] = useState<ContainerData[]>([]);
  const isActionRef = useRef("");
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
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});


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

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCd: string) => {
      if (!oprCd) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCd)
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

  const columnDefs = [
    { headerName: t("soCont"), field: "cntrNo" },
    { headerName: t("hangKhaiThac"), field: "oprCd" },
    { headerName: t("kichCoNoiBo"), field: "localSztp",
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
    { headerName: t("kichCoISO"), field: "isoSztp" },
    {
      headerName: t("loaiHang"), field: "cargoType",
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
        return itemErrorCellStyle(itemId, "cargoType", params);
      },
    },
    { headerName: t("trongLuong"), field: "cmdWeight" },
    { headerName: t("noiNgoai"), field: "isLocal" },
  ];

  const validateRowData = useCallback(
    (data: ContainerData): boolean => {
      let isValid = true;
      const itemId = getItemId(data);
      const errorMessages: string[] = [];

      const requiredFields: Array<{
        field: keyof ContainerData;
        label: string;
      }> = [
          { field: "cntrNo", label: t("containerNo") },
          { field: "bookingNo", label: t("bookingNo") },
          { field: "localSztp", label: t("internalSize") },
          { field: "oprCd", label: t("operatingCarrier") },
          // { field: "isoSztp", label: t("isoSize") },
          { field: "status", label: t("fullEmpty") },
          { field: "pod", label: t("portOfDischarge") },
          { field: "fpod", label: t("portOfDestination") },
          { field: "cargoType", label: t("cargoType") },
          { field: "cmdWeight", label: t("cmdWeight") },
          { field: "isLocal", label: t("isLocal") },
          { field: "goods", label: t("goods") },
          // { field: "sealNo", label: "Seal H/Tàu" },
          // { field: "sealNo1", label: "Seal H/Quan" },
          // { field: "terminalCD", label: t("terminalCD") },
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
  }, [t, mes]);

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
      if (fieldName === "oprCd" && event.oldValue !== newValue) {
        try {
          const options = await fetchFilteredLocalSZPTOptions(newValue);
          const localSztp = options.length > 0 ? options[0] : null;

          if (options.length === 0) {
            updateRowDataAndTrackChanges(itemId, id, {
              oprCd: newValue,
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
            value: event.data.oprCd,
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

  const onSave = useCallback(async () => {
    if (!selectedOwner) {
      showWarning(mes("warning.selectOwner"));
      return;
    }
    if (!selectedPayer) {
      showWarning(t("selectPayerFirst"));
      return;
    }
    if (editedRows.length > 0) {
      const newRows = editedRows.filter((row) => row.unitKey !== undefined);
      try {
        let allRowsToValidate: any[] = [];

        if (newRows.length > 0) {
          allRowsToValidate = [...allRowsToValidate, ...newRows];
        }
        const invalidRows = allRowsToValidate.filter(
          (row) => !validateRowData(row)
        );

        if (invalidRows.length > 0) {
          setRowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => getItemId(invalidRow) === getItemId(row)
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );

          if (
            gridRef.current &&
            gridRef.current.api &&
            invalidRows.length > 0
          ) {
            const firstInvalidRowIndex = rowData.findIndex(
              (row) => getItemId(row) === getItemId(invalidRows[0])
            );
            if (firstInvalidRowIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(
                firstInvalidRowIndex,
                "middle"
              );
            }
          }

          return; // Dừng lại nếu có lỗi
        }

        if (newRows.length > 0) {
          const dataNew = newRows.map((row) => {
            const filteredRow = Object.fromEntries(
              Object.entries(row).filter(
                ([, value]) => value !== null && value !== ""
              )
            ) as ContainerData;

            return filteredRow;
          });

          await AddCreditLenhHaContRong(dataNew);
          showSuccess(mes("success.rowsAdded", { count: dataNew.length })
          );
        }

        // Bước 7: Sau khi lưu thành công, cập nhật trạng thái `rowData`
        setRowData((prevRowData) =>
          prevRowData.map((row) =>
            editedRows.some(
              (editedRow) => getItemId(editedRow) === getItemId(row)
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        isActionRef.current = "action";
        // Xóa các bản ghi đã chỉnh sửa và trùng lặp ID
        setEditedRows([]);
        // fetchAllOptions();
        store.dispatch(clearAllItemErrors());
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message || error.message || "Unknown error";
        showError(mes("error.processingRows", { error: errorMessage }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [editedRows, setRowData, validateRowData, rowData, mes, changedValues, selectedPayer]);

  const deleteRow = useCallback(async () => {
    // setLoading(true);
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = [...rowData];
      try {
        for (const data of selectedData) {
          if (data.id) {
            // Xóa thông qua API nếu có id
            // await delete(data.id);
          }
          const index = remainingRows.findIndex(
            (row) => getItemId(row) === getItemId(data)
          );
          if (index !== -1) {
            remainingRows.splice(index, 1);
          }

          setEditedRows((prevEditedRows) =>
            prevEditedRows.filter((row) => getItemId(row) !== getItemId(data))
          );
        }
        isActionRef.current = "action";
        setRowData(remainingRows);
        showSuccess(mes("success.rowsDeleted"));
      } catch (error: any) {
        showError(error.response?.data?.message);
      }
    } else {
      showWarning(mes("warning.noRowsSelected"));
    }
    // setLoading(false);
  }, [rowData, mes]);

  useImperativeHandle(ref, () => ({
      validateRows: () => {
        if (!rowData || rowData.length === 0) {
          return false;
        }
        const invalid = rowData.filter((row) => !validateRowData(row));
        if (invalid.length > 0) {
          if (gridRef.current && gridRef.current.api) {
            const firstIndex = rowData.findIndex((r) => getItemId(r) === getItemId(invalid[0]));
            if (firstIndex >= 0) {
              gridRef.current.api.ensureIndexVisible(firstIndex, "middle");
            }
          }
          return false;
        }
        return true;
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
        exportFileName="Mẫu-lệnh-hạ-công-rỗng.xlsx"
        importComponent={importExcelComponent}
        showExportExcel={true}
        actionButtonsProps={{
          onSave: onSave,
          onDelete: deleteRow,
          saveButtonContent: (
            <>
              <GiMoneyStack size={20} /> Thanh toán
            </>
          ),
        }}
      />
    </Card>
  );
});

export default ContainerList;
