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
import { toast } from 'react-toastify';
import { dtoCallsignByOPR } from '@/model/edi/category/callSignByOPR';
import { ChangedValue } from '@/model/dtoUpdate';

function CallsignByOPR() {
  const t = useTranslations("CallsignByOPR");
  const mes = useTranslations("YardConfigure");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCallsignByOPR[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoCallsignByOPR[]>([]);
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCallsignByOPR[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]);
  // Trong phiên bản này ta không sử dụng duplicateRows để highlight – có thể bổ sung sau nếu cần.
  const [partnerValue, setPartnerValue] = useState("");

  // Lấy dữ liệu từ API dựa trên partner (đây là tham số gửi đến API getCallsignByOPR)
  const fetchData = async (partner: string) => {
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
      toast.error(error.response.data);
    }
  };

  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    if (partnerValue) {
      fetchData(partnerValue);
    }
  }, [partnerValue]);

  // Cột hiển thị trong AgGrid – sử dụng các trường: partner, vtos, member
  const columnDefs = [
    {
      field: "partner",
      sortable: true,
      filter: true,
      headerName: t("shipCode") + (validationErrors.includes("partner") ? " ⚠️" : ""),
      valueSetter: (params: any) => {
        if (params.newValue) {
          params.data.partner = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      field: "vtos",
      sortable: true,
      filter: true,
      headerName: t("shipName") + (validationErrors.includes("vtos") ? " ⚠️" : ""),
      valueSetter: (params: any) => {
        if (params.newValue) {
          params.data.vtos = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
    {
      field: "member",
      sortable: true,
      filter: true,
      headerName: t("callSign") + (validationErrors.includes("member") ? " ⚠️" : ""),
      valueSetter: (params: any) => {
        if (params.newValue) {
          params.data.member = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
  ];

  // Hàm kiểm tra dữ liệu của từng dòng
  const validateRowData = useCallback((data: dtoCallsignByOPR): boolean => {
    const currentStatus = rowStatus.get(data.id || data.partner) || {
      isSaved: false,
      isError: false,
    };

    if (currentStatus.isSaved) return true;
    let isValid = true;
    const newErrors: string[] = [];

    if (!data.partner || data.partner.trim() === "") {
      newErrors.push("partner");
      isValid = false;
    }
    // Giả sử trường vtos bắt buộc phải có
    if (!data.vtos || data.vtos.trim() === "") {
      newErrors.push("vtos");
      isValid = false;
    }
    if (!data.member || data.member.trim() === "") {
      newErrors.push("member");
      isValid = false;
    }

    setValidationErrors(newErrors);

    setRowStatus((prev) =>
      new Map(prev).set(data.partner || data.member || "", {
        isSaved: isValid,
        isError: !isValid,
      })
    );

    // Cập nhật lại rowData nếu cần (ở đây bạn có thể xử lý thêm flag isError, isSaved nếu muốn)
    setRowData((prev) =>
      prev.map((row) =>
        row.id === data.id
          ? { ...row }
          : row
      )
    );

    return isValid;
  }, [rowStatus]);

  // Khi giá trị cell thay đổi, cập nhật changedValues và editedRows
  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const fieldName: keyof dtoCallsignByOPR = event.colDef.field as any;

      setChangedValues((prev) => {
        if (!id) return prev;
        const index = prev.findIndex((item) => item.id === id);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            data: {
              ...updated[index].data,
              [fieldName]: newValue,
            },
          };
          return updated;
        }
        return [...prev, { id, data: { [fieldName]: newValue } }];
      });

      setEditedRows((prev) => {
        const updated = prev.filter((row) => row.id !== id);
        const updatedRow = { ...event.data, [fieldName]: newValue };
        updated.push(updatedRow);
        return updated;
      });
    },
    [rowData]
  );

  // Hàm onSave để lưu dữ liệu thay đổi
  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      toast.info(mes("info.noChanges"));
      return;
    }

    // Lọc các dòng đã chỉnh sửa, chỉ lấy các dòng duy nhất dựa trên id
    const uniqueEditedRows = editedRows.reduce((acc, row) => {
      if (!acc.some((r) => r.id === row.id)) acc.push(row);
      return acc;
    }, [] as dtoCallsignByOPR[]);

    // Kiểm tra trùng lặp: duplicate nếu partner, vtos và member giống nhau
    const duplicateRows = uniqueEditedRows.filter((row) =>
      rowDataTemp.some(
        (r) =>
          r.partner === row.partner &&
          r.vtos === row.vtos &&
          r.member === row.member
      )
    );

    if (duplicateRows.length > 0) {
      setValidationErrors(
        duplicateRows.map((row) =>
          mes("duplicateEntry", {
            partner: row.partner,
            vtos: row.vtos,
            member: row.member || "null",
          })
        )
      );
      toast.error(mes("error.duplicateEntries"));
      return;
    }

    const newRows = editedRows.filter((row) => !row.id);
    const updatedRows = editedRows.filter((row) => row.id);

    const invalidRows = editedRows.filter((row) => !validateRowData(row));
    if (invalidRows.length > 0) {
      toast.error(mes("error.invalidData"));
      return;
    }

    try {
      if (newRows.length > 0) {
        await Promise.all(newRows.map((row) => addCallsignByOPR(row)));
        toast.success(mes("success.newEntriesAdded", { count: newRows.length }));
      }

      if (updatedRows.length > 0) {
        await Promise.all(
          changedValues.map(async (row: any) => {
            const updateData = { ...row.data };
            await updateCallsignByOPR(row.id, updateData);
          })
        );
        toast.success(mes("success.entriesUpdated", { count: changedValues.length }));
      }

      setEditedRows([]);
      await fetchData(partnerValue);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      toast.error(mes("error.processingRows", { error: errorMessage }));
    }
  }, [editedRows, rowDataTemp, changedValues, validateRowData, mes, partnerValue]);

  // Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCallsignByOPR[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partner: "",
          vtos: "",
          member: "",
        });
      }
      setRowData((prev) => [...newRows, ...prev]);
      setIsModalVisible(false);
      toast.success(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      toast.error(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      toast.warning(mes("warning.noRowsSelected"));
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
      toast.success(mes("success.rowsDeleted"));
      await fetchData(partnerValue);
    } catch (error: any) {
      toast.error(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes, partnerValue]);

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
