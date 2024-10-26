/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Button, Col, Row } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import {
  AiOutlineExport,
  AiOutlineImport,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";

// Định nghĩa interface StowageBayPlan
export interface StowageBayPlan {
  Masid: number;
  quantity: number;
  blNumber: string;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  feType: string;
  cargoWeight: number;
  vgm: number;
  category: string;
  sealNumber: string;
  secondarySealNumber: string;
  portOfLoading: string;
}

const StowageBayPlan: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<StowageBayPlan[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<StowageBayPlan[]>([
    {
      Masid: 1,
      quantity: 10,
      blNumber: "BL123456",
      containerNumber: "CONT001",
      operator: "Operator A",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 15000,
      vgm: 15100,
      category: "General",
      sealNumber: "SN001",
      secondarySealNumber: "SSN001",
      portOfLoading: "Port A",
    },
    {
      Masid: 2,
      quantity: 15,
      blNumber: "BL654321",
      containerNumber: "CONT002",
      operator: "Operator B",
      size: "40ft",
      isoSize: "ISO42G1",
      feType: "E",
      cargoWeight: 25000,
      vgm: 25100,
      category: "Dangerous Goods",
      sealNumber: "SN002",
      secondarySealNumber: "SSN002",
      portOfLoading: "Port B",
    },
    {
      Masid: 3,
      quantity: 5,
      blNumber: "BL789012",
      containerNumber: "CONT003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO45G1",
      feType: "F",
      cargoWeight: 12000,
      vgm: 12100,
      category: "Refrigerated",
      sealNumber: "SN003",
      secondarySealNumber: "SSN003",
      portOfLoading: "Port C",
    },
    {
      Masid: 4,
      quantity: 20,
      blNumber: "BL456789",
      containerNumber: "CONT004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 10000,
      vgm: 10200,
      category: "General",
      sealNumber: "SN004",
      secondarySealNumber: "SSN004",
      portOfLoading: "Port D",
    },
    {
      Masid: 5,
      quantity: 8,
      blNumber: "BL123789",
      containerNumber: "CONT005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO42G1",
      feType: "E",
      cargoWeight: 18000,
      vgm: 18150,
      category: "Hazardous",
      sealNumber: "SN005",
      secondarySealNumber: "SSN005",
      portOfLoading: "Port E",
    },
    {
      Masid: 6,
      quantity: 12,
      blNumber: "BL321654",
      containerNumber: "CONT006",
      operator: "Operator F",
      size: "40ft",
      isoSize: "ISO45G1",
      feType: "F",
      cargoWeight: 20000,
      vgm: 20100,
      category: "Refrigerated",
      sealNumber: "SN006",
      secondarySealNumber: "SSN006",
      portOfLoading: "Port F",
    },
    {
      Masid: 7,
      quantity: 25,
      blNumber: "BL654987",
      containerNumber: "CONT007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 12000,
      vgm: 12300,
      category: "General",
      sealNumber: "SN007",
      secondarySealNumber: "SSN007",
      portOfLoading: "Port G",
    },
    {
      Masid: 8,
      quantity: 30,
      blNumber: "BL789321",
      containerNumber: "CONT008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO42G1",
      feType: "E",
      cargoWeight: 35000,
      vgm: 35200,
      category: "Hazardous",
      sealNumber: "SN008",
      secondarySealNumber: "SSN008",
      portOfLoading: "Port H",
    },
    {
      Masid: 9,
      quantity: 18,
      blNumber: "BL123987",
      containerNumber: "CONT009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO45G1",
      feType: "F",
      cargoWeight: 22000,
      vgm: 22200,
      category: "Refrigerated",
      sealNumber: "SN009",
      secondarySealNumber: "SSN009",
      portOfLoading: "Port I",
    },
    {
      Masid: 10,
      quantity: 22,
      blNumber: "BL654123",
      containerNumber: "CONT010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO22G1",
      feType: "F",
      cargoWeight: 25000,
      vgm: 25150,
      category: "General",
      sealNumber: "SN010",
      secondarySealNumber: "SSN010",
      portOfLoading: "Port J",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("StowageBayPlan");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "quantity", headerName: t("quantity"), editable: true },
      { field: "blNumber", headerName: t("blNumber"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "category", headerName: t("category"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      {
        field: "secondarySealNumber",
        headerName: t("secondarySealNumber"),
        editable: true,
      },
      {
        field: "portOfLoading",
        headerName: t("portOfLoading"),
        editable: true,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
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
      const existingRow = prev.find((row) => row.Masid === event.data.Masid);
      if (existingRow) {
        return prev.map((row) =>
          row.Masid === event.data.Masid ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: StowageBayPlan[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          quantity: 0,
          blNumber: "",
          containerNumber: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          cargoWeight: 0,
          vgm: 0,
          category: "",
          sealNumber: "",
          secondarySealNumber: "",
          portOfLoading: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} ${t("addrow")}`);
    } else {
      message.error(t("plsvalid"));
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
      message.success(t("selectrowdel"));
    } else {
      message.warning(t("norowdel"));
    }
  }, [rowData, t]);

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
              <Col className="gutter-row" span={5}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("kt")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("protype")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("target")}`}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("method")}`}
                />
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
                  <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                </Button>
              </Col>
            </Row>
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
                className=""
              >
                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "#EFB008";
                  }}
                >
                  <AiOutlineExport color="#EFB008" size={20} />{" "}
                  {t("exportExcel")}
                </Button>

                <Button
                  className="btn-add"
                  type="primary"
                  style={{
                    padding: "18px",
                    border: "1px solid #5DC9EF",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    backgroundColor: "white",
                    color: "#5DC9EF",
                  }}
                  onMouseEnter={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    const icon = e.currentTarget.querySelector("svg");
                    if (icon) icon.style.color = "#39BF2D";
                  }}
                >
                  <AiOutlineImport color="#39BF2D" size={20} />{" "}
                  {t("importExcel")}
                </Button>
                <div
                  style={{ height: "37px" }}
                  className="vertical-divider"
                ></div>

                <ActionButtons
                  onAdd={addRow}
                  onDelete={deleteRow}
                  onSave={onSave}
                />
              </div>
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};

export default StowageBayPlan;
