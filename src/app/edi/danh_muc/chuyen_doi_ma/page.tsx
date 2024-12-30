/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Col, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "@/app/globals.css";

export interface CodeConversion {
  ChangeID: number;
  carrier: string;
  vtos: string;
  ownerCode: string;
}

function CodeConversion() {
  const t = useTranslations("CodeConversion");
  const mes = useTranslations("YardConfigure");
  const gridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<CodeConversion[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const [rowData, setRowData] = useState([
    { carrier: "HAP", vtos: "VTOS 1", ownerCode: "MCH001" },
    { carrier: "HAP", vtos: "VTOS 2", ownerCode: "MCH002" },
    { carrier: "HAP", vtos: "VTOS 3", ownerCode: "MCH003" },
    { carrier: "HAP", vtos: "VTOS 4", ownerCode: "MCH004" },
    { carrier: "HAP", vtos: "VTOS 5", ownerCode: "MCH005" },
    { carrier: "HAP", vtos: "VTOS 6", ownerCode: "MCH006" },
    { carrier: "HAP", vtos: "VTOS 7", ownerCode: "MCH007" },
    { carrier: "HAP", vtos: "VTOS 8", ownerCode: "MCH008" },
    { carrier: "HAP", vtos: "VTOS 9", ownerCode: "MCH009" },
    { carrier: "HAP", vtos: "VTOS 10", ownerCode: "MCH010" },
  ]);
  const columnDefs = [
    {
      headerName: t("operation"),
      field: "carrier",
      sortable: true,
      filter: true,
    },
    {
      headerName: "VTOS",
      field: "vtos",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("ownerCode"),
      field: "ownerCode",
      sortable: true,
      filter: true,
    },
  ];

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.ChangeID === event.data.ChangeID
      );
      if (existingRow) {
        return prev.map((row) =>
          row.ChangeID === event.data.ChangeID ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(mes("datasave"));
  }, [editedRows, mes]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: CodeConversion[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          carrier: "",
          vtos: "",
          ownerCode: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ${mes("addrow")}`);
    } else {
      message.error(mes("plsvalid"));
    }
  }, [newRowsCount, rowData, mes]);

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  const deleteRow = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();

    if (selectedNodes && selectedNodes.length > 0) {
      const selectedData = selectedNodes.map((node) => node.data);
      const remainingRows = rowData.filter(
        (row) => !selectedData.includes(row)
      );
      setRowData(remainingRows);
      message.success(mes("selectrowdel"));
    } else {
      message.warning(mes("norowdel"));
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
                // Cho phép người dùng nhập bất kỳ giá trị nào
                setNewRowsCount(e.target.value);
              }}
              onBlur={(e) => {
                // Khi rời khỏi ô input, kiểm tra giá trị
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
              <Cselect
                style={{ width: "100%", height: 36 }}
                placeholder={t("codeType")}
                options={[
                  { value: "Mã cảng", label: "Mã cảng" },
                  { value: "Kích cỡ", label: "Kích cỡ" },
                  { value: "Hãng khai thác", label: "Hãng khai thác" },
                ]}
              />
            </Col>
            <ActionButtons
              onAdd={addRow}
              onDelete={deleteRow}
              onSave={onSave}
              rowSelected={1}
            />
          </div>

          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            onCellValueChanged={onCellValueChanged}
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
