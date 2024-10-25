/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";

interface QueryContainerByList {
  containerNum: string;
  shipPosition: string;
  shipName: string;
  year: number;
  voyage: string;
  operator: string;
  size: number;
  sizeISO: number;
  fullEmpty: string;
  loadingPort: string;
  dischargePort: string;
  destinationPort: string;
  cargoType: string;
  class: string;
  ctnStatus: string;
  block: number;
  bay: number;
  row: number;
  tier: number;
  enteredYardDate: number;
  exitedYardDate: number;
  bookingNum: number;
  billLandingNum: number;
  shellStatus: string;
  manufactureYear: number;
  tlhq: string; // cham hoi
}

const QueryContainerByList: React.FC = () => {
  const t = useTranslations("QueryContainerByList");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<QueryContainerByList[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<QueryContainerByList[]>(
    Array.from({ length: 20 }, (_, index) => ({
      containerNum: `Code ${index + 1}`,
      shipPosition: t("shipPosition") + ` ${String.fromCharCode(65 + index)}`,
      shipName: t("shipName") + ` ${String.fromCharCode(65 + index)}`,
      year: 2000 + index, // Giá trị số cho year
      voyage: `${index + 1}`, // Chuyển thành chuỗi nếu cần
      operator: t("operator") + ` ${String.fromCharCode(65 + index)}`,
      size: 20 + index, // Giá trị số cho size
      sizeISO: 100 + index, // Giá trị số cho sizeISO
      fullEmpty: "F",
      loadingPort: t("loadingPort") + ` ${String.fromCharCode(65 + index)}`,
      dischargePort: t("dischargePort") + ` ${String.fromCharCode(65 + index)}`,
      destinationPort: t("destinationPort") + ` ${String.fromCharCode(65 + index)}`,
      cargoType: t("cargoType") + ` ${String.fromCharCode(65 + index)}`,
      class: t("class") + ` ${String.fromCharCode(65 + index)}`,
      ctnStatus: t("ctnStatus") + ` ${String.fromCharCode(65 + index)}`,
      block: index + 1, // Giá trị số cho block
      bay: index + 1, // Giá trị số cho bay
      row: index + 1, // Giá trị số cho row
      tier: index + 1, // Giá trị số cho tier
      enteredYardDate: 20230101 + index, // Giá trị số giả định cho enteredYardDate
      exitedYardDate: 20231231 + index, // Giá trị số giả định cho exitedYardDate
      bookingNum: 1000 + index, // Giá trị số cho bookingNum
      billLandingNum: 2000 + index, // Giá trị số cho billLandingNum
      shellStatus: t("shellStatus") + ` ${String.fromCharCode(65 + index)}`,
      manufactureYear: 1990 + index, // Giá trị số cho manufactureYear
      tlhq: t("tlhq") + ` ${String.fromCharCode(65 + index)}`,
    }))
  );
  

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(() => [
    { field: "containerNum", headerName: t("containerNum"), editable: true },
    { field: "shipPosition", headerName: t("shipPosition"), editable: true },
    { field: "shipName", headerName: t("shipName"), editable: true },
    { field: "year", headerName: t("year"), editable: true },
    { field: "voyage", headerName: t("voyage"), editable: true },
    { field: "operator", headerName: t("operator"), editable: true },
    { field: "size", headerName: t("size"), editable: true },
    { field: "sizeISO", headerName: t("sizeISO"), editable: true },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
    { field: "loadingPort", headerName: t("loadingPort"), editable: true },
    { field: "dischargePort", headerName: t("dischargePort"), editable: true },
    { field: "destinationPort", headerName: t("destinationPort"), editable: true },
    { field: "cargoType", headerName: t("cargoType"), editable: true },
    { field: "class", headerName: t("class"), editable: true },
    { field: "ctnStatus", headerName: t("ctnStatus"), editable: true },
    { field: "block", headerName: t("block"), editable: true },
    { field: "bay", headerName: t("bay"), editable: true },
    { field: "row", headerName: t("row"), editable: true },
    { field: "tier", headerName: t("tier"), editable: true },
    { field: "enteredYardDate", headerName: t("enteredYardDate"), editable: true },
    { field: "exitedYardDate", headerName: t("exitedYardDate"), editable: true },
    { field: "bookingNum", headerName: t("bookingNum"), editable: true },
    { field: "billLandingNum", headerName: t("billLandingNum"), editable: true },
    { field: "shellStatus", headerName: t("shellStatus"), editable: true },
    { field: "manufactureYear", headerName: t("manufactureYear"), editable: true },
    { field: "tlhq", headerName: t("tlhq"), editable: true },
    
  ], [t]);
  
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
        (row) => row.containerNum === event.data.containerNum
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNum === event.data.containerNum ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("successData"));
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: QueryContainerByList[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          containerNum: `CommodityType${currentRowCount + i + 1}`, // Đảm bảo là duy nhất
          shipPosition: "",
          shipName: "",
          year: 0,
          voyage: "",
          operator: "",
          size: 0,
          sizeISO: 0,
          fullEmpty: "",
          loadingPort: "",
          dischargePort: "",
          destinationPort: "",
          cargoType: "",
          class: "",
          ctnStatus: "",
          block: 0,
          bay: 0,
          row: 0,
          tier: 0,
          enteredYardDate: 0,
          exitedYardDate: 0,
          bookingNum: 0,
          billLandingNum: 0,
          shellStatus: "",
          manufactureYear: 0,
          tlhq: "",
        });
      }
      setRowData((prev: any) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
    }
  }, [newRowsCount, rowData]);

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
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title="Add Rows"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("addQuestion")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              // columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default QueryContainerByList;
