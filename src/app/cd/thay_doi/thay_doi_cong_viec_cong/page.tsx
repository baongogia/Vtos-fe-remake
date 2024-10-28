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
import { Modal, InputNumber, message, Button, Row, Col, Divider } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";

// Định nghĩa interface VesselOperationChange
export interface VesselOperationChange {
  ChangeID: number; // ID
  containerNumber: string; // Số Container
  orderNumber: string; // Số lệnh
  operator: string; // Hãng khai thác
  isoSize: string; // Kích cỡ ISO
  feType1: string; // F/E (Full/Empty)
  direction1: string; // Hướng
  solution: string; // Phương án giao nhận
  workType: string; // Loại công việc công
  gateIn: string; // Cổng vào
  gateOut: string;
  feType: string; // F/E (Full/Empty)
  cargoWeight: number; // TL Hàng (Trọng lượng hàng)
  pod: string; // POD (Port of Discharge)
  departureDate: string; // Ngày khởi tạo
  driverName: string; // Tên tài xế
  fromBlock: string; // From Block
  fromBay: string; // From Bay
  fromRow: string; // From Row
  fromArea: string; // From Area
  fromTier: string; // From Tier
  bridge: string; // Cầu tàu
  tractor: string; // Xe kéo
  direction: string; // Hướng
  pol: string; // POL (Port of Loading)
}

const VesselOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<VesselOperationChange[]>([]); // Track các dòng đã được chỉnh sửa
  const [checkState, setCheckState] = useState({
    allChecked: false,
    liftToGate: false,
    lowerFromGate: false,
    loadCargo: false,
    unloadCargo: false,
    directDelivery: false,
  });

  // Hàm để cập nhật trạng thái của tất cả checkbox
  const handleCheckAll = (checked: boolean) => {
    setCheckState({
      allChecked: checked,
      liftToGate: checked,
      lowerFromGate: checked,
      loadCargo: checked,
      unloadCargo: checked,
      directDelivery: checked,
    });
  };

  // Hàm để cập nhật từng checkbox riêng lẻ
  const handleCheck = (field: string, checked: boolean) => {
    const newCheckState = { ...checkState, [field]: checked };
    newCheckState.allChecked =
      newCheckState.liftToGate &&
      newCheckState.lowerFromGate &&
      newCheckState.loadCargo &&
      newCheckState.unloadCargo &&
      newCheckState.directDelivery;
    setCheckState(newCheckState);
  };

  const [rowData, setRowData] = useState<VesselOperationChange[]>([
    {
      ChangeID: 1,
      containerNumber: "C001",
      orderNumber: "O001",
      operator: "Operator A",
      isoSize: "ISO20",
      feType1: "F",
      direction1: "North",
      solution: "Plan A",
      workType: "Loading",
      gateIn: "Gate 1",
      gateOut: "Gate 2",
      feType: "F",
      cargoWeight: 25000,
      pod: "POD1",
      departureDate: "2024-10-27",
      driverName: "John Doe",
      fromBlock: "Block A",
      fromBay: "Bay 1",
      fromRow: "Row 3",
      fromArea: "Area 5",
      fromTier: "Tier 2",
      bridge: "Bridge 1",
      tractor: "Tractor A",
      direction: "East",
      pol: "POL1",
    },
    {
      ChangeID: 2,
      containerNumber: "C002",
      orderNumber: "O002",
      operator: "Operator B",
      isoSize: "ISO40",
      feType1: "E",
      direction1: "South",
      solution: "Plan B",
      workType: "Unloading",
      gateIn: "Gate 3",
      gateOut: "Gate 4",
      feType: "E",
      cargoWeight: 20000,
      pod: "POD2",
      departureDate: "2024-10-28",
      driverName: "Jane Smith",
      fromBlock: "Block B",
      fromBay: "Bay 2",
      fromRow: "Row 4",
      fromArea: "Area 6",
      fromTier: "Tier 3",
      bridge: "Bridge 2",
      tractor: "Tractor B",
      direction: "West",
      pol: "POL2",
    },
    {
      ChangeID: 3,
      containerNumber: "C003",
      orderNumber: "O003",
      operator: "Operator C",
      isoSize: "ISO45",
      feType1: "F",
      direction1: "East",
      solution: "Plan C",
      workType: "Transport",
      gateIn: "Gate 5",
      gateOut: "Gate 6",
      feType: "F",
      cargoWeight: 27000,
      pod: "POD3",
      departureDate: "2024-10-29",
      driverName: "Mike Johnson",
      fromBlock: "Block C",
      fromBay: "Bay 3",
      fromRow: "Row 5",
      fromArea: "Area 7",
      fromTier: "Tier 4",
      bridge: "Bridge 3",
      tractor: "Tractor C",
      direction: "North",
      pol: "POL3",
    },
    {
      ChangeID: 4,
      containerNumber: "C004",
      orderNumber: "O004",
      operator: "Operator D",
      isoSize: "ISO20",
      feType1: "E",
      direction1: "West",
      solution: "Plan D",
      workType: "Storage",
      gateIn: "Gate 7",
      gateOut: "Gate 8",
      feType: "E",
      cargoWeight: 23000,
      pod: "POD4",
      departureDate: "2024-10-30",
      driverName: "Sara Lee",
      fromBlock: "Block D",
      fromBay: "Bay 4",
      fromRow: "Row 6",
      fromArea: "Area 8",
      fromTier: "Tier 1",
      bridge: "Bridge 4",
      tractor: "Tractor D",
      direction: "South",
      pol: "POL4",
    },
    {
      ChangeID: 5,
      containerNumber: "C005",
      orderNumber: "O005",
      operator: "Operator E",
      isoSize: "ISO40",
      feType1: "F",
      direction1: "North",
      solution: "Plan E",
      workType: "Maintenance",
      gateIn: "Gate 9",
      gateOut: "Gate 10",
      feType: "F",
      cargoWeight: 29000,
      pod: "POD5",
      departureDate: "2024-11-01",
      driverName: "Chris Brown",
      fromBlock: "Block E",
      fromBay: "Bay 5",
      fromRow: "Row 7",
      fromArea: "Area 9",
      fromTier: "Tier 2",
      bridge: "Bridge 5",
      tractor: "Tractor E",
      direction: "East",
      pol: "POL5",
    },
    {
      ChangeID: 6,
      containerNumber: "C006",
      orderNumber: "O006",
      operator: "Operator F",
      isoSize: "ISO20",
      feType1: "E",
      direction1: "East",
      solution: "Plan F",
      workType: "Loading",
      gateIn: "Gate 11",
      gateOut: "Gate 12",
      feType: "E",
      cargoWeight: 26000,
      pod: "POD6",
      departureDate: "2024-11-02",
      driverName: "Emily Davis",
      fromBlock: "Block F",
      fromBay: "Bay 6",
      fromRow: "Row 8",
      fromArea: "Area 10",
      fromTier: "Tier 3",
      bridge: "Bridge 6",
      tractor: "Tractor F",
      direction: "West",
      pol: "POL6",
    },
    {
      ChangeID: 7,
      containerNumber: "C007",
      orderNumber: "O007",
      operator: "Operator G",
      isoSize: "ISO45",
      feType1: "F",
      direction1: "South",
      solution: "Plan G",
      workType: "Unloading",
      gateIn: "Gate 13",
      gateOut: "Gate 14",
      feType: "F",
      cargoWeight: 24000,
      pod: "POD7",
      departureDate: "2024-11-03",
      driverName: "Brian Taylor",
      fromBlock: "Block G",
      fromBay: "Bay 7",
      fromRow: "Row 9",
      fromArea: "Area 11",
      fromTier: "Tier 4",
      bridge: "Bridge 7",
      tractor: "Tractor G",
      direction: "North",
      pol: "POL7",
    },
    {
      ChangeID: 8,
      containerNumber: "C008",
      orderNumber: "O008",
      operator: "Operator H",
      isoSize: "ISO40",
      feType1: "E",
      direction1: "West",
      solution: "Plan H",
      workType: "Storage",
      gateIn: "Gate 15",
      gateOut: "Gate 16",
      feType: "E",
      cargoWeight: 22000,
      pod: "POD8",
      departureDate: "2024-11-04",
      driverName: "Anna White",
      fromBlock: "Block H",
      fromBay: "Bay 8",
      fromRow: "Row 10",
      fromArea: "Area 12",
      fromTier: "Tier 1",
      bridge: "Bridge 8",
      tractor: "Tractor H",
      direction: "South",
      pol: "POL8",
    },
    {
      ChangeID: 9,
      containerNumber: "C009",
      orderNumber: "O009",
      operator: "Operator I",
      isoSize: "ISO20",
      feType1: "F",
      direction1: "North",
      solution: "Plan I",
      workType: "Transport",
      gateIn: "Gate 17",
      gateOut: "Gate 18",
      feType: "F",
      cargoWeight: 30000,
      pod: "POD9",
      departureDate: "2024-11-05",
      driverName: "Tom Green",
      fromBlock: "Block I",
      fromBay: "Bay 9",
      fromRow: "Row 11",
      fromArea: "Area 13",
      fromTier: "Tier 2",
      bridge: "Bridge 9",
      tractor: "Tractor I",
      direction: "East",
      pol: "POL9",
    },
    {
      ChangeID: 10,
      containerNumber: "C010",
      orderNumber: "O010",
      operator: "Operator J",
      isoSize: "ISO45",
      feType1: "E",
      direction1: "East",
      solution: "Plan J",
      workType: "Maintenance",
      gateIn: "Gate 19",
      gateOut: "Gate 20",
      feType: "E",
      cargoWeight: 28000,
      pod: "POD10",
      departureDate: "2024-11-06",
      driverName: "Rachel Adams",
      fromBlock: "Block J",
      fromBay: "Bay 10",
      fromRow: "Row 12",
      fromArea: "Area 14",
      fromTier: "Tier 3",
      bridge: "Bridge 10",
      tractor: "Tractor J",
      direction: "West",
      pol: "POL10",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("VesselOperationChange");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "orderNumber", headerName: t("orderNumber"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType1", headerName: t("feType"), editable: true },
      { field: "direction1", headerName: t("direction"), editable: true },
      { field: "solution", headerName: t("solution"), editable: true },
      { field: "workType", headerName: t("workType"), editable: true },
      { field: "gateIn", headerName: t("gateIn"), editable: true },
      { field: "gateOut", headerName: t("gateOut"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "pod", headerName: t("pod"), editable: true },
      {
        field: "departureDate",
        headerName: t("departureDate"),
        editable: true,
      },
      { field: "driverName", headerName: t("driverName"), editable: true },
      { field: "fromBlock", headerName: t("fromBlock"), editable: true },
      { field: "fromBay", headerName: t("fromBay"), editable: true },
      { field: "fromRow", headerName: t("fromRow"), editable: true },
      { field: "fromArea", headerName: t("fromArea"), editable: true },
      { field: "fromTier", headerName: t("fromTier"), editable: true },
      { field: "bridge", headerName: t("bridge"), editable: true },
      { field: "tractor", headerName: t("tractor"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "pol", headerName: t("pol"), editable: true },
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
        (row) => row.containerNumber === event.data.containerNumber
      );
      if (existingRow) {
        return prev.map((row) =>
          row.containerNumber === event.data.containerNumber
            ? { ...event.data }
            : row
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
      const newRows: VesselOperationChange[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          containerNumber: "",
          orderNumber: "",
          operator: "",
          isoSize: "",
          feType1: "",
          direction1: "",
          solution: "",
          workType: "",
          gateIn: "",
          gateOut: "",
          feType: "",
          cargoWeight: 0,
          pod: "",
          departureDate: "",
          driverName: "",
          fromBlock: "",
          fromBay: "",
          fromRow: "",
          fromArea: "",
          fromTier: "",
          bridge: "",
          tractor: "",
          direction: "",
          pol: "",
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
      {/* Modal */}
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
      {/* Content */}
      <LayoutContent
        layoutType={3}
        content1={
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            className=""
          >
            {/* Input */}
            <Row gutter={12} align="middle">
              <Col className="gutter-row" span={1.2}>
                <div className="">{t("filterData")}</div>
              </Col>
              <Col className="gutter-row" span={5}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={0.4}>
                <Divider
                  type="vertical"
                  style={{
                    height: "36px",
                  }}
                />
              </Col>
              <Col className="gutter-row" span={6}>
                <CdatePicker
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("fromday")}`}
                />
              </Col>
              <Col className="gutter-row" span={6}>
                <CdatePicker
                  style={{ width: "100%", height: "36px" }}
                  placeholder={t("today")}
                />
              </Col>
              <Col className="gutter-row" span={0.4}>
                <Divider
                  type="vertical"
                  style={{
                    height: "36px",
                  }}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <CInputLabel label={t("contnumber")} />
              </Col>
            </Row>

            {/* Check box */}
            <Row
              gutter={12}
              align="middle"
              style={{ display: "flex", gap: "12px" }}
            >
              <Col className="gutter-row" span={1}>
                <div className="">{t("job")}</div>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.allChecked}
                  onChange={(e) => handleCheckAll(e.target.checked)}
                >
                  *
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.liftToGate}
                  onChange={(e) => handleCheck("liftToGate", e.target.checked)}
                >
                  {t("liftToGate")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.lowerFromGate}
                  onChange={(e) =>
                    handleCheck("lowerFromGate", e.target.checked)
                  }
                >
                  {t("lowerFromGate")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.loadCargo}
                  onChange={(e) => handleCheck("loadCargo", e.target.checked)}
                >
                  {t("loadCargo")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.unloadCargo}
                  onChange={(e) => handleCheck("unloadCargo", e.target.checked)}
                >
                  {t("unloadCargo")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={5}>
                <CcheckBox
                  checked={checkState.directDelivery}
                  onChange={(e) =>
                    handleCheck("directDelivery", e.target.checked)
                  }
                >
                  {t("directDelivery")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={1}>
                <Button
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "17px",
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
          </div>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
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
              maxRowsVisible={15}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default VesselOperationChange;
