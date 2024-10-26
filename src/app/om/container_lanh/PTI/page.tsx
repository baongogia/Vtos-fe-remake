/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, Button } from "antd"; // Import Modal và InputNumber từ Ant Design
// import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import "./index.scss";
import CRadio from "@/components/basicUI/Cradio";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface ctnList {
  ctnNum: string;
  operator: string;
  size: string;
  sizeISO: string;
  fullEmpty: string;
  ctnStatus: string;
  enteredYardDate: Date;
  yardPosition: string;
  solution: string;
  cableStatus: string;
  machineStatus: string;
  damageConditionNotes: string;
  select: Date;
  serviceType: string;
  serviceOrder: string;
  ssOrderNo: string;
  classCtn: string;
}

interface coldCtnList {
  ctnNum: string;
  operator: string;
  size: string;
  sizeISO: string;
  status: string;
  serviceOrder: string;
  type: string;
  orderCreateDate: Date;
  plugInDate: string;
  pullOutDate: string;
  machinePowerStatus: string;
  cablePowerStatus: string;
  notes: string;
  measuredTemperature: Date;
  shipKey: string;
  classColdCtn: string;
}

const PTI: React.FC = () => {
  const t = useTranslations("PTI");
  const [isClient, setIsClient] = useState(false);
  // const [editedRows, setEditedRows] = useState<PTI[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData1] = useState<ctnList[]>(
    Array.from({ length: 20 }, (_, index) => ({
      ctnNum: `Container ${index + 1}`,
      operator: `Operator ${String.fromCharCode(65 + index)}`,
      size: `${20 + index} ft`,
      sizeISO: `ISO-${1000 + index}`,
      fullEmpty: index % 2 === 0 ? 'Full' : 'Empty',
      ctnStatus: index % 2 === 0 ? 'Active' : 'Inactive',
      enteredYardDate: new Date(),
      yardPosition: `Position ${index + 1}`,
      solution: `Solution ${index + 1}`,
      cableStatus: index % 2 === 0 ? 'Connected' : 'Disconnected',
      machineStatus: index % 2 === 0 ? 'Operational' : 'Non-Operational',
      damageConditionNotes: `No damage noted for Container ${index + 1}`,
      select: new Date(),
      serviceType: `Service Type ${index + 1}`,
      serviceOrder: `Service Order ${index + 1}`,
      ssOrderNo: `SS-${1000 + index}`,
      classCtn: `Class ${index % 2 === 0 ? 'A' : 'B'}`,
    }))
  );

  const [rowData2] = useState<coldCtnList[]>(
    Array.from({ length: 20 }, (_, index) => ({
      ctnNum: `Container ${index + 1}`,
      operator: `Operator ${String.fromCharCode(65 + index)}`,
      size: `${20 + index} ft`,
      sizeISO: `ISO-${1000 + index}`,
      status: index % 2 === 0 ? 'Active' : 'Inactive',
      serviceOrder: `Service Order ${index + 1}`,
      type: `Type ${index % 2 === 0 ? 'X' : 'Y'}`,
      orderCreateDate: new Date(),
      plugInDate: new Date().toISOString(),
      pullOutDate: new Date().toISOString(),
      machinePowerStatus: index % 2 === 0 ? 'On' : 'Off',
      cablePowerStatus: index % 2 === 0 ? 'Active' : 'Inactive',
      notes: `Notes for Container ${index + 1}`,
      measuredTemperature: new Date(),
      shipKey: `ShipKey ${index + 1}`,
      classColdCtn: `Cold Class ${index % 2 === 0 ? 'A' : 'B'}`,
    }))
  );

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs1: ColDef[] = useMemo(() => [
    { field: "ctnNum", headerName: t("ctnNum"), editable: true },
    { field: "operator", headerName: t("operator"), editable: true },
    { field: "size", headerName: t("size"), editable: true },
    { field: "sizeISO", headerName: t("sizeISO"), editable: true },
    { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
    { field: "ctnStatus", headerName: t("ctnStatus"), editable: true },
    { field: "enteredYardDate", headerName: t("enteredYardDate"), editable: true },
    { field: "yardPosition", headerName: t("yardPosition"), editable: true },
    { field: "solution", headerName: t("solution"), editable: true },
    { field: "cableStatus", headerName: t("cableStatus"), editable: true },
    { field: "machineStatus", headerName: t("machineStatus"), editable: true },
    { field: "damageConditionNotes", headerName: t("damageConditionNotes"), editable: true },
    { field: "select", headerName: t("select"), editable: true },
    { field: "serviceType", headerName: t("serviceType"), editable: true },
    { field: "serviceOrder", headerName: t("serviceOrder"), editable: true },
    { field: "ssOrderNo", headerName: t("ssOrderNo"), editable: true },
    { field: "classCtn", headerName: t("classCtn"), editable: true },
], [t]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  const columnDefs2: ColDef[] = useMemo(() => [
    { field: "ctnNum", headerName: t("ctnNum"), editable: true },
    { field: "operator", headerName: t("operator"), editable: true },
    { field: "size", headerName: t("size"), editable: true },
    { field: "sizeISO", headerName: t("sizeISO"), editable: true },
    { field: "status", headerName: t("status"), editable: true },
    { field: "serviceOrder", headerName: t("serviceOrder"), editable: true },
    { field: "type", headerName: t("type"), editable: true },
    { field: "orderCreateDate", headerName: t("orderCreateDate"), editable: true },
    { field: "plugInDate", headerName: t("plugInDate"), editable: true },
    { field: "pullOutDate", headerName: t("pullOutDate"), editable: true },
    { field: "machinePowerStatus", headerName: t("machinePowerStatus"), editable: true },
    { field: "cablePowerStatus", headerName: t("cablePowerStatus"), editable: true },
    { field: "notes", headerName: t("notes"), editable: true },
    { field: "measuredTemperature", headerName: t("measuredTemperature"), editable: true },
    { field: "shipKey", headerName: t("shipKey"), editable: true },
    { field: "classColdCtn", headerName: t("classColdCtn"), editable: true },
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
  // const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
  //   if (event.colDef.field === "updateTime") {
  //     setEditedRows((prev) => {
  //       const existingRow = prev.find(
  //         (row) => row.containerNo === event.data.containerNo
  //       );

  //       // Kiểm tra và chuyển đổi giá trị `updateTime` thành đối tượng `Date`
  //       const updatedData = {
  //         ...event.data,
  //         updateTime: event.data.updateTime ? new Date(event.data.updateTime) : null,
  //       };

  //       if (existingRow) {
  //         // Nếu hàng đã tồn tại trong danh sách chỉnh sửa, cập nhật giá trị mới
  //         return prev.map((row) =>
  //           row.containerNo === event.data.containerNo ? updatedData : row
  //         );
  //       }
  //       // Nếu hàng chưa có trong danh sách chỉnh sửa, thêm vào với chỉ số của hàng
  //       return [...prev, updatedData];
  //     });
  //   }
  // }, []);


  // Lưu các dòng đã chỉnh sửa
  // const onSave = useCallback(() => {
  //   gridRef.current?.api.stopEditing();
  //   console.log("All Edited Rows: ", editedRows);
  //   message.success(t("successSave"));
  // }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  // const addRow = useCallback(() => {
  //   setIsModalVisible(true); // Hiển thị modal
  // }, []);


  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);

  // Xóa các dòng được chọn
  // const deleteRow = useCallback(() => {
  //   const selectedNodes = gridRef.current?.api.getSelectedNodes();

  //   if (selectedNodes && selectedNodes.length > 0) {
  //     const selectedData = selectedNodes.map((node) => node.data);
  //     const remainingRows = rowData.filter(
  //       (row) => !selectedData.includes(row)
  //     );
  //     setRowData(remainingRows);
  //     message.success(t("successDele"));
  //   } else {
  //     message.warning(t("errorDele"));
  //   }
  // }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title="Add Rows"
        visible={isModalVisible}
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
              <div className="row1">
                <div className="part1-filter">
                  <div style={{marginRight: "12px", width: "100%"}}>
                    <CInputLabel label={t("ctnOperator")} className="front-field"/>
                  </div>
                  <div style={{marginRight: "12px", width: "100%"}}>
                    <CInputLabel label={t("size")} className="front-field"/>
                  </div>
                </div>
                <div className="part2-filter">
                  <Cselect placeholder={t("condition")} className="select-field"/>
                </div>
                <div className="part3-filter">
                  <CRadio>Not Completed</CRadio>
                  <CRadio>Completed</CRadio>
                  <CRadio>All Orders</CRadio>
                </div>
              </div>

              <div className="row2">
                <div className="part1-filter">
                  <div style={{marginRight: "12px", width: "100%"}}>
                    <CInputLabel label="Block" className="front-field"/>
                  </div>
                  <div style={{marginRight: "12px", width: "100%"}}>
                    <CInputLabel label={t("area")} className="front-field"/>
                  </div>
                </div>
                <div className="part2-filter" style={{marginRight: "12px"}}>
                  <CInputLabel label={t("ctnNum")} className="front-field"/>
                </div>
                <div className="part3-filter">
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "18px",
                      marginRight: "12px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      opacity: "0.3 : 1",
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> Truy vấn
                  </Button>
                </div>
              </div>
            </div>
          </>
        }
        content2={
          <>
            <div className="first-table">
              <h3 className="table-tile">{t("ctnList")}</h3>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <InputSearch placeholder={t("search")} />
                {/* <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                /> */}
              </div>
              <AgGridComponent
                rowData={rowData1}
                columnDefs={columnDefs1}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={5}
              // columnFlex={1}
              />
            </div>
            <div>
              <h3 className="table-tile">{t("coldCtnList")}</h3>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <InputSearch placeholder={t("search")}/>
                {/* <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                /> */}
              </div>
              <AgGridComponent
                rowData={rowData2}
                columnDefs={columnDefs2}
                // onCellValueChanged={onCellValueChanged}
                gridRef={gridRef}
                maxRowsVisible={5}
              // columnFlex={1}
              />
            </div>
          </>
        }
      />
    </div>
  );
};

export default PTI;
