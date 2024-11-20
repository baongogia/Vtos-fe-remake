/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Col, Row, Button, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cselect from "@/components/basicUI/Cselect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import dayjs from "dayjs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import InputSearch from "@/components/basicUI/InputSearch";

// Định nghĩa interface ConfirmShipInformation
export interface ConfirmShipInformation {
  vesselSchedule: string;
  voy: string;
  status: string;
}

const ConfirmShipInformation: React.FC = () => {
  const t = useTranslations("ConfirmShipInformation"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ConfirmShipInformation[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<ConfirmShipInformation[]>(
    Array.from({ length: 10 }, (_, index) => ({
      vesselSchedule: `Vessel Schedule ${index + 1}`,
      voy: `Voy ${index + 1}`,
      status: `Status ${index + 1}`,
    }))
  );
  

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const [columnDefs] = useState<ColDef[]>([
    { field: "vesselSchedule", headerName: t("vesselSchedule"), editable: true },
    { field: "voy", headerName: t("voy"), editable: true },
    { field: "status", headerName: t("status"), editable: true },
  ]);
  


  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find(
        (row) => row.vesselSchedule === event.data.vesselSchedule
      );
      if (existingRow) {
        return prev.map((row) =>
          row.vesselSchedule === event.data.vesselSchedule ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(mes("success.saveData"));
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: ConfirmShipInformation[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          vesselSchedule: `Vessel Schedule ${currentRowCount + i + 1}`,
          voy: "",
          status: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ` + mes("success.enterValidRowsCount"));
    } else {
      message.error(mes("error.enterValidRowsCount"));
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
      message.success(mes("success.rowsDeleted"));
    } else {
      message.warning(mes("warning.noRowsSelected"));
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
        <label htmlFor="newRowsCount">{t("enterRowsCount")}</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      
      <LayoutContent
        layoutType={2}
        content1={
          <>
          <div className="">
              <Row gutter={24}>
                <Col className="gutter-row" span={11}>
                  <Form.Item name="month">
                    <Cselect
                      placeholder={t("monthChoose")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                      options={[
                        { value: 1, label: t("month1") },
                        { value: 2, label: t("month2") },
                        { value: 3, label: t("month3") },
                        { value: 4, label: t("month4") },
                        { value: 5, label: t("month5") },
                        { value: 6, label: t("month6") },
                        { value: 7, label: t("month7") },
                        { value: 8, label: t("month8") },
                        { value: 9, label: t("month9") },
                        { value: 10, label: t("month10") },
                        { value: 11, label: t("month11") },
                        { value: 12, label: t("month12") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={11}>
                  <Form.Item name="year">
                    <CdatePicker
                      defaultValue={dayjs()}
                      placeholder={t("yearChoose")}
                      picker="year"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={2}>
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
                </Col>
              </Row>
            </div>
          <div>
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
              maxRowsVisible={13}
              columnFlex={1}
            />
            </div>
          </>
        }
        content2={
          <>
            <div className="">
              <Row gutter={24}>
                <Col className="gutter-row" span={11}>
                  <Form.Item name="month">
                    <Cselect
                      placeholder={t("monthChoose")}
                      style={{ width: "100%", height: "36px" }}
                      showSearch
                      options={[
                        { value: 1, label: t("month1") },
                        { value: 2, label: t("month2") },
                        { value: 3, label: t("month3") },
                        { value: 4, label: t("month4") },
                        { value: 5, label: t("month5") },
                        { value: 6, label: t("month6") },
                        { value: 7, label: t("month7") },
                        { value: 8, label: t("month8") },
                        { value: 9, label: t("month9") },
                        { value: 10, label: t("month10") },
                        { value: 11, label: t("month11") },
                        { value: 12, label: t("month12") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={11}>
                  <Form.Item name="year">
                    <CdatePicker
                      defaultValue={dayjs()}
                      placeholder={t("yearChoose")}
                      picker="year"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={2}>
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
                </Col>
              </Row>
            </div>
          </>
        }
        
      />
    </div>
  );
};

export default ConfirmShipInformation;