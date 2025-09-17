/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import {
  showError,
  showInfo,
  showSuccess,
  showWarning,
} from "@/hooks/useNotification";

import { dtoPartnersList } from "@/model/edi/ediSetting/partnersList";
import {
  addPartnersList,
  detelePartnersList,
  getPartnersList,
  getPartnersListById,
  updatePartnersList,
} from "@/services/edi/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getCustomer } from "@/services/ca/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";

interface PartnersTableProps {
  onRowSelect: (
    partnerCode: string,
    partnerType: string,
    partnerId: string
  ) => void;
}

function PartnersTable({ onRowSelect }: PartnersTableProps) {
  const t = useTranslations("PartnersList");
  const mes = useTranslations("HandleNotion");
  const partnerGridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<any[]>([]);
  const [rowDataTempPartner, setRowDataTempPartner] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [editedPartnerRows, setEditedPartnerRows] = useState<dtoPartnersList[]>(
    []
  );
  const [rowPartnerSelected, setRowPartnerSelected] = useState<number>(0);
  const [oprOptions, setOprOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const fetchData = useCallback(async () => {
    try {
      const res = await getPartnersList();
      const searchFilter: any = [];
      searchFilter.push({
        key: "isOpr",
        type: FilterOperationType.Eq,
        value: true,
      });
      const resOPR = await getCustomer(searchFilter);
      setOprOptions(
        resOPR.data.data.map((opr: any) => ({
          label: opr.cusCD,
          value: opr.cusCD,
        }))
      );

      const allData = res.data.data;
      setRowDataTempPartner(allData);
      setRowData(allData);
    } catch (error: any) {
      showError(error.response.data);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRowSelect = async () => {
    const selectedRows = partnerGridRef.current?.api.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) {
      return;
    }
    const rowData = selectedRows[0];
    const partnerCode = rowData.operatorCode || rowData.partnerCode;
    const partnerType = rowData.operatorType || rowData.partnerType;
    const partnerId = rowData.id;

    if (partnerId) {
      try {
        await getPartnersListById(partnerId);
        onRowSelect(partnerCode, partnerType, partnerId);
      } catch (error: any) {
        showError(
          error.response?.data?.message || "Error fetching partner details"
        );
      }
    } else {
      onRowSelect(partnerCode, partnerType, "");
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("customerCode"),
        field: "operatorCode",
        sortable: true,
        filter: true,
        flex: 1.2,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: oprOptions,
        },
        valueFormatter: (params) => {
          const found = oprOptions.find((item) => item.value === params.value);
          return found ? found.label : params.value;
        },
        valueSetter: (params: any) => {
          if (params.newValue) {
            params.data.operatorCode = String(params.newValue).toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("description"),
        field: "description",
        sortable: true,
        filter: true,
        flex: 0.9,
        valueSetter: (params: any) => {
          if (params.newValue !== undefined) {
            params.data.description = params.newValue;
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("email"),
        field: "email",
        sortable: true,
        filter: true,
        flex: 0.9,
        valueSetter: (params: any) => {
          if (params.newValue !== undefined) {
            params.data.email = params.newValue;
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("ccMail"),
        field: "ccEmail",
        sortable: true,
        filter: true,
        flex: 1,
        valueSetter: (params: any) => {
          if (params.newValue !== undefined) {
            params.data.ccEmail = params.newValue;
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("senderId"),
        field: "senderId",
        sortable: true,
        filter: true,
        flex: 1,
        valueSetter: (params: any) => {
          if (params.newValue) {
            params.data.senderId = String(params.newValue).toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("areaCode"),
        field: "locationId",
        sortable: true,
        filter: true,
        flex: 1,
        valueSetter: (params: any) => {
          if (params.newValue) {
            params.data.locationId = String(params.newValue).toUpperCase();
            return true;
          }
          return false;
        },
      },
      {
        headerName: t("relationship"),
        field: "relatedString",
        sortable: true,
        filter: true,
        flex: 1,
      },
      {
        headerName: t("relatedDateFormat"),
        field: "relatedDateFormat",
        sortable: true,
        filter: true,
        flex: 1,
      },
    ],
    [t, oprOptions]
  );

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    // Cập nhật danh sách các dòng đã chỉnh sửa
    setEditedPartnerRows((prev) => {
      const updatedRows = prev.filter((row) => row.id !== event.data.id);
      updatedRows.push(event.data);

      if (partnerGridRef.current) {
        partnerGridRef.current.api.refreshCells({ force: true });
      }
      return updatedRows;
    });
  }, []);

  const onSavePartnersList = useCallback(async () => {
    if (editedPartnerRows.length > 0) {
      const newRows = editedPartnerRows.filter(
        (row) => !rowDataTempPartner.some((existing) => existing.id === row.id)
      );
      const updatedRows = editedPartnerRows.filter((row) =>
        rowDataTempPartner.some((existing) => existing.id === row.id)
      );

      try {
        // Xử lý thêm các hàng mới
        if (newRows.length > 0) {
          const payload = newRows.map((row: any) => {
            const current = row as any;
            return {
              unitKey: current.unitKey || `${Date.now()}_${Math.random()}`,
              operatorCode: (current.operatorCode || "").toString(),
              operatorType: (current.operatorType || "*").toString(),
              locationId: current.locationId ?? null,
              senderId: current.senderId ?? null,
              isSender: current.isSender ?? null,
              description: current.description ?? "",
              email: current.email ?? "",
              ccEmail: current.ccEmail ?? "",
              relatedString: current.relatedString ?? "",
              relatedDateFormat: current.relatedDateFormat ?? "",
              prepartionDate: current.prepartionDate ?? null,
              ftpServer: current.ftpServer ?? "",
              ftpUsername: current.ftpUsername ?? "",
              ftpPassword: current.ftpPassword ?? "",
              isSftp: current.isSftp ?? false,
              isPrivateKey: current.isPrivateKey ?? false,
              privateKeyDic: current.privateKeyDic ?? "",
              passPhrase: current.passPhrase ?? "",
              filePath: current.filePath ?? "",
              isAutoStart: current.isAutoStart ?? false,
              terminalCode: current.terminalCode || "VNCMY",
              ediOperatorSchedule: (current.ediOperatorSchedule || []).map(
                (s: any) => ({
                  ...s,
                  messageType: s.messageType ?? s.messageId ?? null,
                  ediOperatorScheduleId:
                    s.id !== undefined && s.id !== null
                      ? Number(s.id)
                      : undefined,
                })
              ),
            } as unknown as dtoPartnersList;
          });
          await addPartnersList(payload);
          showSuccess(mes("success.rowsAdded", { count: newRows.length }));
        }

        // Xử lý cập nhật các hàng đã có
        if (updatedRows.length > 0) {
          // Build full payloads array including id for bulk update
          const payloadUpdates: dtoPartnersList[] = updatedRows
            .filter((r) => !!r.id)
            .map((r: any) => {
              const current: any = rowData.find((x) => x.id === r.id) || r;
              return {
                unitKey: current.unitKey || `${Date.now()}_${current.id}`,
                ediOperatorId:
                  typeof current.id === "number"
                    ? current.id
                    : Number.parseInt(current.id as any, 10),
                locationId: current.locationId ?? null,
                senderId: current.senderId ?? null,
                isSender: current.isSender ?? null,
                description: current.description ?? "",
                email: current.email ?? "",
                ccEmail: current.ccEmail ?? "",
                relatedString: current.relatedString ?? "",
                operatorCode: current.operatorCode ?? "*",
                relatedDateFormat: current.relatedDateFormat ?? "",
                prepartionDate: current.prepartionDate ?? null,
                ftpServer: current.ftpServer ?? "",
                ftpUsername: current.ftpUsername ?? "",
                ftpPassword: current.ftpPassword ?? "",
                isSftp: current.isSftp ?? false,
                isPrivateKey: current.isPrivateKey ?? false,
                privateKeyDic: current.privateKeyDic ?? "",
                passPhrase: current.passPhrase ?? "",
                filePath: current.filePath ?? "",
                isAutoStart: current.isAutoStart ?? false,
                ediOperatorSchedule: (current.ediOperatorSchedule || []).map(
                  (s: any) => ({
                    ...s,
                    messageType: s.messageType ?? s.messageId ?? null,
                    ediOperatorScheduleId:
                      s.id !== undefined && s.id !== null
                        ? Number(s.id)
                        : undefined,
                  })
                ),
              } as unknown as dtoPartnersList;
            });

          if (payloadUpdates.length > 0) {
            await updatePartnersList(payloadUpdates);
          }

          showSuccess(
            mes("success.customersUpdated", { count: updatedRows.length })
          );
        }

        // Làm mới dữ liệu sau khi lưu
        setRowData((prevRowData) =>
          prevRowData.map((row) => ({
            ...row,
            isNew: false, // Xóa trạng thái isNew sau khi lưu
          }))
        );
        setEditedPartnerRows([]);
        fetchData(); // Làm mới dữ liệu từ API
      } catch (error: any) {
        showError(mes("error.invalidData", { error: error.message }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [editedPartnerRows, mes, fetchData, rowDataTempPartner, rowData]);

  // Xử lý khi nhấn OK trên Modal
  const handleModalPartnersOk = useCallback(
    (newRowsCount: number) => {
      if (newRowsCount > 0) {
        const newRows: dtoPartnersList[] = [];

        for (let i = 0; i < newRowsCount; i++) {
          newRows.push({
            unitKey: `${Date.now()}_${i}`,
            operatorCode: "",
            operatorType: "*",
            locationId: "",
            senderId: "",
            isSender: null,
            description: "",
            email: "",
            ccEmail: "",
            relatedString: "",
            relatedDateFormat: "",
            prepartionDate: null,
          });
        }

        setRowData((prev) => [...newRows, ...prev]); // Thêm các dòng mới vào danh sách
        showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
      } else {
        showError(mes("error.invalidRowCount"));
      }
    },
    [mes]
  );

  // Xóa các dòng được chọn
  const deletePartnerRow = useCallback(async () => {
    const selectedNodes = partnerGridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      showWarning(mes("warning.noRowsSelected"));
      return;
    }

    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData];

    try {
      for (const data of selectedData) {
        if (data.id) {
          await detelePartnersList(data.id); // Xóa dòng qua API nếu có ID
        }
        const index = remainingRows.findIndex((row) => row.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1); // Xóa dòng khỏi danh sách
      }
      setRowData(remainingRows);
      showSuccess(mes("success.rowsDeleted"));
      fetchData(); // Làm mới dữ liệu từ API
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes, fetchData]);

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn ở bảng trên
    const selectedPartnerNodes = partnerGridRef.current?.api.getSelectedNodes();
    setRowPartnerSelected(
      selectedPartnerNodes ? selectedPartnerNodes.length : 0
    );
  }, []);

  const onFilterTextBoxChanged = useCallback(() => {
    partnerGridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    if (partnerGridRef.current) {
      partnerGridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div
      style={{
        width: "100%",
        borderRadius: 10,
        border: "1px solid #e0e0e0",
        padding: 12,
      }}
      className="partners-table-container"
    >
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        gridRef={partnerGridRef}
        maxRowsVisible={8}
        columnFlex={1}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={() => {
          handleRowSelect();
          onSelectionChanged();
        }}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onDelete: deletePartnerRow,
          onSave: onSavePartnersList,
          rowSelected: rowPartnerSelected,
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalPartnersOk,
        }}
      />
    </div>
  );
}

export default PartnersTable;
