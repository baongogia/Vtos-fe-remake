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
import { Modal, InputNumber, message, Form, Button, Radio } from "antd";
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

// Định nghĩa interface Reconcile
export interface Reconcile {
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
  dischargePort: string;
  destinationPort: string;
  direction: string;
  gnMethod: string;
  plan: string;
  cargoType: string;
  domesticOrForeign: string;
  class: string;
  union: string;
  temperature: number;
  transitPort: string;
}

const Reconcile: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Reconcile[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<Reconcile[]>([
    {
      Masid: 1,
      quantity: 100,
      blNumber: "BL001",
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 20000,
      vgm: 21000,
      category: "General",
      sealNumber: "SN001",
      secondarySealNumber: "SSN001",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      direction: "North",
      gnMethod: "Air",
      plan: "Plan A",
      cargoType: "Hazardous",
      domesticOrForeign: "Domestic",
      class: "Class 1",
      union: "Union A",
      temperature: -5,
      transitPort: "Port D",
    },
    {
      Masid: 2,
      quantity: 200,
      blNumber: "BL002",
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 15000,
      vgm: 15200,
      category: "Frozen",
      sealNumber: "SN002",
      secondarySealNumber: "SSN002",
      portOfLoading: "Port E",
      dischargePort: "Port F",
      destinationPort: "Port G",
      direction: "South",
      gnMethod: "Sea",
      plan: "Plan B",
      cargoType: "Perishable",
      domesticOrForeign: "Foreign",
      class: "Class 2",
      union: "Union B",
      temperature: -10,
      transitPort: "Port H",
    },
    {
      Masid: 3,
      quantity: 50,
      blNumber: "BL003",
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 10000,
      vgm: 10500,
      category: "General",
      sealNumber: "SN003",
      secondarySealNumber: "SSN003",
      portOfLoading: "Port I",
      dischargePort: "Port J",
      destinationPort: "Port K",
      direction: "East",
      gnMethod: "Land",
      plan: "Plan C",
      cargoType: "General Cargo",
      domesticOrForeign: "Domestic",
      class: "Class 3",
      union: "Union C",
      temperature: 0,
      transitPort: "Port L",
    },
    {
      Masid: 4,
      quantity: 75,
      blNumber: "BL004",
      containerNumber: "C004",
      operator: "Operator D",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 18000,
      vgm: 18500,
      category: "Frozen",
      sealNumber: "SN004",
      secondarySealNumber: "SSN004",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      direction: "West",
      gnMethod: "Air",
      plan: "Plan D",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 4",
      union: "Union D",
      temperature: -20,
      transitPort: "Port P",
    },
    {
      Masid: 5,
      quantity: 120,
      blNumber: "BL005",
      containerNumber: "C005",
      operator: "Operator E",
      size: "20ft",
      isoSize: "ISO20",
      feType: "F",
      cargoWeight: 22000,
      vgm: 22500,
      category: "General",
      sealNumber: "SN005",
      secondarySealNumber: "SSN005",
      portOfLoading: "Port Q",
      dischargePort: "Port R",
      destinationPort: "Port S",
      direction: "North",
      gnMethod: "Sea",
      plan: "Plan E",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      class: "Class 5",
      union: "Union E",
      temperature: -15,
      transitPort: "Port T",
    },
    {
      Masid: 6,
      quantity: 80,
      blNumber: "BL006",
      containerNumber: "C006",
      operator: "Operator F",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 14000,
      vgm: 14200,
      category: "Frozen",
      sealNumber: "SN006",
      secondarySealNumber: "SSN006",
      portOfLoading: "Port U",
      dischargePort: "Port V",
      destinationPort: "Port W",
      direction: "South",
      gnMethod: "Land",
      plan: "Plan F",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 6",
      union: "Union F",
      temperature: -8,
      transitPort: "Port X",
    },
    {
      Masid: 7,
      quantity: 110,
      blNumber: "BL007",
      containerNumber: "C007",
      operator: "Operator G",
      size: "20ft",
      isoSize: "ISO20",
      feType: "F",
      cargoWeight: 17000,
      vgm: 17500,
      category: "General",
      sealNumber: "SN007",
      secondarySealNumber: "SSN007",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      direction: "East",
      gnMethod: "Air",
      plan: "Plan G",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      class: "Class 7",
      union: "Union G",
      temperature: 5,
      transitPort: "Port AB",
    },
    {
      Masid: 8,
      quantity: 90,
      blNumber: "BL008",
      containerNumber: "C008",
      operator: "Operator H",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 16000,
      vgm: 16500,
      category: "Frozen",
      sealNumber: "SN008",
      secondarySealNumber: "SSN008",
      portOfLoading: "Port AC",
      dischargePort: "Port AD",
      destinationPort: "Port AE",
      direction: "West",
      gnMethod: "Sea",
      plan: "Plan H",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 8",
      union: "Union H",
      temperature: -12,
      transitPort: "Port AF",
    },
    {
      Masid: 9,
      quantity: 60,
      blNumber: "BL009",
      containerNumber: "C009",
      operator: "Operator I",
      size: "20ft",
      isoSize: "ISO20",
      feType: "F",
      cargoWeight: 13000,
      vgm: 13500,
      category: "General",
      sealNumber: "SN009",
      secondarySealNumber: "SSN009",
      portOfLoading: "Port AG",
      dischargePort: "Port AH",
      destinationPort: "Port AI",
      direction: "North",
      gnMethod: "Land",
      plan: "Plan I",
      cargoType: "Perishable",
      domesticOrForeign: "Domestic",
      class: "Class 9",
      union: "Union I",
      temperature: 2,
      transitPort: "Port AJ",
    },
    {
      Masid: 10,
      quantity: 130,
      blNumber: "BL010",
      containerNumber: "C010",
      operator: "Operator J",
      size: "40ft",
      isoSize: "ISO40",
      feType: "E",
      cargoWeight: 24000,
      vgm: 24500,
      category: "Frozen",
      sealNumber: "SN010",
      secondarySealNumber: "SSN010",
      portOfLoading: "Port AK",
      dischargePort: "Port AL",
      destinationPort: "Port AM",
      direction: "South",
      gnMethod: "Air",
      plan: "Plan J",
      cargoType: "Hazardous",
      domesticOrForeign: "Foreign",
      class: "Class 10",
      union: "Union J",
      temperature: -7,
      transitPort: "Port AN",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("Reconcile");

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
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "gnMethod", headerName: t("gnMethod"), editable: true },
      { field: "plan", headerName: t("plan"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "union", headerName: t("union"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "transitPort", headerName: t("transitPort"), editable: true },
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
      const newRows: Reconcile[] = [];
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
          dischargePort: "",
          destinationPort: "",
          direction: "",
          gnMethod: "",
          plan: "",
          cargoType: "",
          domesticOrForeign: "",
          class: "",
          union: "",
          temperature: 0,
          transitPort: "",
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
          <Form
            style={{ display: "flex", alignItems: "center" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 1 }}>
              <InputShip />
            </Form.Item>

            <div>
              <Form.Item
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "20px",
                }}
              >
                <Radio.Group
                  style={{ display: "flex", gap: "12px", alignItems: "center" }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Radio value={1}>{t("all")}</Radio>
                    <Radio value={4}>{t("all")}</Radio>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Radio value={2}>{t("fit")}</Radio>
                    <Radio value={5}>Manifest</Radio>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <Radio value={3}>{t("nofit")}</Radio>
                    <Radio value={6}>SBP</Radio>
                  </div>
                </Radio.Group>
              </Form.Item>
            </div>

            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("operator")}`}
              />
            </Form.Item>
            <Form.Item style={{ flexGrow: 1 }}>
              <Cselect
                style={{ width: "100%", height: "36px" }}
                placeholder={`${t("full/empty")}`}
              />
            </Form.Item>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "white",
                marginRight: "8px",
                color: "#EFB008",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
            </Button>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "24px",
                border: "1px solid #5DC9EF",
                borderRadius: "4px",
                fontWeight: "bold",
                backgroundColor: "#5DC9EF",
                color: "white",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {t("checkall")}
            </Button>
          </Form>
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
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default Reconcile;
