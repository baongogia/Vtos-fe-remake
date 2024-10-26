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
import { Modal, InputNumber, message, Form, Button } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// Định nghĩa interface TransitContainer
export interface TransitContainer {
  Masid: number;
  position: string;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  feType: string;
  sealNumber: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  owner: string;
  planCode: string;
  ptgn: string;
  cargoWeight: number;
  cargoType: string;
  oogTop: number;
  oogLeft: number;
  oogRight: number;
  oogBack: number;
  oogFront: number;
  shifting: string;
  newPosition: string;
  towingVehicle: string;
  block: string;
  bay: string;
  row: string;
  tier: string;
  region: string;
  tag: string;
  notes: string;
}

const TransitContainer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<TransitContainer[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<TransitContainer[]>([
    {
      Masid: 1,
      position: "A1",
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      sealNumber: "SN001",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      owner: "Owner A",
      planCode: "PC001",
      ptgn: "Method 1",
      cargoWeight: 20000,
      cargoType: "General Cargo",
      oogTop: 0.5,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0.1,
      oogFront: 0.4,
      shifting: "Shift A",
      newPosition: "B2",
      towingVehicle: "Truck A",
      block: "Block A",
      bay: "Bay 1",
      row: "Row 1",
      tier: "Tier 1",
      region: "Region A",
      tag: "Tag 001",
      notes: "Handle with care",
    },
    {
      Masid: 2,
      position: "A2",
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      sealNumber: "SN002",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      owner: "Owner B",
      planCode: "PC002",
      ptgn: "Method 2",
      cargoWeight: 10000,
      cargoType: "Perishable Goods",
      oogTop: 0,
      oogLeft: 0.1,
      oogRight: 0.2,
      oogBack: 0.3,
      oogFront: 0,
      shifting: "Shift B",
      newPosition: "B3",
      towingVehicle: "Truck B",
      block: "Block B",
      bay: "Bay 2",
      row: "Row 2",
      tier: "Tier 2",
      region: "Region B",
      tag: "Tag 002",
      notes: "Keep refrigerated",
    },
    {
      Masid: 3,
      position: "A3",
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      sealNumber: "SN003",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      owner: "Owner C",
      planCode: "PC003",
      ptgn: "Method 3",
      cargoWeight: 18000,
      cargoType: "Electronics",
      oogTop: 0.3,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0.4,
      oogFront: 0.2,
      shifting: "Shift C",
      newPosition: "B4",
      towingVehicle: "Truck C",
      block: "Block C",
      bay: "Bay 3",
      row: "Row 3",
      tier: "Tier 3",
      region: "Region C",
      tag: "Tag 003",
      notes: "Fragile goods",
    },
    {
      Masid: 4,
      position: "A4",
      containerNumber: "C004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      sealNumber: "SN004",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      owner: "Owner D",
      planCode: "PC004",
      ptgn: "Method 4",
      cargoWeight: 15000,
      cargoType: "Automotive Parts",
      oogTop: 0,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0,
      oogFront: 0.1,
      shifting: "Shift D",
      newPosition: "B5",
      towingVehicle: "Truck D",
      block: "Block D",
      bay: "Bay 4",
      row: "Row 4",
      tier: "Tier 4",
      region: "Region D",
      tag: "Tag 004",
      notes: "Handle with equipment",
    },
    {
      Masid: 5,
      position: "A5",
      containerNumber: "C005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      sealNumber: "SN005",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      owner: "Owner E",
      planCode: "PC005",
      ptgn: "Method 5",
      cargoWeight: 22000,
      cargoType: "Furniture",
      oogTop: 0.4,
      oogLeft: 0.3,
      oogRight: 0,
      oogBack: 0.2,
      oogFront: 0.1,
      shifting: "Shift E",
      newPosition: "B6",
      towingVehicle: "Truck E",
      block: "Block E",
      bay: "Bay 5",
      row: "Row 5",
      tier: "Tier 5",
      region: "Region E",
      tag: "Tag 005",
      notes: "Avoid moisture",
    },
    {
      Masid: 6,
      position: "A6",
      containerNumber: "C006",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      sealNumber: "SN006",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      owner: "Owner F",
      planCode: "PC006",
      ptgn: "Method 6",
      cargoWeight: 9000,
      cargoType: "Clothing",
      oogTop: 0,
      oogLeft: 0.1,
      oogRight: 0,
      oogBack: 0.3,
      oogFront: 0.2,
      shifting: "Shift F",
      newPosition: "B7",
      towingVehicle: "Truck F",
      block: "Block F",
      bay: "Bay 6",
      row: "Row 6",
      tier: "Tier 6",
      region: "Region F",
      tag: "Tag 006",
      notes: "Standard handling",
    },
    {
      Masid: 7,
      position: "A7",
      containerNumber: "C007",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      sealNumber: "SN007",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      owner: "Owner G",
      planCode: "PC007",
      ptgn: "Method 7",
      cargoWeight: 16000,
      cargoType: "Hazardous Materials",
      oogTop: 0.2,
      oogLeft: 0.4,
      oogRight: 0.1,
      oogBack: 0.3,
      oogFront: 0,
      shifting: "Shift G",
      newPosition: "B8",
      towingVehicle: "Truck G",
      block: "Block G",
      bay: "Bay 7",
      row: "Row 7",
      tier: "Tier 7",
      region: "Region G",
      tag: "Tag 007",
      notes: "Special handling",
    },
    {
      Masid: 8,
      position: "A8",
      containerNumber: "C008",
      operator: "Operator H",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      sealNumber: "SN008",
      portOfLoading: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      owner: "Owner H",
      planCode: "PC008",
      ptgn: "Method 8",
      cargoWeight: 12000,
      cargoType: "Agricultural Products",
      oogTop: 0.1,
      oogLeft: 0.3,
      oogRight: 0.2,
      oogBack: 0,
      oogFront: 0.4,
      shifting: "Shift H",
      newPosition: "B9",
      towingVehicle: "Truck H",
      block: "Block H",
      bay: "Bay 8",
      row: "Row 8",
      tier: "Tier 8",
      region: "Region H",
      tag: "Tag 008",
      notes: "Keep dry",
    },
    {
      Masid: 9,
      position: "A9",
      containerNumber: "C009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      sealNumber: "SN009",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      owner: "Owner I",
      planCode: "PC009",
      ptgn: "Method 9",
      cargoWeight: 14000,
      cargoType: "Machinery",
      oogTop: 0.4,
      oogLeft: 0.1,
      oogRight: 0.2,
      oogBack: 0.3,
      oogFront: 0,
      shifting: "Shift I",
      newPosition: "B10",
      towingVehicle: "Truck I",
      block: "Block I",
      bay: "Bay 9",
      row: "Row 9",
      tier: "Tier 9",
      region: "Region I",
      tag: "Tag 009",
      notes: "Handle carefully",
    },
    {
      Masid: 10,
      position: "A10",
      containerNumber: "C010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      sealNumber: "SN010",
      portOfLoading: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      owner: "Owner J",
      planCode: "PC010",
      ptgn: "Method 10",
      cargoWeight: 17000,
      cargoType: "Chemicals",
      oogTop: 0,
      oogLeft: 0.2,
      oogRight: 0.1,
      oogBack: 0.3,
      oogFront: 0.4,
      shifting: "Shift J",
      newPosition: "B11",
      towingVehicle: "Truck J",
      block: "Block J",
      bay: "Bay 10",
      row: "Row 10",
      tier: "Tier 10",
      region: "Region J",
      tag: "Tag 010",
      notes: "Hazardous material",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("TransitContainer");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "position", headerName: t("position"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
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
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "planCode", headerName: t("planCode"), editable: true },
      { field: "ptgn", headerName: t("ptgn"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "shifting", headerName: t("shifting"), editable: true },
      { field: "newPosition", headerName: t("newPosition"), editable: true },
      {
        field: "towingVehicle",
        headerName: t("towingVehicle"),
        editable: true,
      },
      { field: "block", headerName: "Block", editable: true },
      { field: "bay", headerName: "Bay", editable: true },
      { field: "row", headerName: "Row", editable: true },
      { field: "tier", headerName: "Tier", editable: true },
      { field: "region", headerName: t("region"), editable: true },
      { field: "tag", headerName: t("tag"), editable: true },
      { field: "notes", headerName: t("notes"), editable: true },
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
      const newRows: TransitContainer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          position: "",
          containerNumber: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          sealNumber: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          owner: "",
          planCode: "",
          ptgn: "",
          cargoWeight: 0,
          cargoType: "",
          oogTop: 0,
          oogLeft: 0,
          oogRight: 0,
          oogBack: 0,
          oogFront: 0,
          shifting: "",
          newPosition: "",
          towingVehicle: "",
          block: "",
          bay: "",
          row: "",
          tier: "",
          region: "",
          tag: "",
          notes: "",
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
            style={{ display: "flex", justifyContent: "space-between" }}
            layout="inline"
          >
            <Form.Item style={{ flexGrow: 0.15 }}>
              <InputShip />
            </Form.Item>

            <Button
              className="btn-query"
              type="default"
              style={{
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
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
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
                >
                  {t("print")}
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

export default TransitContainer;
