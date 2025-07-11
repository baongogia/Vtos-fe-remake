/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from '@/components/action-button';
import AgGridComponent from '@/components/basicUI/cTableAG';
import LayoutContent from '@/components/layoutContent';
import { AgGridReact } from '@ag-grid-community/react';
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Col, Modal } from 'antd';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import CoperatorSelect from '@/components/basicUI/CapiSelect/OperatorSelect';
import {
  addCallsignByOPR,
  deteleCallsignByOPR,
  getCallsignByOPR,
  updateCallsignByOPR,
} from '@/services/edi/api';
import { dtoCallsignByOPR } from '@/model/edi/category/callSignByOPR';
import { ChangedValue } from '@/model/dtoUpdate';
import { showError, showInfo, showSuccess, showWarning } from '@/hooks/useNotification';

function CallsignByOPR() {
  const t = useTranslations("CallsignByOPR");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCallsignByOPR[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoCallsignByOPR[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCallsignByOPR[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  const [partnerValue, setPartnerValue] = useState("");

  const fetchData = useCallback(async (partner: string) => {
    try {
      const res = await getCallsignByOPR(partner);
      if (res.data && res.data.data) {
        const allData = res.data.data;
        setRowData(allData);
        setrowDataTemp(allData);
      } else {
        console.error("🚨 API response is missing data:", res);
      }
    } catch (error: any) {
      showError(error.response.data);
    }
  }, []);

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    if (partnerValue) {
      fetchData(partnerValue);
    }
  }, [fetchData, partnerValue]);

  const columnDefs = [
    {
      field: "vtos",
      sortable: true,
      filter: true,
      headerName: t("shipCode"),
      valueSetter: (params: any) => {
        if (params.newValue) {
          params.data.vtos = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      field: "partner",
      sortable: true,
      filter: true,
      headerName: t("shipName"),
      valueSetter: (params: any) => {
        if (params.newValue) {
          params.data.partner = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      field: "member",
      sortable: true,
      filter: true,
      headerName: t("callSign"),
      valueSetter: (params: any) => {
        if (params.newValue) {
          params.data.member = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
  ];

  // Khi giá trị cell thay đổi, cập nhật changedValues và editedRows
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const fieldName: keyof dtoCallsignByOPR = event.colDef.field as any;

      setChangedValues((prevChangedValues) => {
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
        const updatedRows = prev.filter((row) => row.id !== event.data.id);
        updatedRows.push(event.data);

        if (gridRef.current) {
          gridRef.current.api.refreshCells({ force: true });
        }
        return updatedRows;
      });
    },
    []
  );

  // Hàm onSave để lưu dữ liệu thay đổi
  const onSave = useCallback(async () => {
    if (editedRows.length > 0) {
      const newRows = editedRows.filter(
        (row: any) => !rowDataTemp.some((existing) =>
          existing.id === row.id
        ));
      const updatedRows = editedRows.filter((row) =>
        rowDataTemp.some((existing) => existing.id === row.id)
      );
      try {
        if (newRows.length > 0) {
          await Promise.all(
            newRows.map(async (row: any) => {
              const filteredRow = Object.fromEntries(
                Object.entries(row).filter(([value]) => value !== "")
              ) as unknown as dtoCallsignByOPR;
              await addCallsignByOPR(filteredRow);
            })
          );
          showSuccess(mes("success.newCustomersAdded", { count: newRows.length }));
        }

        if (updatedRows.length > 0) {
          await Promise.all(
            changedValues.map(async (row: any) => {
              const updateData: any = {
                ...row.data,
              };
              await updateCallsignByOPR(row.id || "", updateData);
            })
          );
          setChangedValues([]);
          showSuccess(mes("success.customersUpdated", { count: changedValues.length }));
        }

        // Làm mới dữ liệu sau khi lưu
        setRowData((prevRowData) =>
          prevRowData.map((row) => ({
            ...row,
            isNew: false, // Xóa trạng thái isNew sau khi lưu
          }))
        );

        setEditedRows([]);
        fetchData(partnerValue);
      } catch (error: any) {
        showError(mes("save.error", { error: error.message }));
      }
    } else {
      showInfo(mes("info.noChanges"));
    }
  }, [editedRows, rowDataTemp, changedValues, mes, partnerValue, fetchData]);

  // Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCallsignByOPR[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partner: partnerValue,
          vtos: "",
          member: "",
          // shipName: null,
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      showError(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes, partnerValue]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      showWarning(mes("warning.noRowsSelected"));
      return;
    }
    const selectedData = selectedNodes.map((node) => node.data);
    const remainingRows = [...rowData];

    try {
      for (const data of selectedData) {
        if (data.id) {
          await deteleCallsignByOPR(data.id);
        }
        const index = remainingRows.findIndex((r) => r.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1);
      }
      setRowData(remainingRows);
      showSuccess(mes("success.rowsDeleted"));
      await fetchData(partnerValue);
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes, partnerValue, fetchData]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Modal
            title={mes("rowadd")}
            visible={isModalVisible}
            onOk={handleModalOk}
            onCancel={handleModalCancel}
          >
            <label htmlFor="newRowsCount">{mes("rownumber")}</label>
            <input
              type="number"
              id="newRowsCountt"
              value={newRowsCount}
              onChange={(e: any) => {
                setNewRowsCount(Number(e.target.value));
              }}
              onBlur={(e) => {
                const value = Number(e.target.value);
                setNewRowsCount(value <= 0 || isNaN(value) ? 1 : value);
              }}
              style={{ marginLeft: "5px" }}
            />
          </Modal>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Col span={6}>
              <CoperatorSelect
                style={{ width: "100%", height: 36 }}
                placeholder={t("operator")}
                isOpr
                onChange={(value) => setPartnerValue(value)}
              />
            </Col>
            <ActionButtons
              onAdd={addRow}
              onDelete={deleteRow}
              onSave={onSave}
              rowSelected={rowSelected}
            />
          </div>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            onCellValueChanged={onCellValueChanged}
            onSelectionChanged={onSelectionChanged}
            gridRef={gridRef}
            maxRowsVisible={14.35}
            columnFlex={1}
          />
        </>
      }
    />
  );
}

export default CallsignByOPR;
