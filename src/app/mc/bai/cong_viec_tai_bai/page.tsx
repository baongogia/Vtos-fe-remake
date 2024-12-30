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
// import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { ColDef } from "@ag-grid-community/core";
import {
  Modal,
  message,
  Form,
  Button,
  Row,
  Col,
  Divider,
  Typography,
} from "antd";
// import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import CareaSelect from "@/components/basicUI/CapiSelect/AreaSelect";
import "@/app/globals.css";

// Định nghĩa interface YardJob
export interface YardJob {
  McID: number;
  containerNumber: string; // Số Container
  jobType: string; // Loại công việc
  ship: string; // Tàu (Chuyến)
  forklift: string; // Xe nâng
  block: string; // Block
  bay: number; // Bay
  row: number; // Row
  tier: number; // Tier
  area: string; // Area
  isoSize: string; // Kích cỡ ISO
  feStatus: string; // F/E
  cargoWeight: number; // TL hàng (Tấn)
  pod: string; // POD
  creationDate: string; // Ngày khởi tạo
  driverName: string; // Tên tài xế
  fromBlock: string; // From Block
  fromBay: number; // From Bay
  fromRow: number; // From Row
  fromTier: number; // From Tier
  fromArea: string; // From Area
  wharf: string; // Cầu tàu
  tugboat: string; // Xe kéo
  direction: string; // Hướng
  pol: string; // POL
  fpod: string; // FPOD
  sealNumber: string; // Số seal
  sealNumber1: string; // Số seal 1
  sealNumber2: string; // Số seal 2
  containerStatus: string; // Tình trạng container
}

const YardJob: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  // const [editedRows, setEditedRows] = useState<YardJob[]>([]); // Track các dòng đã được chỉnh sửa
  const [isYardEditModalVisible, setIsYardEditModalVisible] = useState(false);
  const { Title } = Typography;
  const [applyToAll, setApplyToAll] = useState(false);
  const [selectedRow, setSelectedRow] = useState<YardJob | null>(null); // Lưu dòng được chọn

  const handleCheckboxChange = (e: any) => {
    setApplyToAll(e.target.checked);
  };

  const handleYardEdit = useCallback(() => {
    setIsYardEditModalVisible(true);
  }, []);

  const [rowData, setRowData] = useState<YardJob[]>([
    {
      McID: 1,
      containerNumber: "CONT001",
      jobType: "Import",
      ship: "Vessel A",
      forklift: "DC",
      block: "A1",
      bay: 5,
      row: 3,
      tier: 2,
      area: "North Dock",
      isoSize: "40HC",
      feStatus: "Full",
      cargoWeight: 15000,
      pod: "HCM",
      creationDate: "2024-10-29",
      driverName: "Nguyen Van A",
      fromBlock: "A1",
      fromBay: 4,
      fromRow: 2,
      fromTier: 1,
      fromArea: "West Dock",
      wharf: "Wharf 1",
      tugboat: "TB-001",
      direction: "North",
      pol: "SGP",
      fpod: "NYC",
      sealNumber: "SEAL123",
      sealNumber1: "SEAL124",
      sealNumber2: "SEAL125",
      containerStatus: "Good",
    },
    {
      McID: 2,
      containerNumber: "CONT002",
      jobType: "Export",
      ship: "Vessel B",
      forklift: "E69",
      block: "B2",
      bay: 7,
      row: 4,
      tier: 3,
      area: "East Dock",
      isoSize: "20GP",
      feStatus: "Empty",
      cargoWeight: 12000,
      pod: "SGN",
      creationDate: "2024-10-28",
      driverName: "Tran Van B",
      fromBlock: "B1",
      fromBay: 6,
      fromRow: 3,
      fromTier: 2,
      fromArea: "East Dock",
      wharf: "Wharf 2",
      tugboat: "TB-002",
      direction: "East",
      pol: "LAX",
      fpod: "HKG",
      sealNumber: "SEAL223",
      sealNumber1: "SEAL224",
      sealNumber2: "SEAL225",
      containerStatus: "Damaged",
    },
    {
      McID: 3,
      containerNumber: "CONT003",
      jobType: "Transfer",
      ship: "Vessel C",
      forklift: "HA1",
      block: "C3",
      bay: 8,
      row: 5,
      tier: 1,
      area: "South Dock",
      isoSize: "40GP",
      feStatus: "Full",
      cargoWeight: 13000,
      pod: "HAN",
      creationDate: "2024-10-27",
      driverName: "Le Van C",
      fromBlock: "C1",
      fromBay: 7,
      fromRow: 4,
      fromTier: 2,
      fromArea: "North Dock",
      wharf: "Wharf 3",
      tugboat: "TB-003",
      direction: "West",
      pol: "SYD",
      fpod: "SGP",
      sealNumber: "SEAL323",
      sealNumber1: "SEAL324",
      sealNumber2: "SEAL325",
      containerStatus: "Pending",
    },
    {
      McID: 4,
      containerNumber: "CONT004",
      jobType: "Import",
      ship: "Vessel D",
      forklift: "HA10",
      block: "D4",
      bay: 3,
      row: 6,
      tier: 2,
      area: "West Dock",
      isoSize: "20HC",
      feStatus: "Empty",
      cargoWeight: 14000,
      pod: "VDA",
      creationDate: "2024-10-26",
      driverName: "Pham Van D",
      fromBlock: "D1",
      fromBay: 8,
      fromRow: 5,
      fromTier: 3,
      fromArea: "South Dock",
      wharf: "Wharf 4",
      tugboat: "TB-004",
      direction: "South",
      pol: "LON",
      fpod: "LAX",
      sealNumber: "SEAL423",
      sealNumber1: "SEAL424",
      sealNumber2: "SEAL425",
      containerStatus: "Good",
    },
    {
      McID: 5,
      containerNumber: "CONT005",
      jobType: "Export",
      ship: "Vessel E",
      forklift: "HA11",
      block: "E5",
      bay: 6,
      row: 7,
      tier: 1,
      area: "Central Dock",
      isoSize: "40GP",
      feStatus: "Full",
      cargoWeight: 12500,
      pod: "SGN",
      creationDate: "2024-10-25",
      driverName: "Vo Van E",
      fromBlock: "E2",
      fromBay: 9,
      fromRow: 6,
      fromTier: 2,
      fromArea: "North Dock",
      wharf: "Wharf 5",
      tugboat: "TB-005",
      direction: "North-East",
      pol: "JKT",
      fpod: "HAN",
      sealNumber: "SEAL523",
      sealNumber1: "SEAL524",
      sealNumber2: "SEAL525",
      containerStatus: "Damaged",
    },
    {
      McID: 6,
      containerNumber: "CONT006",
      jobType: "Transfer",
      ship: "Vessel F",
      forklift: "HA12",
      block: "F6",
      bay: 10,
      row: 8,
      tier: 2,
      area: "Dock 1",
      isoSize: "20GP",
      feStatus: "Empty",
      cargoWeight: 13500,
      pod: "HAN",
      creationDate: "2024-10-24",
      driverName: "Nguyen Van F",
      fromBlock: "F3",
      fromBay: 5,
      fromRow: 7,
      fromTier: 3,
      fromArea: "East Dock",
      wharf: "Wharf 6",
      tugboat: "TB-006",
      direction: "West",
      pol: "HKG",
      fpod: "SYD",
      sealNumber: "SEAL623",
      sealNumber1: "SEAL624",
      sealNumber2: "SEAL625",
      containerStatus: "Good",
    },
    {
      McID: 7,
      containerNumber: "CONT007",
      jobType: "Import",
      ship: "Vessel G",
      forklift: "HA14",
      block: "G7",
      bay: 2,
      row: 9,
      tier: 1,
      area: "Dock 2",
      isoSize: "40HC",
      feStatus: "Full",
      cargoWeight: 15500,
      pod: "SGP",
      creationDate: "2024-10-23",
      driverName: "Tran Van G",
      fromBlock: "G4",
      fromBay: 4,
      fromRow: 8,
      fromTier: 1,
      fromArea: "South Dock",
      wharf: "Wharf 7",
      tugboat: "TB-007",
      direction: "South-West",
      pol: "NYC",
      fpod: "JKT",
      sealNumber: "SEAL723",
      sealNumber1: "SEAL724",
      sealNumber2: "SEAL725",
      containerStatus: "Pending",
    },
    {
      McID: 8,
      containerNumber: "CONT008",
      jobType: "Export",
      ship: "Vessel H",
      forklift: "HA15",
      block: "H8",
      bay: 4,
      row: 10,
      tier: 2,
      area: "Dock 3",
      isoSize: "20HC",
      feStatus: "Empty",
      cargoWeight: 16000,
      pod: "LAX",
      creationDate: "2024-10-22",
      driverName: "Pham Van H",
      fromBlock: "H5",
      fromBay: 3,
      fromRow: 9,
      fromTier: 3,
      fromArea: "Central Dock",
      wharf: "Wharf 8",
      tugboat: "TB-008",
      direction: "North-West",
      pol: "SGP",
      fpod: "SYD",
      sealNumber: "SEAL823",
      sealNumber1: "SEAL824",
      sealNumber2: "SEAL825",
      containerStatus: "Good",
    },
    {
      McID: 9,
      containerNumber: "CONT009",
      jobType: "Transfer",
      ship: "Vessel I",
      forklift: "HA2",
      block: "I9",
      bay: 7,
      row: 11,
      tier: 1,
      area: "Dock 4",
      isoSize: "40GP",
      feStatus: "Full",
      cargoWeight: 17000,
      pod: "SGN",
      creationDate: "2024-10-21",
      driverName: "Le Van I",
      fromBlock: "I6",
      fromBay: 2,
      fromRow: 8,
      fromTier: 2,
      fromArea: "West Dock",
      wharf: "Wharf 9",
      tugboat: "TB-009",
      direction: "East",
      pol: "HAN",
      fpod: "JKT",
      sealNumber: "SEAL923",
      sealNumber1: "SEAL924",
      sealNumber2: "SEAL925",
      containerStatus: "Pending",
    },
    {
      McID: 10,
      containerNumber: "CONT010",
      jobType: "Import",
      ship: "Vessel J",
      forklift: "HA3",
      block: "J10",
      bay: 5,
      row: 12,
      tier: 3,
      area: "Dock 5",
      isoSize: "40HC",
      feStatus: "Empty",
      cargoWeight: 18000,
      pod: "HCM",
      creationDate: "2024-10-20",
      driverName: "Vo Van J",
      fromBlock: "J7",
      fromBay: 6,
      fromRow: 10,
      fromTier: 2,
      fromArea: "East Dock",
      wharf: "Wharf 10",
      tugboat: "TB-010",
      direction: "South",
      pol: "SYD",
      fpod: "NYC",
      sealNumber: "SEAL1023",
      sealNumber1: "SEAL1024",
      sealNumber2: "SEAL1025",
      containerStatus: "Good",
    },
  ]);
  useEffect(() => {
    if (rowData.length > 0) {
      setSelectedRow(rowData[0]);
    }
  }, [rowData]);
  const onSelectionChanged = useCallback(() => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (selectedNodes && selectedNodes.length > 0) {
      setSelectedRow(selectedNodes[0].data); // Cập nhật dòng được chọn
    } else {
      setSelectedRow(null); // Không có dòng nào được chọn
    }
  }, []);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardJob");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "jobType", headerName: t("jobType"), editable: true },
      { field: "ship", headerName: t("ship"), editable: true },
      { field: "forklift", headerName: t("forklift"), editable: true },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "area", headerName: t("area"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feStatus", headerName: t("feStatus"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      { field: "creationDate", headerName: t("creationDate"), editable: true },
      { field: "driverName", headerName: t("driverName"), editable: true },
      { field: "fromBlock", headerName: t("fromBlock"), editable: true },
      { field: "fromBay", headerName: t("fromBay"), editable: true },
      { field: "fromRow", headerName: t("fromRow"), editable: true },
      { field: "fromTier", headerName: t("fromTier"), editable: true },
      { field: "fromArea", headerName: t("fromArea"), editable: true },
      { field: "wharf", headerName: t("wharf"), editable: true },
      { field: "tugboat", headerName: t("tugboat"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "pol", headerName: t("pol"), editable: true },
      { field: "fpod", headerName: t("fpod"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      {
        field: "containerStatus",
        headerName: t("containerStatus"),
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

  // Search
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: YardJob[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          McID: currentRowCount + i + 1,
          containerNumber: "",
          jobType: "",
          ship: "",
          forklift: "",
          block: "",
          bay: 0,
          row: 0,
          tier: 0,
          area: "",
          isoSize: "",
          feStatus: "",
          cargoWeight: 0,
          pod: "",
          creationDate: "",
          driverName: "",
          fromBlock: "",
          fromBay: 0,
          fromRow: 0,
          fromTier: 0,
          fromArea: "",
          wharf: "",
          tugboat: "",
          direction: "",
          pol: "",
          fpod: "",
          sealNumber: "",
          sealNumber1: "",
          sealNumber2: "",
          containerStatus: "",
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
    setIsYardEditModalVisible(false);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Edit row modal */}
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        onOk={handleModalOk}
        centered
        onCancel={handleModalCancel}
        style={{ border: "2px solid #12825F" }}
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
      {/* Yard edit modal */}
      <Modal
        visible={isYardEditModalVisible}
        footer={null}
        onCancel={handleModalCancel}
        width={600}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Title */}
          <p
            style={{ textAlign: "center", fontWeight: "500", fontSize: "25px" }}
          >
            {t("yardedit")}
          </p>
          {/* Form */}
          <Form layout="vertical" style={{ width: "100%", overflow: "" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginBottom: "12px",
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                {t("containerPosition")}
              </Title>
              <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
            </div>

            <Row gutter={16}>
              <Col span={5}>
                <Form.Item>
                  {/* <Cselect placeholder="Block" /> */}
                  <Cselect
                    label="Block"
                    options={[
                      { value: "A0", label: "A0" },
                      { value: "A1", label: "A1" },
                      { value: "A2", label: "A2" },
                    ]}
                    value={selectedRow?.block || ""}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, block: value }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item>
                  <Cselect
                    label="Bay"
                    options={[
                      { value: "27", label: "27" },
                      { value: "25", label: "25" },
                      { value: "28", label: "28" },
                    ]}
                    value={selectedRow?.bay.toString() || ""}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, bay: parseInt(value, 10) }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item>
                  <Cselect
                    label="Row"
                    options={[
                      { value: "01", label: "01" },
                      { value: "02", label: "02" },
                      { value: "03", label: "03" },
                    ]}
                    value={selectedRow?.row.toString() || ""}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, row: parseInt(value, 10) }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item>
                  <Cselect
                    label={"Tier"}
                    options={[
                      { value: "1", label: "1" },
                      { value: "2", label: "2" },
                    ]}
                    value={selectedRow?.tier?.toString() || ""}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, tier: parseInt(value, 10) }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item>
                  <CareaSelect
                    label={t("area")}
                    value={[selectedRow?.area || ""]}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, area: value }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginBottom: "12px",
              }}
            >
              <Title level={4} style={{ margin: 0 }}>
                {t("equipment")}
              </Title>
              <Divider type="horizontal" style={{ flex: 1, margin: "0 8px" }} />
            </div>
            <Row gutter={16}>
              <Col span={8}>
                <Cselect
                  label={t("forklift")}
                  style={{ width: "100%" }}
                  disabled
                  value={selectedRow?.forklift?.toString() || ""}
                  onChange={(value) => {
                    if (selectedRow) {
                      const updatedRowData = rowData.map((row) =>
                        row.McID === selectedRow.McID
                          ? { ...row, forklift: value }
                          : row
                      );
                      setRowData(updatedRowData);
                    }
                  }}
                ></Cselect>
              </Col>
              <Col span={8}>
                <Form.Item>
                  <Cselect
                    label={t("tugboat")}
                    style={{ width: "100%" }}
                    options={[{ value: "SS", label: "SS" }]}
                    value={selectedRow?.tugboat?.toString() || ""}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, tugboat: value }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  ></Cselect>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item>
                  <Cselect
                    label={t("forklift")}
                    style={{ width: "100%" }}
                    options={[
                      { value: "DC", label: "DC" },
                      { value: "E69", label: "E69" },
                      { value: "HA1", label: "HA1" },
                      { value: "HA10", label: "HA10" },
                      { value: "HA11", label: "HA11" },
                    ]}
                    disabled={!selectedRow}
                    onChange={(value) => {
                      if (selectedRow) {
                        const updatedRowData = rowData.map((row) =>
                          row.McID === selectedRow.McID
                            ? { ...row, forklift: value }
                            : row
                        );
                        setRowData(updatedRowData);
                      }
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row>
              <Col style={{ textAlign: "right" }} span={24}>
                <CcheckBox checked={applyToAll} onChange={handleCheckboxChange}>
                  <div className=""> {t("applyToAll")}</div>
                </CcheckBox>
              </Col>
            </Row>

            <Row
              style={{
                display: "flex",
                justifyContent: "right",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <Col span={4}>
                <Cbutton
                  style={{ width: "100%" }}
                  origin={{
                    bgcolor: "#B9E7F8",
                    color: "white",
                    hoverBgColor: "#128DBA",
                  }}
                  onClick={handleModalCancel}
                >
                  {t("save")}
                </Cbutton>
              </Col>
              <Col span={4}>
                <Cbutton
                  origin={{
                    bgcolor: "#D83232",
                    color: "white",
                    hoverBgColor: "#D83232",
                  }}
                  style={{ width: "100%" }}
                  onClick={handleModalCancel}
                >
                  {t("cancel")}
                </Cbutton>
              </Col>
            </Row>
          </Form>
        </div>
      </Modal>

      <LayoutContent
        layoutType={3}
        content1={
          <div className="">
            <Form>
              <Row gutter={12}>
                <Col className="gutter-row" span={6}>
                  <CInputLabel
                    style={{ width: "100%", height: "100%" }}
                    label={`${t("contnumber")}`}
                  />
                </Col>
                <Col className="gutter-row" span={6}>
                  <CInputLabel
                    style={{ width: "100%", height: "100%" }}
                    label={`${t("jobType")}`}
                  />
                </Col>
                <Col span={2}>
                  <Button
                    className="btn-query"
                    type="default"
                    style={{
                      width: "100%",
                      height: 41,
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

                <Col className="gutter-row" span={2}>
                  <Button
                    className="btn-add"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "20px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      backgroundColor: "#E8F7FD",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {t("yardmap")}
                  </Button>
                </Col>

                <Col className="gutter-row" span={3}>
                  <Button
                    className="btn-add"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "20px",
                      border: "1px solid #5DC9EF",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      backgroundColor: "#E8F7FD",
                      color: "#5DC9EF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                    onClick={handleYardEdit}
                  >
                    {t("yardedit")}
                  </Button>
                </Col>
                <Col className="gutter-row" span={3}>
                  <Button
                    className="btn-delete"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "20px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      backgroundColor: "white",
                      color: "#D83232",
                      border: "1px solid #D83232",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {t("canceljob")}
                  </Button>
                </Col>
                <Col className="gutter-row" span={2}>
                  <Button
                    className="btn-save"
                    type="default"
                    style={{
                      width: "100%",
                      padding: "20px",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      fontSize: "16px",
                      textAlign: "center",
                      backgroundColor: "white",
                      border: "1px solid #12825F",
                      color: "#12825F",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {t("success")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </div>
        }
        content2={
          <>
            <div
              style={{
                marginBottom: "12px",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              gridRef={gridRef}
              onSelectionChanged={onSelectionChanged}
              maxRowsVisible={10}
              columnFlex={0}
              rowSelection="single"
            />
          </>
        }
      />
    </div>
  );
};

export default YardJob;
