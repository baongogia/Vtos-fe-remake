/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";
import { selectAllErrors } from "@/lib/store/slices/validationErrorsSlice";
import { ChangedValue } from "@/model/dtoUpdate";
import { dtoPartnerSchedulesList } from "@/model/edi/ediSetting/partnersList";
import {
  addPartnerSchedulesList,
  detelePartnerSchedulesList,
  getPartnerSchedulesList,
  updatePartnerSchedulesList,
} from "@/services/edi/api";
import { TimePickerCellEditor } from "@/utils/client/EditorTimeTable";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";

interface PartnerSchedulesTableProps {
  partnerCode: string;
  partnerType: string;
}

function PartnerSchedulesTable({
  partnerCode,
  partnerType,
}: PartnerSchedulesTableProps) {
  const t = useTranslations("PartnersList");
  const mes = useTranslations("HandleNotion");
  const partnerScheduleGridRef = useRef<AgGridReact>(null);
  const [rowData2, setRowData2] = useState<any[]>([]);
  const [rowDataTempSchedule, setRowDataTempSchedule] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [editedScheduleRows, setEditedScheduleRows] = useState<
    dtoPartnerSchedulesList[]
  >([]);
  const [rowPartnerScheduleSelected, setRowPartnerScheduleSelected] =
    useState<number>(0);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const validationErrorsFromRedux = useSelector(selectAllErrors);
  const [duplicateMessageId, setDuplicateMessageId] = useState<string[]>([]);

  const fetchScheduleData = useCallback(async () => {
    if (partnerCode) {
      try {
        const responseShipSchedule = await getPartnerSchedulesList(
          partnerCode,
          partnerType
        );
        const detailData = Array.isArray(responseShipSchedule.data.data)
          ? responseShipSchedule.data.data
          : [];
        setRowDataTempSchedule(detailData);
        setRowData2(detailData);
      } catch (error: any) {
        console.error("Error fetching ship schedule:", error);
        showError(mes("error.serverInfor"));
      }
    }
  }, [partnerCode, mes, partnerType]);

  useEffect(() => {
    fetchScheduleData();
  }, [fetchScheduleData]);

  const columnDefs2 = useMemo(
    () => [
      {
        headerName:
          t("messageId") +
          (validationErrors.includes("messageId") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        field: "messageId",
        sortable: true,
        filter: true,
        flex: 1,
        headerTooltip:
          validationErrorsFromRedux.find(
            (err: any) => err.field === "messageId"
          )?.message || "",
        cellStyle: (params: any) => {
          return duplicateMessageId.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        valueSetter: (params: any) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.messageId = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("startTime"),
        field: "timeFrom",
        sortable: true,
        filter: true,
        flex: 1,
        type: "time",
        cellEditor: TimePickerCellEditor,
      },
      {
        headerName: t("endTime"),
        field: "timeTo",
        sortable: true,
        filter: true,
        flex: 1,
        type: "time",
        cellEditor: TimePickerCellEditor,
      },
      {
        headerName: t("sentTime"),
        field: "sendAt",
        sortable: true,
        filter: true,
        flex: 1,
        type: "time",
        cellEditor: TimePickerCellEditor,
      },
      {
        headerName: t("subject"),
        field: "strSubject",
        sortable: true,
        filter: true,
        flex: 1,
        valueSetter: (params: any) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.strSubject = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("content"),
        field: "strBody",
        sortable: true,
        filter: true,
        flex: 1,
        valueSetter: (params: any) => {
          if (params.newValue) {
            // Chuyển đổi giá trị thành chữ in hoa
            params.data.strBody = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("dateFormat"),
        field: "dateFormat",
        sortable: true,
        filter: true,
        flex: 1,
      },
    ],
    [t, validationErrors, validationErrorsFromRedux, duplicateMessageId]
  );

  const [changedScheduleValues, setChangedScheduleValues] = useState<
    ChangedValue[]
  >([]);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const id = event.data.id; // Lấy id của dòng
      const fieldName: any = event.colDef.field; // Tên trường
      const newValue = event.newValue; // Giá trị mới

      setChangedScheduleValues((prevChangedValues) => {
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

      setEditedScheduleRows((prev) => {
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);

        const allMessageIds = rowData2.map((row) => row.messageId);
        const duplicates = allMessageIds.filter(
          (id, index) => allMessageIds.indexOf(id) !== index
        );

        setDuplicateMessageId(
          Array.from(
            new Set(duplicates.filter((id): id is string => id !== undefined))
          )
        );

        if (partnerScheduleGridRef.current) {
          partnerScheduleGridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    [rowData2]
  );

  const validateRowData2 = useCallback(
    (data: dtoPartnerSchedulesList): boolean => {
      const currentStatus = rowStatus.get(data.id || data.messageId || "") || {
        isSaved: false,
        isError: false,
      };

      if (currentStatus.isSaved) return true;
      let isValid = true;
      const newErrors: string[] = [];

      if (!validateField(t("messageId"), data.messageId, true, "messageId")) {
        newErrors.push("messageId");
        isValid = false;
      }
      setValidationErrors(newErrors);

      setRowStatus((prev) =>
        new Map(prev).set(data.messageId || "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Cập nhật lại rowData nếu cần (ở đây bạn có thể xử lý thêm flag isError, isSaved nếu muốn)
      setRowData2((prev) =>
        prev.map((row) =>
          row.messageId === data.messageId
            ? { ...row, isError: !isValid, isSaved: isValid }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus]
  );

  const onSavePartnerSchedulesList = useCallback(async () => {
    if (editedScheduleRows.length > 0) {
      // Lọc các dòng đã chỉnh sửa, chỉ lấy các dòng duy nhất dựa trên messageId
      const uniqueEditedRows = editedScheduleRows.reduce((acc, row) => {
        if (!acc.some((r: any) => r.messageId === row.messageId)) acc.push(row);
        return acc;
      }, [] as dtoPartnerSchedulesList[]);

      // Kiểm tra trùng lặp: duplicate nếu messageId giống nhau
      const duplicateRows = uniqueEditedRows.filter((row: any) =>
        rowDataTempSchedule.some(
          (existingRow) =>
            existingRow.messageId === row.messageId &&
            !row.id &&
            existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row: any) =>
            mes("duplicateEntry", {
              messageId: row.messageId || "null",
            })
          )
        );
        showError(t("duplicateEntries"));
        return;
      }
      const updatedRowIds = new Set<string>();

      const newRows = uniqueEditedRows.filter(
        (row: any) =>
          !rowDataTempSchedule.some(
            (existing) => existing.messageId === row.messageId
          )
      );

      const updatedRows = editedScheduleRows.filter((row) => {
        const isUpdated = rowDataTempSchedule.some(
          (existing) => existing.messageId === row.messageId
        );
        if (isUpdated && !updatedRowIds.has(row.messageId || "")) {
          updatedRowIds.add(row.messageId || "");
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedScheduleRows.filter(
          (row) => !validateRowData2(row)
        );

        if (invalidRows.length > 0) {
          showError(mes("error.invalidData"));
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setRowData2((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow) => invalidRow.messageId === row.messageId
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }

        if (newRows.length > 0) {
          const payload = newRows.map((row: any) => {
            const item: dtoPartnerSchedulesList = {
              unitKey: row.unitKey || undefined,
              operatorCode: partnerCode,
              operatorType: partnerType,
              messageId: row.messageId ?? null,
              timeFrom: row.timeFrom ?? null,
              timeTo: row.timeTo ?? null,
              sendAt: row.sendAt ?? null,
              strSubject: row.strSubject ?? null,
              strBody: row.strBody ?? null,
              dateFormat: row.dateFormat ?? null,
            } as any;
            return item;
          });
          await addPartnerSchedulesList(payload);
          showSuccess(mes("success.rowsAdded", { count: payload.length }));
        }

        // Cập nhật các hàng đã chỉnh sửa
        if (updatedRows.length > 0) {
          const payload = updatedRows.map((row: any) => {
            const current =
              rowData2.find((x) => x.messageId === row.messageId) || row;
            const item: dtoPartnerSchedulesList = {
              unitKey: current.unitKey || undefined,
              operatorCode: partnerCode,
              operatorType: partnerType,
              messageId: current.messageId ?? null,
              timeFrom: current.timeFrom ?? null,
              timeTo: current.timeTo ?? null,
              sendAt: current.sendAt ?? null,
              strSubject: current.strSubject ?? null,
              strBody: current.strBody ?? null,
              dateFormat: current.dateFormat ?? null,
            } as any;
            return item;
          });
          await updatePartnerSchedulesList(payload);
          setChangedScheduleValues([]);
          showSuccess(
            mes("success.customersUpdated", { count: payload.length })
          );
        }

        setRowData2((prevRowData) =>
          prevRowData.map((row) =>
            editedScheduleRows.some(
              (editedRow) => editedRow.messageId === row.messageId
            )
              ? { ...row, isError: false, isSaved: true }
              : row
          )
        );
        setEditedScheduleRows([]);
        setDuplicateMessageId([]);
        fetchScheduleData();
      } catch (error: any) {
        showError(mes("error.saveChanges", { error: error.message }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [
    t,
    editedScheduleRows,
    rowDataTempSchedule,
    mes,
    validateRowData2,
    changedScheduleValues,
    fetchScheduleData,
  ]);

  const handleModalPartnerSchedulesOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: dtoPartnerSchedulesList[] = [];

        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            partnerCode: partnerCode,
            partnerType: partnerType,
            messageId: null,
            timeFrom: null,
            timeTo: null,
            sendAt: null,
            strSubject: null,
            strBody: null,
            dateFormat: null,
          });
        }
        setRowData2((prev) => [...newRows, ...prev]);
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes, partnerCode, partnerType]
  );

  const deletePartnerScheduleRow = useCallback(async () => {
    const selectedNodes =
      partnerScheduleGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      showWarning(mes("warning.noRowsSelected"));
      return;
    }

    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData2];

    try {
      for (const data of selectedData) {
        if (data.id) {
          await detelePartnerSchedulesList(data.id); // Xóa dòng qua API nếu có ID
        }
        const index = remainingRows.findIndex((row) => row.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1); // Xóa dòng khỏi danh sách
      }
      setRowData2(remainingRows);
      showSuccess(mes("success.rowsDeleted"));
      fetchScheduleData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData2, mes, fetchScheduleData]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn ở bảng dưới
    const selectedPartnerScheduleNodes =
      partnerScheduleGridRef.current?.api.getSelectedNodes();
    setRowPartnerScheduleSelected(
      selectedPartnerScheduleNodes ? selectedPartnerScheduleNodes.length : 0
    );
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    partnerScheduleGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (partnerScheduleGridRef.current) {
      partnerScheduleGridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t, validationErrors]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <AgGridComponent
      rowData={rowData2}
      columnDefs={columnDefs2}
      gridRef={partnerScheduleGridRef}
      onCellValueChanged={onCellValueChanged}
      onSelectionChanged={onSelectionChanged}
      maxRowsVisible={6}
      columnFlex={1}
      showSearch={true}
      inputSearchProps={{
        id: "filter-text-box",
        placeholder: t("search"),
        onInput: onFilterTextBoxChanged,
      }}
      showActionButtons={true}
      actionButtonsProps={{
        onDelete: deletePartnerScheduleRow,
        onSave: onSavePartnerSchedulesList,
        rowSelected: rowPartnerScheduleSelected,
        showAddRowsModal: true,
        modalInitialCount: 1,
        onModalOk: handleModalPartnerSchedulesOk,
      }}
    />
  );
}

export default PartnerSchedulesTable;
