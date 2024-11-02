/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Button, Form } from "antd"; // Import Modal và InputNumber từ Ant Design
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
import "./index.scss";

interface ContainerListChange {
  shipKey: string;
  year: number;
  voyage: string;
  containerNo: string;
  operator: string;
  class: string;
  fullEmpty: string;
  size: string;
  sizeISO: string;
  ctnStatus: string;
  block: string;
  bay: number;
  row: number;
  tier: number;
  region: string;
  loadingPort: string;
  dischargePort: string;
  destinationPort: string;
  enteredYardDate: Date;
  exitedYardDate: Date;
  shellWeight: number;
  cargoWeight: string;
  vgm: boolean;
  cargoType: string;
  temperature: string;
  oogTop: string;
  oogLeft: string;
  oogRight: string;
  oogBack: string;
  oogFront: string;
  hazardCode: string;
  cargoOwner: string;
  bookingNo: string;
  blNumber: string;
  cargo: string;
  seal: string;
  seal1: string;
  seal2: string;
  orderNum: string;
  domesticOrForeign: string;
  solution: string;
  deliverySolution: string;
  exportSolution: string;
  exportMethod: string;
  tlhq: string;
  shipBay: number;
  shipRow: number;
  shipTier: number;
  note: string;
}


const ContainerListChange: React.FC = () => {
  const t = useTranslations("ContainerListChange");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ContainerListChange[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<ContainerListChange[]>(
    Array.from({ length: 20 }, (_, index) => ({
      shipKey: `ShipKey${index + 1}`,
      year: 2024,
      voyage: `Voyage${index + 1}`,
      containerNo: `Ctn${index + 1}`,
      operator: `Operator${index + 1}`,
      class: `Class${index + 1}`,
      fullEmpty: "Full",
      size: "20",
      sizeISO: "22G1",
      ctnStatus: "Active",
      block: `Block${index + 1}`,
      bay: 1,
      row: 1,
      tier: 1,
      region: `Region${index + 1}`,
      loadingPort: "PortA",
      dischargePort: "PortB",
      destinationPort: "PortC",
      enteredYardDate: new Date(),
      exitedYardDate: new Date(),
      shellWeight: 2200,
      cargoWeight: "2000kg",
      vgm: true,
      cargoType: "General",
      temperature: "Ambient",
      oogTop: "0",
      oogLeft: "0",
      oogRight: "0",
      oogBack: "0",
      oogFront: "0",
      hazardCode: "None",
      cargoOwner: `Owner${index + 1}`,
      bookingNo: `Booking${index + 1}`,
      blNumber: `BL${index + 1}`,
      cargo: `Cargo${index + 1}`,
      seal: `Seal${index + 1}`,
      seal1: `Seal1${index + 1}`,
      seal2: `Seal2${index + 1}`,
      orderNum: `Order${index + 1}`,
      domesticOrForeign: "Domestic",
      solution: "Solution1",
      deliverySolution: "Delivery Solution A",
      exportSolution: "Export Solution B",
      exportMethod: "Method1",
      tlhq: "HQ1",
      shipBay: 1,
      shipRow: 1,
      shipTier: 1,
      note: `Note${index + 1}`,
    }))
  );

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const [sizeChecks, setSizeChecks] = useState({
    all: false,
    size20: false,
    size40: false,
    size45: false,
  });

  const [characteristicsChecks, setCharacteristicsChecks] = useState({
    all: false,
    dry: false,
    reffer: false,
    other: false,
  });

  const handleSizeChange = (key: keyof typeof sizeChecks) => {
    if (key === "all") {
      const allSelected = !sizeChecks.all;
      setSizeChecks({
        all: allSelected,
        size20: allSelected,
        size40: allSelected,
        size45: allSelected,
      });
    } else {
      const newSizeChecks = { ...sizeChecks, [key]: !sizeChecks[key] };
      newSizeChecks.all =
        newSizeChecks.size20 && newSizeChecks.size40 && newSizeChecks.size45;
      setSizeChecks(newSizeChecks);
    }
  };

  const handleCharacteristicsChange = (
    key: keyof typeof characteristicsChecks
  ) => {
    if (key === "all") {
      const allSelected = !characteristicsChecks.all;
      setCharacteristicsChecks({
        all: allSelected,
        dry: allSelected,
        reffer: allSelected,
        other: allSelected,
      });
    } else {
      const newCharacteristicsChecks = {
        ...characteristicsChecks,
        [key]: !characteristicsChecks[key],
      };
      newCharacteristicsChecks.all =
        newCharacteristicsChecks.dry &&
        newCharacteristicsChecks.reffer &&
        newCharacteristicsChecks.other;
      setCharacteristicsChecks(newCharacteristicsChecks);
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
      { field: "fullEmpty", headerName: t("fullEmpty"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "sizeISO", headerName: t("sizeISO"), editable: true },
      { field: "ctnStatus", headerName: t("ctnStatus"), editable: true },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "region", headerName: t("region"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
      { field: "dischargePort", headerName: t("dischargePort"), editable: true },
      { field: "destinationPort", headerName: t("destinationPort"), editable: true },
      { field: "enteredYardDate", headerName: t("enteredYardDate"), editable: true },
      { field: "exitedYardDate", headerName: t("exitedYardDate"), editable: true },
      { field: "shellWeight", headerName: t("shellWeight"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "hazardCode", headerName: t("hazardCode"), editable: true },
      { field: "cargoOwner", headerName: t("cargoOwner"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "blNumber", headerName: t("blNumber"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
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
      const newRows: ContainerListChange[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          shipKey: `ShipKey${currentRowCount + i + 1}`,
          year: new Date().getFullYear(),
          voyage: `Voyage${currentRowCount + i + 1}`,
          containerNo: `Ctn${currentRowCount + i + 1}`,
          operator: "",
          class: "",
          fullEmpty: "",
          size: "",
          sizeISO: "",
          ctnStatus: "",
          block: "",
          bay: 1,
          row: 1,
          tier: 1,
          region: "",
          loadingPort: "",
          dischargePort: "",
          destinationPort: "",
          enteredYardDate: new Date(),
          exitedYardDate: new Date(),
          shellWeight: 0,
          cargoWeight: "",
          vgm: false,
          cargoType: "",
          temperature: "",
          oogTop: "",
          oogLeft: "",
          oogRight: "",
          oogBack: "",
          oogFront: "",
          hazardCode: "",
          cargoOwner: "",
          bookingNo: "",
          blNumber: "",
          cargo: "",
          seal: "",
          seal1: "",
          seal2: "",
          orderNum: "",
          domesticOrForeign: "",
          solution: "",
          deliverySolution: "",
          exportSolution: "",
          exportMethod: "",
          tlhq: "",
          shipBay: 1,
          shipRow: 1,
          shipTier: 1,
          note: "",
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
    <div className="containerListChange-container">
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
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between", // Giãn đều các phần tử
                gap: "12px", // Khoảng cách giữa các nhóm
              }}
              layout="inline"
            >
              <div style={{ width: "30%" }} className="">
                {/* Choose vessel */}
                <Form.Item style={{ width: "100%" }}>
                  <InputShip />
                </Form.Item>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>
                      {t("characteristic")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={characteristicsChecks.all}
                        onChange={() => handleCharacteristicsChange("all")}
                      >
                        {t("characteristics.all")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.dry}
                        onChange={() => handleCharacteristicsChange("dry")}
                      >
                        {t("characteristics.dry")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.reffer}
                        onChange={() => handleCharacteristicsChange("reffer")}
                      >
                        {t("characteristics.reffer")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.other}
                        onChange={() => handleCharacteristicsChange("other")}
                      >
                        {t("characteristics.other")}
                      </CcheckBox>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <CcheckBox
                      checked={sizeChecks.all}
                      onChange={() => handleSizeChange("all")}
                    >
                      {t("characteristics.all")}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size20}
                      onChange={() => handleSizeChange("size20")}
                    >
                      {"20'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size40}
                      onChange={() => handleSizeChange("size40")}
                    >
                      {"40'"}
                    </CcheckBox>
                    <CcheckBox
                      checked={sizeChecks.size45}
                      onChange={() => handleSizeChange("size45")}
                    >
                      {"45'"}
                    </CcheckBox>
                  </div>
                </div>
                <div className="vertical-divider"></div>
              </div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                  width: "20%",
                  height: "100%"
                }}
                className=""
              >
                <div style={{
                  width: "100%"
                }}>
                  <div style={{ fontWeight: "600", marginBottom: "12px" }}>{t("port")}</div>
                  <Form.Item className="filterField">
                    <Cselect placeholder={`${t("loadingPort")}`} />
                  </Form.Item>
                  <Form.Item className="filterField">
                    <Cselect placeholder={`${t("dischargePort")}`} />
                  </Form.Item>
                  <Form.Item className="filterField">
                    <Cselect placeholder={`${t("destinationPort")}`} />
                  </Form.Item>
                </div>
                <div className="vertical-divider"></div>
              </div>


              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                  width: "40%",
                  height: "100%"
                }}
                className=""
              >
                <div style={{ fontWeight: "600", width: "100%" }}>{t("ctnInfor")}</div>
                <div
                  style={{
                    display: "flex",
                    // gridTemplateColumns: "repeat(3, 1fr)",
                    // gap: "12px",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ width: "100%", display: "flex", flexDirection: "column", marginRight: "12px" }}>
                    <Form.Item className="filterField">
                      <CInputLabel label={`${t("ctnNum")}`}/>
                    </Form.Item>
                    <Form.Item className="filterField">
                      <CInputLabel label={`${t("ctnClass")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <Cselect placeholder={`${t("block")}`} />
                    </Form.Item>
                  </div>
                  <div style={{ width: "100%", display: "flex", flexDirection: "column", marginRight: "12px" }}>
                    <Form.Item className="filterField">
                      <CInputLabel label={`${t("operator")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <CInputLabel label={`${t("ctnStatus")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <Cselect placeholder={`${t("domesticOrForeign")}`} />
                    </Form.Item>
                  </div>
                  <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
                    <Form.Item className="filterField">
                      <Cselect placeholder={`${t("fullEmpty")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <Cselect placeholder={`${t("cargoType")}`} />
                    </Form.Item>
                    <Form.Item className="filterField">
                      <Cselect placeholder={`${t("region")}`} />
                    </Form.Item>
                  </div>
                </div>
              </div>
            </Form>

            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "12px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                float: "right",
                backgroundColor: "white",
                color: "#EFB008",
                marginRight: "14px",
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("query")}
            </Button>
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

export default ContainerListChange;
