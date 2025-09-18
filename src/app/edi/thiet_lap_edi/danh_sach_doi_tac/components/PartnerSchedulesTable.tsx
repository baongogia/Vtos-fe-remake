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
import { dtoPartnerSchedulesList } from "@/model/edi/ediSetting/partnersList";
import { getPartnersListById, updatePartnersList } from "@/services/edi/api";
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
  selectedPartnerId: string;
}

function PartnerSchedulesTable({
  partnerCode,
  partnerType,
  selectedPartnerId,
}: PartnerSchedulesTableProps) {
  const t = useTranslations("PartnersList");
  const e = useTranslations("EDIFileFormat");
  const mes = useTranslations("HandleNotion");
  const partnerScheduleGridRef = useRef<AgGridReact>(null);
  const [rowData, setrowData] = useState<any[]>([]);
  const [rowDataTempSchedule, setRowDataTempSchedule] = useState<any[]>([]);
  const [parentRecord, setParentRecord] = useState<any | null>(null);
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
    if (!selectedPartnerId) {
      setRowDataTempSchedule([]);
      setrowData([]);
      return;
    }

    try {
      const responseShipSchedule = await getPartnersListById(selectedPartnerId);
      const full = responseShipSchedule.data || {};
      const detailData = full.ediOperatorSchedule || [];
      setParentRecord(full);
      setRowDataTempSchedule(detailData);
      setrowData(detailData);
    } catch (error: any) {
      console.error("Error fetching ship schedule:", error);
      showError(mes("error.serverInfor"));
    }
  }, [mes, selectedPartnerId]);

  useEffect(() => {
    fetchScheduleData();
  }, [fetchScheduleData]);

  // Helpers to keep payload building clean and consistent
  const mapScheduleItem = useCallback(
    (row: any, isDeleted = false) => {
      return {
        unitKey: row.unitKey || `${Date.now()}_${(row as any).messageType}`,
        operatorCode: partnerCode,
        operatorType: partnerType,
        messageType: (row as any).messageType ?? null,
        ediOperatorScheduleId:
          row.id !== undefined && row.id !== null ? Number(row.id) : undefined,
        beginString: row.beginString ?? null,
        fileFormat: row.fileFormat ?? null,
        timeFrom: row.timeFrom ?? null,
        timeTo: row.timeTo ?? null,
        sendAt: row.sendAt ?? null,
        strSubject: row.strSubject ?? null,
        strBody: row.strBody ?? null,
        dateFormat: row.dateFormat ?? null,
        isDeleted,
      } as dtoPartnerSchedulesList;
    },
    [partnerCode, partnerType]
  );

  const buildParentPayload = useCallback(
    (scheduleList: dtoPartnerSchedulesList[]) => {
      const base = parentRecord || {};
      return [
        {
          unitKey: base.unitKey || `${Date.now()}_${selectedPartnerId}`,
          ediOperatorId: Number(selectedPartnerId),
          operatorCode: partnerCode,
          locationId: base.locationId ?? null,
          senderId: base.senderId ?? null,
          isSender: base.isSender ?? null,
          description: base.description ?? "",
          email: base.email ?? "",
          ccEmail: base.ccEmail ?? "",
          relatedString: base.relatedString ?? "",
          relatedDateFormat: base.relatedDateFormat ?? "",
          prepartionDate: base.prepartionDate ?? null,
          ftpServer: base.ftpServer ?? "",
          ftpUsername: base.ftpUsername ?? "",
          ftpPassword: base.ftpPassword ?? "",
          isSftp: base.isSftp ?? false,
          isPrivateKey: base.isPrivateKey ?? false,
          privateKeyDic: base.privateKeyDic ?? "",
          passPhrase: base.passPhrase ?? "",
          filePath: base.filePath ?? "",
          isAutoStart: base.isAutoStart ?? false,
          ediOperatorSchedule: scheduleList,
        },
      ];
    },
    [parentRecord, partnerCode, selectedPartnerId]
  );

  const columnDefs = useMemo(
    () => [
      {
        headerName:
          t("messageId") +
          (validationErrors.includes("messageType") ? " ⚠️" : ""),
        headerClass: "header-with-asterisk",
        field: "messageType",
        sortable: true,
        filter: true,
        flex: 1,
        headerTooltip:
          validationErrorsFromRedux.find(
            (err: any) => err.field === "messageType"
          )?.message || "",
        cellStyle: (params: any) => {
          return duplicateMessageId.includes(params.value)
            ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
            : null;
        },
        valueSetter: (params: any) => {
          if (params.newValue) {
            params.data.messageType = params.newValue.toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: e("beginString"),
        field: "beginString",
      },
      {
        headerName: e("fromDateFormat"),
        field: "timeFrom",
        sortable: true,
        filter: true,
        flex: 1,
        type: "time",
        cellEditor: TimePickerCellEditor,
      },
      {
        headerName: e("toDateFormat"),
        field: "timeTo",
        sortable: true,
        filter: true,
        flex: 1,
        type: "time",
        cellEditor: TimePickerCellEditor,
      },
      {
        headerName: e("fileFormat"),
        field: "fileFormat",
      },
      {
        headerName: t("subject"),
        field: "strSubject",
        sortable: true,
        filter: true,
        flex: 1,
      },
      {
        headerName: t("content"),
        field: "strBody",
        sortable: true,
        filter: true,
        flex: 1,
      },
      {
        headerName: t("dateFormat"),
        field: "dateFormat",
        sortable: true,
        filter: true,
        flex: 1,
      },
    ],
    [t, e, validationErrors, validationErrorsFromRedux, duplicateMessageId]
  );

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      setEditedScheduleRows((prev) => {
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);

        const allMessageIds = rowData.map((row) => row.messageType);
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
    [rowData]
  );

  const validaterowData = useCallback(
    (data: dtoPartnerSchedulesList): boolean => {
      const currentStatus = rowStatus.get(
        data.id || data.messageType || ""
      ) || {
        isSaved: false,
        isError: false,
      };

      if (currentStatus.isSaved) return true;
      let isValid = true;
      const newErrors: string[] = [];

      if (
        !validateField(
          t("messageId"),
          (data as any).messageType,
          true,
          "messageType"
        )
      ) {
        newErrors.push("messageType");
        isValid = false;
      }
      setValidationErrors(newErrors);

      setRowStatus((prev) =>
        new Map(prev).set((data as any).messageType || "", {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      // Cập nhật lại rowData nếu cần (ở đây bạn có thể xử lý thêm flag isError, isSaved nếu muốn)
      setrowData((prev) =>
        prev.map((row: any) =>
          (row as any).messageType === (data as any).messageType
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
      // Lọc các dòng đã chỉnh sửa, chỉ lấy các dòng duy nhất dựa trên messageType
      const uniqueEditedRows = editedScheduleRows.reduce((acc, row) => {
        if (
          !acc.some(
            (r: any) => (r as any).messageType === (row as any).messageType
          )
        )
          acc.push(row);
        return acc;
      }, [] as dtoPartnerSchedulesList[]);

      // Kiểm tra trùng lặp: duplicate nếu messageType giống nhau
      const duplicateRows = uniqueEditedRows.filter((row: any) =>
        rowDataTempSchedule.some(
          (existingRow) =>
            (existingRow as any).messageType === (row as any).messageType &&
            !row.id &&
            existingRow !== row
        )
      );

      if (duplicateRows.length > 0) {
        setValidationErrors(
          duplicateRows.map((row: any) =>
            mes("duplicateEntry", {
              messageId: (row as any).messageType || "null",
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
            (existing) =>
              (existing as any).messageType === (row as any).messageType
          )
      );

      const updatedRows = editedScheduleRows.filter((row: any) => {
        const isUpdated = rowDataTempSchedule.some(
          (existing) =>
            (existing as any).messageType === (row as any).messageType
        );
        const key = (row as any).messageType || "";
        if (isUpdated && !updatedRowIds.has(key)) {
          updatedRowIds.add(key);
          return true;
        }
        return false;
      });

      try {
        // Thực hiện kiểm tra dữ liệu của từng dòng trước khi lưu
        const invalidRows = editedScheduleRows.filter(
          (row) => !validaterowData(row)
        );

        if (invalidRows.length > 0) {
          showError(mes("error.invalidData"));
          // Đánh dấu lỗi cho các dòng không hợp lệ
          setrowData((prevRowData) =>
            prevRowData.map((row) =>
              invalidRows.some(
                (invalidRow: any) =>
                  (invalidRow as any).messageType === (row as any).messageType
              )
                ? { ...row, isError: true, isSaved: false }
                : row
            )
          );
          return; // Dừng lại nếu có lỗi
        }

        // Sử dụng updatePartnersList cho cả thêm mới và cập nhật
        if (newRows.length > 0 || updatedRows.length > 0) {
          const allChangedRows = [...newRows, ...updatedRows];
          const schedulePayload = allChangedRows
            .map(
              (row: any) =>
                rowData.find(
                  (x: any) =>
                    (x as any).messageType === (row as any).messageType
                ) || row
            )
            .map((row: any) => mapScheduleItem(row));

          const updatePayload = buildParentPayload(schedulePayload);

          await updatePartnersList(updatePayload as any);

          if (newRows.length > 0) {
            showSuccess(mes("success.rowsAdded", { count: newRows.length }));
          }
          if (updatedRows.length > 0) {
            showSuccess(
              mes("success.customersUpdated", { count: updatedRows.length })
            );
          }
        }

        setrowData((prevRowData) =>
          prevRowData.map((row: any) =>
            editedScheduleRows.some(
              (editedRow: any) =>
                (editedRow as any).messageType === (row as any).messageType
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
    validaterowData,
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
            messageType: null,
            timeFrom: null,
            timeTo: null,
            sendAt: null,
            strSubject: null,
            strBody: null,
            dateFormat: null,
          });
        }
        setrowData((prev) => [...newRows, ...prev]);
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

    try {
      // Build full list; mark selected ones as deleted
      const schedulePayload = rowData.map((row: any) => {
        const isDeleted = selectedData.some(
          (selected: any) =>
            (selected as any).messageType === (row as any).messageType
        );
        return {
          unitKey: row.unitKey || `${Date.now()}_${(row as any).messageType}`,
          operatorCode: partnerCode,
          operatorType: partnerType,
          messageType: (row as any).messageType ?? null,
          ediOperatorScheduleId:
            row.id !== undefined && row.id !== null
              ? Number(row.id)
              : undefined,
          timeFrom: row.timeFrom ?? null,
          timeTo: row.timeTo ?? null,
          sendAt: row.sendAt ?? null,
          strSubject: row.strSubject ?? null,
          strBody: row.strBody ?? null,
          dateFormat: row.dateFormat ?? null,
          isDeleted,
        } as dtoPartnerSchedulesList;
      });

      const updatePayload = [
        {
          unitKey: `${Date.now()}_${selectedPartnerId}`,
          operatorCode: partnerCode,
          operatorType: partnerType,
          ediOperatorId: Number(selectedPartnerId),
          ediOperatorSchedule: schedulePayload,
        },
      ];

      await updatePartnersList(updatePayload as any);
      // Update UI state: remove deleted rows locally
      const remainingRows = rowData.filter(
        (row: any) =>
          !selectedData.some(
            (selected: any) =>
              (selected as any).messageType === (row as any).messageType
          )
      );
      setrowData(remainingRows);
      showSuccess(mes("success.rowsDeleted"));
      fetchScheduleData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [
    rowData,
    mes,
    fetchScheduleData,
    partnerCode,
    partnerType,
    selectedPartnerId,
  ]);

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
      (document.getElementById("filter-text-box-p") as HTMLInputElement).value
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
      rowData={rowData}
      columnDefs={columnDefs}
      gridRef={partnerScheduleGridRef}
      onCellValueChanged={onCellValueChanged}
      onSelectionChanged={onSelectionChanged}
      maxRowsVisible={6}
      columnFlex={1}
      showSearch={true}
      inputSearchProps={{
        id: "filter-text-box-p",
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
