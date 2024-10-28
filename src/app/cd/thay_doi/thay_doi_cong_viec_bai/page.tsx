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

// Định nghĩa interface YardOperationChange
export interface YardOperationChange {
  ChangeID: number; // ID
  vesselYearVoyage: string; // Tàu / Năm / Chuyến
  containerNumber: string; // Số container
  operator: string; // Hãng khai thác
  isoSize: string; // Kích cỡ Iso
  feType: string; // F/E
  direction: string; // Hướng
  jobType: string; // Loại công việc
  jobStatus: string; // Trạng thái công việc
  completionDate: Date; // Ngày hoàn tất
  terminal: string; // Cầu tàu
  yard: string; // Cầu bãi
  yardTruck: string; // Xe kéo
  orderNumber: string; // Số lệnh
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  solution: string; // Phương án
  deliveryMethod: string; // PTGN
  paymentMethod: string; // HTTT
  billCheck: boolean; // Bill check
  customerType: string; // Loại KH
  orderCode: string; // Mã ĐTTT
  block: string; // Block
  bay: string; // Bay
  row: string; // Row
  tier: string; // Tier
  area: string; // Area
  forkliftDriver: string; // Tài xế xe nâng
}

const YardOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<YardOperationChange[]>([]); // Track các dòng đã được chỉnh sửa

  // Trạng thái checkbox
  const [checkState, setCheckState] = useState({
    allChecked: false,
    lowerFromShip: false,
    lowerToYard: false,
    yardExit: false,
    liftForShipExport: false,
    lowerForTransshipment: false,
    liftForTransshipment: false,
    singleTransshipment: false,
  });

  // Cập nhật trạng thái checkbox `'*'`
  const handleCheckAll = (checked: boolean) => {
    setCheckState({
      allChecked: checked,
      lowerFromShip: checked,
      lowerToYard: checked,
      yardExit: checked,
      liftForShipExport: checked,
      lowerForTransshipment: checked,
      liftForTransshipment: checked,
      singleTransshipment: checked,
    });
  };

  // Cập nhật từng checkbox riêng lẻ
  const handleCheck = (field: string, checked: boolean) => {
    const newCheckState = { ...checkState, [field]: checked };
    newCheckState.allChecked = Object.values(newCheckState).every(Boolean);
    setCheckState(newCheckState);
  };

  const [rowData, setRowData] = useState<YardOperationChange[]>([
    {
      ChangeID: 1,
      vesselYearVoyage: "Vessel001/2024/01",
      containerNumber: "C001",
      operator: "Operator A",
      isoSize: "20ft",
      feType: "F",
      direction: "Import",
      jobType: "Loading",
      jobStatus: "Completed",
      completionDate: new Date("2024-01-10"),
      terminal: "Terminal A",
      yard: "Yard 1",
      yardTruck: "Truck A",
      orderNumber: "O001",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      solution: "Solution 1",
      deliveryMethod: "Direct",
      paymentMethod: "Credit",
      billCheck: true,
      customerType: "Type A",
      orderCode: "DTTT001",
      block: "Block 1",
      bay: "Bay 1",
      row: "Row 1",
      tier: "Tier 1",
      area: "Area 1",
      forkliftDriver: "Driver A",
    },
    {
      ChangeID: 2,
      vesselYearVoyage: "Vessel002/2024/02",
      containerNumber: "C002",
      operator: "Operator B",
      isoSize: "40ft",
      feType: "E",
      direction: "Export",
      jobType: "Unloading",
      jobStatus: "In Progress",
      completionDate: new Date("2024-01-15"),
      terminal: "Terminal B",
      yard: "Yard 2",
      yardTruck: "Truck B",
      orderNumber: "O002",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      solution: "Solution 2",
      deliveryMethod: "Indirect",
      paymentMethod: "Cash",
      billCheck: false,
      customerType: "Type B",
      orderCode: "DTTT002",
      block: "Block 2",
      bay: "Bay 2",
      row: "Row 2",
      tier: "Tier 2",
      area: "Area 2",
      forkliftDriver: "Driver B",
    },
    {
      ChangeID: 3,
      vesselYearVoyage: "Vessel003/2024/03",
      containerNumber: "C003",
      operator: "Operator C",
      isoSize: "45ft",
      feType: "F",
      direction: "Import",
      jobType: "Loading",
      jobStatus: "Pending",
      completionDate: new Date("2024-01-20"),
      terminal: "Terminal C",
      yard: "Yard 3",
      yardTruck: "Truck C",
      orderNumber: "O003",
      loadingPort: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      solution: "Solution 3",
      deliveryMethod: "Express",
      paymentMethod: "Credit",
      billCheck: true,
      customerType: "Type C",
      orderCode: "DTTT003",
      block: "Block 3",
      bay: "Bay 3",
      row: "Row 3",
      tier: "Tier 3",
      area: "Area 3",
      forkliftDriver: "Driver C",
    },
    {
      ChangeID: 4,
      vesselYearVoyage: "Vessel004/2024/04",
      containerNumber: "C004",
      operator: "Operator D",
      isoSize: "20ft",
      feType: "E",
      direction: "Export",
      jobType: "Unloading",
      jobStatus: "Completed",
      completionDate: new Date("2024-01-25"),
      terminal: "Terminal D",
      yard: "Yard 4",
      yardTruck: "Truck D",
      orderNumber: "O004",
      loadingPort: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      solution: "Solution 4",
      deliveryMethod: "Standard",
      paymentMethod: "Cash",
      billCheck: false,
      customerType: "Type D",
      orderCode: "DTTT004",
      block: "Block 4",
      bay: "Bay 4",
      row: "Row 4",
      tier: "Tier 4",
      area: "Area 4",
      forkliftDriver: "Driver D",
    },
    {
      ChangeID: 5,
      vesselYearVoyage: "Vessel005/2024/05",
      containerNumber: "C005",
      operator: "Operator E",
      isoSize: "40ft",
      feType: "F",
      direction: "Import",
      jobType: "Loading",
      jobStatus: "In Progress",
      completionDate: new Date("2024-01-30"),
      terminal: "Terminal E",
      yard: "Yard 5",
      yardTruck: "Truck E",
      orderNumber: "O005",
      loadingPort: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      solution: "Solution 5",
      deliveryMethod: "Direct",
      paymentMethod: "Credit",
      billCheck: true,
      customerType: "Type E",
      orderCode: "DTTT005",
      block: "Block 5",
      bay: "Bay 5",
      row: "Row 5",
      tier: "Tier 5",
      area: "Area 5",
      forkliftDriver: "Driver E",
    },
    {
      ChangeID: 6,
      vesselYearVoyage: "Vessel006/2024/06",
      containerNumber: "C006",
      operator: "Operator F",
      isoSize: "45ft",
      feType: "E",
      direction: "Export",
      jobType: "Unloading",
      jobStatus: "Completed",
      completionDate: new Date("2024-02-01"),
      terminal: "Terminal F",
      yard: "Yard 6",
      yardTruck: "Truck F",
      orderNumber: "O006",
      loadingPort: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      solution: "Solution 6",
      deliveryMethod: "Standard",
      paymentMethod: "Credit",
      billCheck: true,
      customerType: "Type F",
      orderCode: "DTTT006",
      block: "Block 6",
      bay: "Bay 6",
      row: "Row 6",
      tier: "Tier 6",
      area: "Area 6",
      forkliftDriver: "Driver F",
    },
    {
      ChangeID: 7,
      vesselYearVoyage: "Vessel007/2024/07",
      containerNumber: "C007",
      operator: "Operator G",
      isoSize: "20ft",
      feType: "F",
      direction: "Import",
      jobType: "Loading",
      jobStatus: "In Progress",
      completionDate: new Date("2024-02-05"),
      terminal: "Terminal G",
      yard: "Yard 7",
      yardTruck: "Truck G",
      orderNumber: "O007",
      loadingPort: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      solution: "Solution 7",
      deliveryMethod: "Express",
      paymentMethod: "Cash",
      billCheck: false,
      customerType: "Type G",
      orderCode: "DTTT007",
      block: "Block 7",
      bay: "Bay 7",
      row: "Row 7",
      tier: "Tier 7",
      area: "Area 7",
      forkliftDriver: "Driver G",
    },
    {
      ChangeID: 8,
      vesselYearVoyage: "Vessel008/2024/08",
      containerNumber: "C008",
      operator: "Operator H",
      isoSize: "40ft",
      feType: "E",
      direction: "Export",
      jobType: "Unloading",
      jobStatus: "Pending",
      completionDate: new Date("2024-02-10"),
      terminal: "Terminal H",
      yard: "Yard 8",
      yardTruck: "Truck H",
      orderNumber: "O008",
      loadingPort: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      solution: "Solution 8",
      deliveryMethod: "Direct",
      paymentMethod: "Credit",
      billCheck: true,
      customerType: "Type H",
      orderCode: "DTTT008",
      block: "Block 8",
      bay: "Bay 8",
      row: "Row 8",
      tier: "Tier 8",
      area: "Area 8",
      forkliftDriver: "Driver H",
    },
    {
      ChangeID: 9,
      vesselYearVoyage: "Vessel009/2024/09",
      containerNumber: "C009",
      operator: "Operator I",
      isoSize: "45ft",
      feType: "F",
      direction: "Import",
      jobType: "Loading",
      jobStatus: "Completed",
      completionDate: new Date("2024-02-15"),
      terminal: "Terminal I",
      yard: "Yard 9",
      yardTruck: "Truck I",
      orderNumber: "O009",
      loadingPort: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      solution: "Solution 9",
      deliveryMethod: "Indirect",
      paymentMethod: "Cash",
      billCheck: false,
      customerType: "Type I",
      orderCode: "DTTT009",
      block: "Block 9",
      bay: "Bay 9",
      row: "Row 9",
      tier: "Tier 9",
      area: "Area 9",
      forkliftDriver: "Driver I",
    },
    {
      ChangeID: 10,
      vesselYearVoyage: "Vessel010/2024/10",
      containerNumber: "C010",
      operator: "Operator J",
      isoSize: "20ft",
      feType: "E",
      direction: "Export",
      jobType: "Unloading",
      jobStatus: "In Progress",
      completionDate: new Date("2024-02-20"),
      terminal: "Terminal J",
      yard: "Yard 10",
      yardTruck: "Truck J",
      orderNumber: "O010",
      loadingPort: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      solution: "Solution 10",
      deliveryMethod: "Standard",
      paymentMethod: "Credit",
      billCheck: true,
      customerType: "Type J",
      orderCode: "DTTT010",
      block: "Block 10",
      bay: "Bay 10",
      row: "Row 10",
      tier: "Tier 10",
      area: "Area 10",
      forkliftDriver: "Driver J",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardOperationChange");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "vesselYearVoyage",
        headerName: t("vesselYearVoyage"),
        editable: true,
      },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "jobType", headerName: t("jobType"), editable: true },
      { field: "jobStatus", headerName: t("jobStatus"), editable: true },
      {
        field: "completionDate",
        headerName: t("completionDate"),
        editable: true,
      },
      { field: "terminal", headerName: t("terminal"), editable: true },
      { field: "yard", headerName: t("yard"), editable: true },
      { field: "yardTruck", headerName: t("yardTruck"), editable: true },
      { field: "orderNumber", headerName: t("orderNumber"), editable: true },
      { field: "loadingPort", headerName: t("loadingPort"), editable: true },
      {
        field: "dischargePort",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "destinationPort",
        headerName: t("destinationPort"),
        editable: true,
      },
      { field: "solution", headerName: t("solution"), editable: true },
      {
        field: "deliveryMethod",
        headerName: t("deliveryMethod"),
        editable: true,
      },
      {
        field: "paymentMethod",
        headerName: t("paymentMethod"),
        editable: true,
      },
      { field: "billCheck", headerName: t("billCheck"), editable: true },
      { field: "customerType", headerName: t("customerType"), editable: true },
      { field: "orderCode", headerName: t("orderCode"), editable: true },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "area", headerName: t("area"), editable: true },
      {
        field: "forkliftDriver",
        headerName: t("forkliftDriver"),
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
      const newRows: YardOperationChange[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          vesselYearVoyage: "",
          containerNumber: "",
          operator: "",
          isoSize: "",
          feType: "",
          direction: "",
          jobType: "",
          jobStatus: "",
          completionDate: new Date(),
          terminal: "",
          yard: "",
          yardTruck: "",
          orderNumber: "",
          loadingPort: "",
          dischargePort: "",
          destinationPort: "",
          solution: "",
          deliveryMethod: "",
          paymentMethod: "",
          billCheck: false,
          customerType: "",
          orderCode: "",
          block: "",
          bay: "",
          row: "",
          tier: "",
          area: "",
          forkliftDriver: "",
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
            <Row gutter={12} align="middle">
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
              <Col className="gutter-row" span={2}>
                <CcheckBox
                  checked={checkState.lowerFromShip}
                  onChange={(e) =>
                    handleCheck("lowerFromShip", e.target.checked)
                  }
                >
                  {t("lowerFromShip")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={2}>
                <CcheckBox
                  checked={checkState.lowerToYard}
                  onChange={(e) => handleCheck("lowerToYard", e.target.checked)}
                >
                  {t("lowerToYard")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={2}>
                <CcheckBox
                  checked={checkState.yardExit}
                  onChange={(e) => handleCheck("yardExit", e.target.checked)}
                >
                  {t("yardExit")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.liftForShipExport}
                  onChange={(e) =>
                    handleCheck("liftForShipExport", e.target.checked)
                  }
                >
                  {t("liftForShipExport")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.lowerForTransshipment}
                  onChange={(e) =>
                    handleCheck("lowerForTransshipment", e.target.checked)
                  }
                >
                  {t("lowerForTransshipment")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.liftForTransshipment}
                  onChange={(e) =>
                    handleCheck("liftForTransshipment", e.target.checked)
                  }
                >
                  {t("liftForTransshipment")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.singleTransshipment}
                  onChange={(e) =>
                    handleCheck("singleTransshipment", e.target.checked)
                  }
                >
                  {t("singleTransshipment")}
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
                    marginLeft: "8px",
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

export default YardOperationChange;
