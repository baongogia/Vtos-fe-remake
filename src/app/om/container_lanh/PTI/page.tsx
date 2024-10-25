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
import CdatePicker from "@/components/basicUI/CdatePicker";
import "./index.scss";
import CRadio from "@/components/basicUI/Cradio";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
interface PTI {
  updateTime: Date;
  containerNo: string;
  shipKey: string;
  line: string;
  booking: string;
  country: string;
  city: string;
  cmdWeight: number;
  referenceNum: string;
  companyName: string;
  address: string;
  workerName: string;
  weightDate: Date;
  weightMethod: string;
  remarks: string;
}

const PTI: React.FC = () => {
  const t = useTranslations("PTI");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<PTI[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<PTI[]>(
    Array.from({ length: 20 }, (_, index) => ({
      updateTime: new Date(),
      containerNo: `Container ${index + 1}`,
      shipKey: `ShipKey ${index + 1}`,
      line: `Line ${index + 1}`,
      booking: `Booking ${index + 1}`,
      country: `Country ${String.fromCharCode(65 + index)}`,
      city: `City ${String.fromCharCode(65 + index)}`,
      cmdWeight: 1000 + index * 50,
      referenceNum: `REF-${1000 + index}`,
      companyName: `Company ${String.fromCharCode(65 + index)}`,
      address: `Address ${index + 1}, Street ${String.fromCharCode(65 + index)}`,
      workerName: `Worker ${String.fromCharCode(65 + index)}`,
      weightDate: new Date(),
      weightMethod: `Method ${index % 2 === 0 ? 'A' : 'B'}`,
      remarks: `Remark ${index + 1}`
    }))
  );
  

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(() => [
    { field: "updateTime", headerName: t("updateTime"), editable: true },
    { field: "containerNo", headerName: t("containerNo"), editable: true },
    { field: "shipKey", headerName: t("shipKey"), editable: true },
    { field: "line", headerName: t("line"), editable: true },
    { field: "booking", headerName: t("booking"), editable: true },
    { field: "country", headerName: t("country"), editable: true },
    { field: "city", headerName: t("city"), editable: true },
    { field: "cmdWeight", headerName: t("cmdWeight"), editable: true },
    { field: "referenceNum", headerName: t("referenceNum"), editable: true },
    { field: "companyName", headerName: t("companyName"), editable: true },
    { field: "address", headerName: t("address"), editable: true },
    { field: "workerName", headerName: t("workerName"), editable: true },
    { field: "weightDate", headerName: t("weightDate"), editable: true },
    { field: "weightMethod", headerName: t("weightMethod"), editable: true },
    { field: "remarks", headerName: t("remarks"), editable: true },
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
    if (event.colDef.field === "updateTime") {
      setEditedRows((prev) => {
        const existingRow = prev.find(
          (row) => row.containerNo === event.data.containerNo
        );
  
        // Kiểm tra và chuyển đổi giá trị `updateTime` thành đối tượng `Date`
        const updatedData = {
          ...event.data,
          updateTime: event.data.updateTime ? new Date(event.data.updateTime) : null,
        };
  
        if (existingRow) {
          // Nếu hàng đã tồn tại trong danh sách chỉnh sửa, cập nhật giá trị mới
          return prev.map((row) =>
            row.containerNo === event.data.containerNo ? updatedData : row
          );
        }
        // Nếu hàng chưa có trong danh sách chỉnh sửa, thêm vào với chỉ số của hàng
        return [...prev, updatedData];
      });
    }
  }, []);
  
  
  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("successSave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: PTI[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          updateTime: new Date(), // Đặt giá trị mặc định là thời gian hiện tại
          containerNo: `Container${currentRowCount + i + 1}`, // Đảm bảo là duy nhất
          shipKey: "",
          line: "",
          booking: "",
          country: "",
          city: "",
          cmdWeight: 0,
          referenceNum: `REF${currentRowCount + i + 1}`, // Đảm bảo là duy nhất
          companyName: "",
          address: "",
          workerName: "",
          weightDate: new Date(), // Đặt giá trị mặc định là thời gian hiện tại
          weightMethod: "",
          remarks: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ` + t("successAdd"));
    } else {
      message.error(t("errorAdd"));
    }
  }, [newRowsCount, rowData, t]);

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
      message.success(t("successDele"));
    } else {
      message.warning(t("errorDele"));
    }
  }, [rowData, t]);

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
        layoutType={3}
        content1={
          <>
            <div className="filter-container">
              <div style={{display: "flex", width: "40%"}}>
                <div style={{display: "flex", justifyContent: "space-between", flexDirection: "column", marginRight: "12px", width: "100%"}}>
                  <CInputLabel label={t("ctnOperator")}/>
                  <CInputLabel label="Block"/>
                </div>
                <div style={{display: "flex", justifyContent: "space-between", flexDirection: "column", marginRight: "12px", width: "100%"}}>
                  <CInputLabel label={t("size")}/>
                  <CInputLabel label={t("area")} />
                </div>
              </div>
                <div style={{display: "flex", margin: "0px 0px 12px 0px", flexDirection: "column", width: "30%"}}>
                  <Cselect placeholder={t("condition")} style={{width: "100%", height: "48px", borderRadius: "10px"}}/>
                  <CInputLabel label={t("ctnNum")}/>
                </div>
              <div style={{display: "flex", width: "30%"}}>
                <CRadio className="radio">Not Completed</CRadio>
                <CRadio className="radio">Completed</CRadio>
                <CRadio className="radio">All Orders</CRadio>
              </div>
              
            </div>
          </>
        }
        content2={
          <>
            <div className="search-container">
                <div className="time-form">
                    <span>{t("timeTitle")}</span>
                    <div className="time-form">
                        <CdatePicker placeholder="Từ ngày" className="from-date"/>
                        <CdatePicker placeholder="Đến ngày" className="to-date"/>
                    </div>
                </div>
                <div>
                  <CRadio>{t("timeTitle")}</CRadio>
                  <CRadio>{t("weightDate")}</CRadio>
                </div>
                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                  isAddHidden={true}
                  isDeleteHidden={true}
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

export default PTI;
