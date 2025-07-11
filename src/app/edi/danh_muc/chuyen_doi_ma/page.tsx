/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Col, Form, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "@/app/globals.css";
import { addCodeConversion, deteleCodeConversion, getCodeConversion, updateCodeConversion } from "@/services/edi/api";
import { dtoCodeConversion } from "@/model/edi/category/codeConversion";
import { ChangedValue } from "@/model/dtoUpdate";
import { showError, showInfo, showSuccess, showWarning } from "@/hooks/useNotification";

function CodeConversion() {
  const t = useTranslations("CodeConversion");
  const mes = useTranslations("YardConfigure");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoCodeConversion[]>([]); 
  const [newRowsCount, setNewRowsCount] = useState<number>(1); 
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoCodeConversion[]>([]);
  const [codeTypeValue, setCodeTypeValue] = useState("");
  const [rowSelected, setRowSelected] = useState<number>(0);
  const [rowStatus, setRowStatus] = useState<
    Map<string, { isSaved: boolean; isError: boolean }>
  >(new Map());
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [rowDataTemp, setrowDataTemp] = useState<dtoCodeConversion[]>([]);
  const [changedValues, setChangedValues] = useState<ChangedValue[]>([]); 
  const [duplicatePartners, setDuplicatePartners] = useState<string[]>([]);
  const [duplicateVtoss, setDuplicateVtoss] = useState<string[]>([]);
  const [duplicateMembers, setDuplicateMembers] = useState<string[]>([]);

  const fetchData = async (
    codeType: string,
  ) => {
    try {
      const res = await getCodeConversion(
        codeType,
      );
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
  };

  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  useEffect(() => {
    if (codeTypeValue) {
      fetchData(codeTypeValue);
    }
  }, [codeTypeValue]);

  const columnDefs = [
    {
      field: "partner",
      sortable: true,
      filter: true,
      headerName:
        t("operation") + (validationErrors.includes("partner") ? " ⚠️" : ""),
      cellStyle: (params: any) => {
        return duplicatePartners.includes(params.value)
          ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
          : null;
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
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
      headerName:
        "VTOS" + (validationErrors.includes("vtos") ? " ⚠️" : ""),
      cellStyle: (params: any) => {
        return duplicateVtoss.includes(params.value)
          ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
          : null;
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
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
      headerName:
        t("ownerCode") + (validationErrors.includes("member") ? " ⚠️" : ""),
      cellStyle: (params: any) => {
        return duplicateMembers.includes(params.value)
          ? { border: "1px solid red", backgroundColor: "#ffe6e6" } // Highlight cell with red border and light red background
          : null;
      },
      valueSetter: (params: any) => {
        if (params.newValue) {
          // Chuyển đổi giá trị thành chữ in hoa
          params.data.member = params.newValue.toUpperCase();
          return true;
        }
        return false;
      },
    },
  ];

  const validateRowData = useCallback(
    (data: dtoCodeConversion): boolean => {
      const currentStatus = rowStatus.get(data.id || data.vtos) || {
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
        new Map(prev).set(data.id || data.vtos, {
          isSaved: isValid,
          isError: !isValid,
        })
      );

      setRowData((prev) =>
        prev.map((row) =>
          row.id === data.id
            ? { ...row }
            : row
        )
      );

      return isValid;
    },
    [t, rowStatus]
  );

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { newValue } = event;
      const id = event.data.id;
      const fieldName: keyof dtoCodeConversion = event.colDef.field as any;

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

        const allPartners = rowData.map((row) => row.partner);
        const allVtoses = rowData.map((row) => row.vtos);
        const allMembers = rowData.map((row) => row.member);

        const duplicatePartners = allPartners.filter(
          (partner, index) => allPartners.indexOf(partner) !== index
        );
        const duplicateVtoses = allVtoses.filter(
          (vtos, index) => allVtoses.indexOf(vtos) !== index
        );
        const duplicateMembers = allMembers.filter(
          (member, index) => allMembers.indexOf(member) !== index
        );
        setDuplicatePartners(Array.from(new Set(duplicatePartners)));
        setDuplicateVtoss(Array.from(new Set(duplicateVtoses)));
        setDuplicateMembers(
          Array.from(new Set(duplicateMembers || [])).filter((m): m is string => typeof m === 'string')
        );

        if (gridRef.current) gridRef.current.api.refreshCells({ force: true });
        return updated;
      });
    },
    [rowData]
  );


  const onSave = useCallback(async () => {
    if (editedRows.length === 0) {
      showInfo(mes("info.noChanges"));
      return;
    }

    const uniqueEditedRows = editedRows.reduce((acc, row) => {
      if (!acc.some((r) => r.id === row.id)) acc.push(row);
      return acc;
    }, [] as dtoCodeConversion[]);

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
      showError(mes("error.duplicateEntries"));
      return;
    }

    const newRows = editedRows.filter((row) => !row.id);
    const updatedRows = editedRows.filter((row) =>
      rowDataTemp.some((r) => r.id === row.id)
    );

    const invalidRows = editedRows.filter((row) => !validateRowData(row));
    if (invalidRows.length > 0) {
      showError(mes("error.invalidData"));
      setRowData((prev) =>
        prev.map((row) =>
          invalidRows.some((r) => r.id === row.id)
            ? { ...row, isError: true, isSaved: false }
            : row
        )
      );
      return;
    }

    try {
      if (newRows.length > 0) {
        await Promise.all(newRows.map((row) => addCodeConversion(row)));
        showSuccess(mes("success.newEntriesAdded", { count: newRows.length }));
      }

      if (updatedRows.length > 0) {
        await Promise.all(
          changedValues.map(async (row: any) => {
            const updateData: any = {
              ...row.data, // Phải đảm bảo row.data khớp với kiểu UpdateRefeerOnOff
            };
            await updateCodeConversion(row.id, updateData);
          })
        );
        showSuccess(mes("success.entriesUpdated", { count: changedValues.length }));
      }

      setRowData((prev) =>
        prev.map((row) =>
          editedRows.some((r) => r.id === row.id)
            ? { ...row, isError: false, isSaved: true }
            : row
        )
      );

      setEditedRows([]);
      // setDuplicateRows([]);
      fetchData(codeTypeValue); // Gọi lại hàm fetchDataCus để làm mới dữ liệu
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Unknown error";
      showError(mes("error.processingRows", { error: errorMessage }));
    }
  }, [editedRows, rowDataTemp, changedValues, validateRowData, mes, codeTypeValue]);


  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);



  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: dtoCodeConversion[] = [];

      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          partner: "",
          codeType: "CALL_SIGN",
          vtos: "",
          member: null,
          status: null,
        });
      }

      setRowData((prev) => [...newRows, ...prev]); // Thêm lên đầu danh sách
      setIsModalVisible(false);
      showSuccess(mes("success.rowsAdded", { count: newRowsCount }));
    } else {
      showError(mes("error.invalidRowCount"));
    }
  }, [newRowsCount, mes]);


  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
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
          await deteleCodeConversion(data.id);
        }
        const index = remainingRows.findIndex((r) => r.id === data.id);
        if (index !== -1) remainingRows.splice(index, 1);
      }
      setRowData(remainingRows);
      showSuccess(mes("success.rowsDeleted"));
      await fetchData(codeTypeValue);
    } catch (error: any) {
      showError(
        mes("error.deletingRows", { error: error.response?.data?.message })
      );
    }
  }, [rowData, mes]);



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
              <Form.Item
                name="codeType"
              >
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  placeholder={t("codeType")}
                  options={[
                    { value: "Mã cảng", label: "Mã cảng" },
                    { value: "Kích cỡ", label: "Kích cỡ" },
                    { value: "Hãng khai thác", label: "Hãng khai thác" },
                  ]}
                  onChange={(value) => setCodeTypeValue(value)}
                />
              </Form.Item>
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

export default CodeConversion;
