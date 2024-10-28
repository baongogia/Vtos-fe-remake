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
import Cselect from "@/components/basicUI/Cselect";

// Định nghĩa interface GateOperationChange
export interface GateOperationChange {
  ChangeID: number; // ID
  containerNumber: string; // Số Container
  operator: string; // Hãng khai thác
  isoSize: string; // Kích cỡ Iso
  feType: string; // F/E (Full/Empty)
  direction: string; // Hướng
  cargoType: string; // Loại hàng
  domesticOrForeign: string; // Hàng nội/ngoại
  jobType: string; // Loại CV (Loại công việc)
  team: string; // Nhóm
  equipment: string; // Thiết bị
  tractor: string; // Xe đầu kéo
  forklift: string; // Xe nâng
  notes?: string; // Ghi chú (optional)
  sealNumber: string; // Số niêm chì
  sealNumber1: string; // Số niêm chì 1
  sealNumber2?: string; // Số niêm chì 2 (optional)
  position: string; // Vị trí
  jobStatus: string; // Tình trạng CV
  loadingPort: string; // Cảng xếp
  dischargePort: string; // Cảng dỡ
  destinationPort: string; // Cảng đích
  plan: string; // Phương án
  deliveryMethod: string; // Phương thức
  exitPlan: string; // Phương án ra
  exitMethod: string; // Phương thức ra
  workerTeam: string; // Tổ đội công nhân
  employee: string; // Nhân viên
}

const GateOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<GateOperationChange[]>([]); // Track các dòng đã được chỉnh sửa
  const [checkState, setCheckState] = useState({
    allChecked: false,
    unloadShip: false,
    loadShip: false,
    unloadTransshipment: false,
    loadTransshipment: false,
  });

  // Hàm để cập nhật trạng thái của tất cả checkbox
  const handleCheckAll = (checked: boolean) => {
    setCheckState({
      allChecked: checked,
      unloadShip: checked,
      loadShip: checked,
      unloadTransshipment: checked,
      loadTransshipment: checked,
    });
  };

  // Hàm để cập nhật từng checkbox riêng lẻ
  const handleCheck = (field: string, checked: boolean) => {
    const newCheckState = { ...checkState, [field]: checked };
    newCheckState.allChecked =
      newCheckState.unloadShip &&
      newCheckState.loadShip &&
      newCheckState.unloadTransshipment &&
      newCheckState.loadTransshipment;
    setCheckState(newCheckState);
  };

  const [rowData, setRowData] = useState<GateOperationChange[]>([
    {
      ChangeID: 1,
      containerNumber: "C001",
      operator: "Operator A",
      isoSize: "20ft",
      feType: "F",
      direction: "North",
      cargoType: "General",
      domesticOrForeign: "Domestic",
      jobType: "Loading",
      team: "Team A",
      equipment: "Equipment 1",
      tractor: "Tractor A",
      forklift: "Forklift A",
      notes: "Handle with care",
      sealNumber: "SN001",
      sealNumber1: "SN101",
      sealNumber2: "SN201",
      position: "Position 1",
      jobStatus: "Completed",
      loadingPort: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      plan: "Plan A",
      deliveryMethod: "Direct",
      exitPlan: "Exit Plan A",
      exitMethod: "Method A",
      workerTeam: "Worker Team A",
      employee: "Employee A",
    },
    {
      ChangeID: 2,
      containerNumber: "C002",
      operator: "Operator B",
      isoSize: "40ft",
      feType: "E",
      direction: "South",
      cargoType: "Perishable",
      domesticOrForeign: "Foreign",
      jobType: "Unloading",
      team: "Team B",
      equipment: "Equipment 2",
      tractor: "Tractor B",
      forklift: "Forklift B",
      notes: "Refrigeration required",
      sealNumber: "SN002",
      sealNumber1: "SN102",
      position: "Position 2",
      jobStatus: "In Progress",
      loadingPort: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      plan: "Plan B",
      deliveryMethod: "Indirect",
      exitPlan: "Exit Plan B",
      exitMethod: "Method B",
      workerTeam: "Worker Team B",
      employee: "Employee B",
    },
    {
      ChangeID: 3,
      containerNumber: "C003",
      operator: "Operator C",
      isoSize: "45ft",
      feType: "F",
      direction: "East",
      cargoType: "Hazardous",
      domesticOrForeign: "Domestic",
      jobType: "Transport",
      team: "Team C",
      equipment: "Equipment 3",
      tractor: "Tractor C",
      forklift: "Forklift C",
      sealNumber: "SN003",
      sealNumber1: "SN103",
      position: "Position 3",
      jobStatus: "Pending",
      loadingPort: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      plan: "Plan C",
      deliveryMethod: "Express",
      exitPlan: "Exit Plan C",
      exitMethod: "Method C",
      workerTeam: "Worker Team C",
      employee: "Employee C",
    },
    {
      ChangeID: 4,
      containerNumber: "C004",
      operator: "Operator D",
      isoSize: "20ft",
      feType: "E",
      direction: "West",
      cargoType: "General",
      domesticOrForeign: "Foreign",
      jobType: "Storage",
      team: "Team D",
      equipment: "Equipment 4",
      tractor: "Tractor D",
      forklift: "Forklift D",
      notes: "Special handling",
      sealNumber: "SN004",
      sealNumber1: "SN104",
      sealNumber2: "SN204",
      position: "Position 4",
      jobStatus: "In Progress",
      loadingPort: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      plan: "Plan D",
      deliveryMethod: "Direct",
      exitPlan: "Exit Plan D",
      exitMethod: "Method D",
      workerTeam: "Worker Team D",
      employee: "Employee D",
    },
    {
      ChangeID: 5,
      containerNumber: "C005",
      operator: "Operator E",
      isoSize: "40ft",
      feType: "F",
      direction: "North",
      cargoType: "Oversized",
      domesticOrForeign: "Domestic",
      jobType: "Loading",
      team: "Team E",
      equipment: "Equipment 5",
      tractor: "Tractor E",
      forklift: "Forklift E",
      sealNumber: "SN005",
      sealNumber1: "SN105",
      position: "Position 5",
      jobStatus: "Completed",
      loadingPort: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      plan: "Plan E",
      deliveryMethod: "Standard",
      exitPlan: "Exit Plan E",
      exitMethod: "Method E",
      workerTeam: "Worker Team E",
      employee: "Employee E",
    },
    {
      ChangeID: 6,
      containerNumber: "C006",
      operator: "Operator F",
      isoSize: "45ft",
      feType: "E",
      direction: "South",
      cargoType: "Fragile",
      domesticOrForeign: "Foreign",
      jobType: "Unloading",
      team: "Team F",
      equipment: "Equipment 6",
      tractor: "Tractor F",
      forklift: "Forklift F",
      notes: "Handle with care",
      sealNumber: "SN006",
      sealNumber1: "SN106",
      sealNumber2: "SN206",
      position: "Position 6",
      jobStatus: "In Progress",
      loadingPort: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      plan: "Plan F",
      deliveryMethod: "Indirect",
      exitPlan: "Exit Plan F",
      exitMethod: "Method F",
      workerTeam: "Worker Team F",
      employee: "Employee F",
    },
    {
      ChangeID: 7,
      containerNumber: "C007",
      operator: "Operator G",
      isoSize: "20ft",
      feType: "F",
      direction: "East",
      cargoType: "General",
      domesticOrForeign: "Domestic",
      jobType: "Storage",
      team: "Team G",
      equipment: "Equipment 7",
      tractor: "Tractor G",
      forklift: "Forklift G",
      sealNumber: "SN007",
      sealNumber1: "SN107",
      position: "Position 7",
      jobStatus: "Pending",
      loadingPort: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      plan: "Plan G",
      deliveryMethod: "Direct",
      exitPlan: "Exit Plan G",
      exitMethod: "Method G",
      workerTeam: "Worker Team G",
      employee: "Employee G",
    },
    {
      ChangeID: 8,
      containerNumber: "C008",
      operator: "Operator H",
      isoSize: "40ft",
      feType: "E",
      direction: "West",
      cargoType: "Oversized",
      domesticOrForeign: "Foreign",
      jobType: "Maintenance",
      team: "Team H",
      equipment: "Equipment 8",
      tractor: "Tractor H",
      forklift: "Forklift H",
      sealNumber: "SN008",
      sealNumber1: "SN108",
      sealNumber2: "SN208",
      position: "Position 8",
      jobStatus: "Completed",
      loadingPort: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      plan: "Plan H",
      deliveryMethod: "Express",
      exitPlan: "Exit Plan H",
      exitMethod: "Method H",
      workerTeam: "Worker Team H",
      employee: "Employee H",
    },
    {
      ChangeID: 9,
      containerNumber: "C009",
      operator: "Operator I",
      isoSize: "45ft",
      feType: "F",
      direction: "North",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      jobType: "Transport",
      team: "Team I",
      equipment: "Equipment 9",
      tractor: "Tractor I",
      forklift: "Forklift I",
      sealNumber: "SN009",
      sealNumber1: "SN109",
      position: "Position 9",
      jobStatus: "In Progress",
      loadingPort: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      plan: "Plan I",
      deliveryMethod: "Standard",
      exitPlan: "Exit Plan I",
      exitMethod: "Method I",
      workerTeam: "Worker Team I",
      employee: "Employee I",
    },
    {
      ChangeID: 10,
      containerNumber: "C010",
      operator: "Operator J",
      isoSize: "20ft",
      feType: "E",
      direction: "South",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      jobType: "Loading",
      team: "Team J",
      equipment: "Equipment 10",
      tractor: "Tractor J",
      forklift: "Forklift J",
      sealNumber: "SN010",
      sealNumber1: "SN110",
      sealNumber2: "SN210",
      position: "Position 10",
      jobStatus: "Pending",
      loadingPort: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      plan: "Plan J",
      deliveryMethod: "Direct",
      exitPlan: "Exit Plan J",
      exitMethod: "Method J",
      workerTeam: "Worker Team J",
      employee: "Employee J",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("GateOperationChange");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "jobType", headerName: t("jobType"), editable: true },
      { field: "team", headerName: t("team"), editable: true },
      { field: "equipment", headerName: t("equipment"), editable: true },
      { field: "tractor", headerName: t("tractor"), editable: true },
      { field: "forklift", headerName: t("forklift"), editable: true },
      { field: "notes", headerName: t("notes"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      { field: "position", headerName: t("position"), editable: true },
      { field: "jobStatus", headerName: t("jobStatus"), editable: true },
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
      { field: "plan", headerName: t("plan"), editable: true },
      {
        field: "deliveryMethod",
        headerName: t("deliveryMethod"),
        editable: true,
      },
      { field: "exitPlan", headerName: t("exitPlan"), editable: true },
      { field: "exitMethod", headerName: t("exitMethod"), editable: true },
      { field: "workerTeam", headerName: t("workerTeam"), editable: true },
      { field: "employee", headerName: t("employee"), editable: true },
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
      const newRows: GateOperationChange[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          containerNumber: "",
          operator: "",
          isoSize: "",
          feType: "",
          direction: "",
          cargoType: "",
          domesticOrForeign: "",
          jobType: "",
          team: "",
          equipment: "",
          tractor: "",
          forklift: "",
          notes: "",
          sealNumber: "",
          sealNumber1: "",
          sealNumber2: "",
          position: "",
          jobStatus: "",
          loadingPort: "",
          dischargePort: "",
          destinationPort: "",
          plan: "",
          deliveryMethod: "",
          exitPlan: "",
          exitMethod: "",
          workerTeam: "",
          employee: "",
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
              <Col className="gutter-row" span={1.5}>
                <div className="">{t("filterData")}</div>
              </Col>
              <Col className="gutter-row" span={5}>
                <InputShip />
              </Col>
              <Col className="gutter-row" span={0.5}>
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
              <Col className="gutter-row" span={0.5}>
                <Divider
                  type="vertical"
                  style={{
                    height: "36px",
                  }}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <CInputLabel label={t("contnumber")} />
                {/* <Cselect
                  style={{ width: "103%", height: "36px" }}
                  placeholder={t("contnumber")}
                /> */}
              </Col>
            </Row>

            <Row gutter={12} align="middle">
              <Col className="gutter-row" span={5}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("operator")}`}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={"F/E"}
                />
              </Col>
              <Col className="gutter-row" span={4}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={`${t("size")}`}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={t("jobStatus")}
                />
              </Col>
              <Col className="gutter-row" span={5}>
                <Cselect
                  style={{ width: "100%", height: "36px" }}
                  placeholder={t("group")}
                />
              </Col>
            </Row>

            {/* Check box */}
            <Row
              gutter={12}
              align="middle"
              style={{ display: "flex", gap: "12px", alignItems: "center" }}
            >
              <Col className="gutter-row" span={1}>
                <div className="">{t("job")}</div>
              </Col>
              <Col className="gutter-row" span={4}>
                <CcheckBox
                  checked={checkState.allChecked}
                  onChange={(e) => handleCheckAll(e.target.checked)}
                >
                  *
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.unloadShip}
                  onChange={(e) => handleCheck("unloadShip", e.target.checked)}
                >
                  {t("unloadShip")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.loadShip}
                  onChange={(e) => handleCheck("loadShip", e.target.checked)}
                >
                  {t("loadShip")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={3}>
                <CcheckBox
                  checked={checkState.unloadTransshipment}
                  onChange={(e) =>
                    handleCheck("unloadTransshipment", e.target.checked)
                  }
                >
                  {t("unloadTransshipment")}
                </CcheckBox>
              </Col>
              <Col className="gutter-row" span={7}>
                <CcheckBox
                  checked={checkState.loadTransshipment}
                  onChange={(e) =>
                    handleCheck("loadTransshipment", e.target.checked)
                  }
                >
                  {t("loadTransshipment")}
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
                    marginLeft: "24px",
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

export default GateOperationChange;
