/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Button} from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CdatePicker from "@/components/basicUI/CdatePicker";
import "./index.scss";

interface ContainerAlert {
  createDate: Date;
  containerNo: string;
  operator: string;
  fullEmpty: string;
  expirationDate: Date;
  warningMessage: string;
}

const ContainerAlert: React.FC = () => {
  const t = useTranslations("ContainerAlert");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ContainerAlert[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<ContainerAlert[]>(
    Array.from({ length: 20 }, (_, index) => ({
      createDate: new Date(),
      containerNo: `Ctn${index + 1}`,
      operator: `Operator${index + 1}`,
      fullEmpty: "Full",
      expirationDate: new Date(),
      warningMessage: `Message${index + 1}`
    }))
  );

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const [createDateCheck, setDateChecks] = useState({
    createDate: false
  });

  const handleDateChange = (key: keyof typeof createDateCheck) => {
    if (key === "createDate") {
      const allSelected = !createDateCheck.createDate;
      setDateChecks({
        createDate: allSelected
      });
    } 
  };

  const columnDefs = useMemo(
    () => [
      { field: "createDate", headerName: t("createDate"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
      { field: "expirationDate", headerName: t("expirationDate"), editable: true },
      { field: "warningMessage", headerName: t("warningMessage"), editable: true }
    ],
    [t]
  );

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
        (row) => row.containerNo === event.data.containerNo
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNo === event.data.containerNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: ContainerAlert[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          createDate: new Date(),
          containerNo: `Container${currentRowCount + i + 1}`,
          operator: "",
          fullEmpty: "",
          expirationDate: new Date(),
          warningMessage: ""
        });
      }
      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
    } else {
      message.warning("Please enter a valid number of rows.");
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
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("rownumber")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={3}
        content1={
          <div className="filter-container">
              <div style={{width: "10%", alignContent: "center"}}>
                  <CcheckBox
                    checked={createDateCheck.createDate}
                    onChange={() => handleDateChange("createDate")}
                  >
                    {t("createDate")}
                  </CcheckBox>
              </div>
              <div style={{width: "40%", display: "flex", marginRight: "12px"}}>
                  <CdatePicker placeholder={t("fromDate")} style={{width: "100%", height: "36px", marginRight: "12px"}}/>
                  <CdatePicker placeholder={t("toDate")} style={{width: "100%", height: "36px"}}/>
              </div>
              <div style={{width: "20%", marginRight: "12px"}}>
                <CInputLabel label={t("containerNo")}/>
              </div>
              <div style={{width: "20%", marginRight: "12px"}}>
                <Cselect placeholder={t("operator")} style={{width: "100%", height: "36px", marginRight: "12px"}}/>
              </div>
              <div style={{width: "10%"}}>
              <Button
                  className="btn-query"
                  type="default"
                  style={{
                    width: "100%",
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </div>

                
          </div>
        }
        content2={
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
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};


export default ContainerAlert;
