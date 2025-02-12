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
import { Modal, message, Row, Col, Button, Divider } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CcheckBox from "@/components/basicUI/CcheckBox";
import "./index.scss";
import "@/app/globals.css";

// Định nghĩa interface Complete
export interface Complete {
  ChangeID: number;
  check: boolean; // Check
  containerNumber: string; // Số container
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ ISO
  feStatus: string; // F/E
  direction: string; // Hướng
  cargoWeight: number; // TL hàng (Tấn)
  previousLocation: string; // Vị trí cũ
  forklift1: string; // Xe nâng 1
  block: string; // Block
  bay: number; // Bay
  row: number; // Row
  tier: number; // Tier
  area: string; // Area
  moveType: string; // Loại dịch chuyển
  forklift2: string; // Xe nâng 2
  tugboat: string; // Xe kéo
  completionDate: string; // Ngày hoàn tất
}

const Complete: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Complete[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<Complete[]>([
    {
      ChangeID: 1,
      check: true,
      containerNumber: "CONT001",
      size: "40HC",
      isoSize: "ISO40",
      feStatus: "Full",
      direction: "North",
      cargoWeight: 15000,
      previousLocation: "A1",
      forklift1: "FL-01",
      block: "B1",
      bay: 5,
      row: 3,
      tier: 2,
      area: "North Dock",
      moveType: "Import",
      forklift2: "FL-02",
      tugboat: "TB-01",
      completionDate: "2024-10-30",
    },
    {
      ChangeID: 2,
      check: false,
      containerNumber: "CONT002",
      size: "20GP",
      isoSize: "ISO20",
      feStatus: "Empty",
      direction: "South",
      cargoWeight: 12000,
      previousLocation: "A2",
      forklift1: "FL-03",
      block: "B2",
      bay: 6,
      row: 4,
      tier: 3,
      area: "East Dock",
      moveType: "Export",
      forklift2: "FL-04",
      tugboat: "TB-02",
      completionDate: "2024-10-31",
    },
    {
      ChangeID: 3,
      check: true,
      containerNumber: "CONT003",
      size: "40GP",
      isoSize: "ISO40",
      feStatus: "Full",
      direction: "East",
      cargoWeight: 18000,
      previousLocation: "B1",
      forklift1: "FL-05",
      block: "C1",
      bay: 4,
      row: 5,
      tier: 1,
      area: "South Dock",
      moveType: "Transfer",
      forklift2: "FL-06",
      tugboat: "TB-03",
      completionDate: "2024-11-01",
    },
    {
      ChangeID: 4,
      check: false,
      containerNumber: "CONT004",
      size: "20HC",
      isoSize: "ISO20",
      feStatus: "Empty",
      direction: "West",
      cargoWeight: 14000,
      previousLocation: "B2",
      forklift1: "FL-07",
      block: "C2",
      bay: 7,
      row: 2,
      tier: 2,
      area: "West Dock",
      moveType: "Import",
      forklift2: "FL-08",
      tugboat: "TB-04",
      completionDate: "2024-11-02",
    },
    {
      ChangeID: 5,
      check: true,
      containerNumber: "CONT005",
      size: "40HC",
      isoSize: "ISO40",
      feStatus: "Full",
      direction: "North-East",
      cargoWeight: 16000,
      previousLocation: "C1",
      forklift1: "FL-09",
      block: "D1",
      bay: 2,
      row: 6,
      tier: 3,
      area: "Central Dock",
      moveType: "Export",
      forklift2: "FL-10",
      tugboat: "TB-05",
      completionDate: "2024-11-03",
    },
    {
      ChangeID: 6,
      check: false,
      containerNumber: "CONT006",
      size: "20GP",
      isoSize: "ISO20",
      feStatus: "Empty",
      direction: "South-West",
      cargoWeight: 13500,
      previousLocation: "D2",
      forklift1: "FL-11",
      block: "E1",
      bay: 3,
      row: 7,
      tier: 1,
      area: "North Dock",
      moveType: "Transfer",
      forklift2: "FL-12",
      tugboat: "TB-06",
      completionDate: "2024-11-04",
    },
    {
      ChangeID: 7,
      check: true,
      containerNumber: "CONT007",
      size: "40HC",
      isoSize: "ISO40",
      feStatus: "Full",
      direction: "East",
      cargoWeight: 17000,
      previousLocation: "E2",
      forklift1: "FL-13",
      block: "F1",
      bay: 8,
      row: 3,
      tier: 2,
      area: "East Dock",
      moveType: "Import",
      forklift2: "FL-14",
      tugboat: "TB-07",
      completionDate: "2024-11-05",
    },
    {
      ChangeID: 8,
      check: false,
      containerNumber: "CONT008",
      size: "20HC",
      isoSize: "ISO20",
      feStatus: "Empty",
      direction: "North",
      cargoWeight: 12500,
      previousLocation: "F2",
      forklift1: "FL-15",
      block: "G1",
      bay: 9,
      row: 4,
      tier: 1,
      area: "South Dock",
      moveType: "Export",
      forklift2: "FL-16",
      tugboat: "TB-08",
      completionDate: "2024-11-06",
    },
    {
      ChangeID: 9,
      check: true,
      containerNumber: "CONT009",
      size: "40GP",
      isoSize: "ISO40",
      feStatus: "Full",
      direction: "West",
      cargoWeight: 19000,
      previousLocation: "G2",
      forklift1: "FL-17",
      block: "H1",
      bay: 1,
      row: 5,
      tier: 3,
      area: "West Dock",
      moveType: "Transfer",
      forklift2: "FL-18",
      tugboat: "TB-09",
      completionDate: "2024-11-07",
    },
    {
      ChangeID: 10,
      check: false,
      containerNumber: "CONT010",
      size: "20GP",
      isoSize: "ISO20",
      feStatus: "Empty",
      direction: "South",
      cargoWeight: 11000,
      previousLocation: "H2",
      forklift1: "FL-19",
      block: "I1",
      bay: 10,
      row: 6,
      tier: 2,
      area: "Central Dock",
      moveType: "Import",
      forklift2: "FL-20",
      tugboat: "TB-10",
      completionDate: "2024-11-08",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ShiftingInYard");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "check", headerName: t("check"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feStatus", headerName: t("feStatus"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      {
        field: "previousLocation",
        headerName: t("previousLocation"),
        editable: true,
      },
      { field: "forklift1", headerName: t("forklift1"), editable: true },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "area", headerName: t("area"), editable: true },
      { field: "moveType", headerName: t("moveType"), editable: true },
      { field: "forklift2", headerName: t("forklift2"), editable: true },
      { field: "tugboat", headerName: t("tugboat"), editable: true },
      {
        field: "completionDate",
        headerName: t("completionDate"),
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
    message.success(t("datasave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Complete[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          check: false,
          containerNumber: "",
          size: "",
          isoSize: "",
          feStatus: "",
          direction: "",
          cargoWeight: 0,
          previousLocation: "",
          forklift1: "",
          block: "",
          bay: 0,
          row: 0,
          tier: 0,
          area: "",
          moveType: "",
          forklift2: "",
          tugboat: "",
          completionDate: "",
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
          flexDirection: "column",
          justifyContent: "right",
          gap: "12px",
        }}
      >
        <Row gutter={12}>
          <Col className="gutter-row" span={7}>
            <CdatePicker
              style={{ width: "100%", height: "36px" }}
              placeholder={`${t("fromday")}`}
            />
          </Col>

          <Col className="gutter-row" span={7}>
            <CdatePicker
              style={{ width: "100%", height: "36px" }}
              placeholder={t("today")}
            />
          </Col>
          <Col style={{ textAlign: "center" }} className="gutter-row" span={1}>
            <Divider
              type="vertical"
              style={{
                height: "36px",
              }}
            />
          </Col>

          <Col className="gutter-row" span={7}>
            <CInputLabel
              style={{ width: "100%", height: "36px" }}
              label={t("orderNumber")}
            />
          </Col>

          <Col className="gutter-row" span={2}>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "17px",
                width: "100%",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                textAlign: "center",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
          </Col>
        </Row>
        <ActionButtons onAdd={addRow} onDelete={deleteRow} onSave={onSave} />
      </div>

      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={5.5}
        columnFlex={0}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
        className=""
      >
        <div
          style={{
            padding: "12px",
            width: "5%",
            textAlign: "center",
            backgroundColor: "#E8F7FD",
            borderRadius: "10px",
            textWrap: "nowrap",
            border: "1px solid #5DC9EF",
          }}
          className="order-no"
        >
          {t("Orderno")}
        </div>
        <div className="">
          <CcheckBox>{t("onlyshow")}</CcheckBox>
        </div>
      </div>
      <div style={{ marginTop: "24px" }} className="">
        <AgGridComponent
          rowData={[
            {
              ord: 1,
              no: 1001,
              description: "Shipping electronics",
              orderNumber: "ORD-001",
              registrationDate: "2024-10-01",
              commandIssuedBy: "John Doe",
              issueDate: "2024-10-02",
              completionDate: "2024-10-10",
            },
            {
              ord: 2,
              no: 1002,
              description: "Furniture delivery",
              orderNumber: "ORD-002",
              registrationDate: "2024-10-03",
              commandIssuedBy: "Jane Smith",
              issueDate: "2024-10-04",
              completionDate: "2024-10-12",
            },
            {
              ord: 3,
              no: 1003,
              description: "Textile shipment",
              orderNumber: "ORD-003",
              registrationDate: "2024-10-05",
              commandIssuedBy: "Emily Johnson",
              issueDate: "2024-10-06",
              completionDate: "2024-10-13",
            },
            {
              ord: 4,
              no: 1004,
              description: "Automotive parts delivery",
              orderNumber: "ORD-004",
              registrationDate: "2024-10-07",
              commandIssuedBy: "Michael Brown",
              issueDate: "2024-10-08",
              completionDate: "2024-10-15",
            },
            {
              ord: 5,
              no: 1005,
              description: "Food supplies shipment",
              orderNumber: "ORD-005",
              registrationDate: "2024-10-09",
              commandIssuedBy: "Sarah Davis",
              issueDate: "2024-10-10",
              completionDate: "2024-10-17",
            },
            {
              ord: 6,
              no: 1006,
              description: "Pharmaceutical supplies",
              orderNumber: "ORD-006",
              registrationDate: "2024-10-11",
              commandIssuedBy: "Christopher Wilson",
              issueDate: "2024-10-12",
              completionDate: "2024-10-20",
            },
            {
              ord: 7,
              no: 1007,
              description: "Construction materials delivery",
              orderNumber: "ORD-007",
              registrationDate: "2024-10-13",
              commandIssuedBy: "Patricia Martinez",
              issueDate: "2024-10-14",
              completionDate: "2024-10-21",
            },
          ]}
          columnDefs={[
            { field: "ord", headerName: t("ord"), editable: true },
            { field: "no", headerName: t("no"), editable: true },
            {
              field: "description",
              headerName: t("description"),
              editable: true,
            },
            {
              field: "orderNumber",
              headerName: t("orderNumber"),
              editable: true,
            },
            {
              field: "registrationDate",
              headerName: t("registrationDate"),
              editable: true,
            },
            {
              field: "commandIssuedBy",
              headerName: t("commandIssuedBy"),
              editable: true,
            },
            { field: "issueDate", headerName: t("issueDate"), editable: true },
            {
              field: "completionDate",
              headerName: t("completionDate"),
              editable: true,
            },
          ]}
          onCellValueChanged={onCellValueChanged}
          gridRef={gridRef}
          maxRowsVisible={5.5}
          columnFlex={0}
        />
      </div>
    </div>
  );
};

export default Complete;
