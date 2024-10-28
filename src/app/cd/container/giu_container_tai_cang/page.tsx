/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Button, Row, Col } from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Cselect from "@/components/basicUI/Cselect";
import CcheckBox from "@/components/basicUI/CcheckBox";
import InputShip from "@/components/chooseShip";
import CInputLabel from "@/components/basicUI/CInputLabel";
// import "./index.scss";

interface ContainerHoldAtPort {
  shipKey: string;
  year: number;
  voyage: string;
  containerNo: string;
  operator: string;
  class: string;
  sizeISO: string;
  hold: boolean;
  holdDate: Date;
  holdReason: string;
}


const ContainerHoldAtPort: React.FC = () => {
  const t = useTranslations("ContainerHoldAtPort");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ContainerHoldAtPort[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<ContainerHoldAtPort[]>(
    Array.from({ length: 20 }, (_, index) => ({
      shipKey: `ShipKey${index + 1}`,
      year: 2024,
      voyage: `Voyage${index + 1}`,
      containerNo: `Ctn${index + 1}`,
      operator: `Operator${index + 1}`,
      class: `Class${index + 1}`,
      sizeISO: "22G1",
      hold: false,
      holdDate: new Date(),
      holdReason: `Reason${index + 1}`,
    }))
  );

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const [jobCheck, setJobChecks] = useState({
    all: false,
    hold: false,
    release: false
  });

  const handleJobChange = (key: keyof typeof jobCheck) => {
    if (key === "all") {
      const allSelected = !jobCheck.all;
      setJobChecks({
        all: allSelected,
        hold: allSelected,
        release: allSelected
      });
    } else {
      const newJobCheck = { ...jobCheck, [key]: !jobCheck[key] };
      newJobCheck.all =
        newJobCheck.hold && newJobCheck.release;
      setJobChecks(newJobCheck);
    }
  };

  const columnDefs = useMemo(
    () => [
      { field: "shipKey", headerName: t("shipKey"), editable: true },
      { field: "year", headerName: t("year"), editable: true },
      { field: "voyage", headerName: t("voyage"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "sizeISO", headerName: t("sizeISO"), editable: true },
      { field: "hold", headerName: t("hold"), editable: true },
      { field: "holdDate", headerName: t("holdDate"), editable: true },
      { field: "holdReason", headerName: t("holdReason"), editable: true },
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
      const newRows: ContainerHoldAtPort[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipKey: `ShipKey${currentRowCount + i + 1}`,
          year: new Date().getFullYear(),
          voyage: `Voyage${currentRowCount + i + 1}`,
          containerNo: `Ctn${currentRowCount + i + 1}`,
          operator: "",
          class: "",
          sizeISO: "",
          hold: false,
          holdDate: new Date(),
          holdReason: "",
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
          <div className="">
            <Row gutter={12}>
              <Col className="gutter-row" span={5}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={4}>
                <CInputLabel
                  // style={{ width: "100%", height: "36px" }}
                  label={`${t("ctnNum")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("ctnClass")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("operator")}`}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <div style={{ display: "flex", gap: "12px", width: "100%" }}>
                  <CcheckBox
                    checked={jobCheck.all}
                    onChange={() => handleJobChange("all")}
                  >
                    {t("jobChange.all")}
                  </CcheckBox>
                  <CcheckBox
                    checked={jobCheck.hold}
                    onChange={() => handleJobChange("hold")}
                  >
                    {t("jobChange.hold")}
                  </CcheckBox>
                  <CcheckBox
                    checked={jobCheck.release}
                    onChange={() => handleJobChange("release")}
                  >
                    {t("jobChange.release")}
                  </CcheckBox>
                </div>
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
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};


export default ContainerHoldAtPort;