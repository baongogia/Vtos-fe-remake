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
import Cselect from "@/components/basicUI/Cselect";
import Cinput from "@/components/basicUI/Cinput";
import CcheckBox from "@/components/basicUI/CcheckBox";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// Định nghĩa interface ContainerListQuery
export interface ContainerListQuery {
  Masid: number;
  stt: number;
  status: string;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  feType: string;
  cargoWeight: number;
  vgm: number;
  weightGroup: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  owner: string;
  cargoType: string;
  cargoDescription: string;
  class: string;
  unno: string;
  temperature: number;
  notes: string;
  oogTop: number;
  oogLeft: number;
  oogRight: number;
  oogBack: number;
  oogFront: number;
  paymentTerms: string;
  unloadingInstructions: string;
}

const ContainerListQuery: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<ContainerListQuery[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<ContainerListQuery[]>([
    {
      Masid: 1,
      stt: 1,
      status: "Available",
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 15000,
      vgm: 16000,
      weightGroup: "Heavy",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      owner: "Company X",
      cargoType: "Hazardous",
      cargoDescription: "Chemical substances",
      class: "Class 1",
      unno: "UN1234",
      temperature: -5,
      notes: "Handle with care",
      oogTop: 0.5,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0.1,
      oogFront: 0.4,
      paymentTerms: "30 days after delivery",
      unloadingInstructions: "Unload from the left side",
    },
    {
      Masid: 2,
      stt: 2,
      status: "In transit",
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 12000,
      vgm: 12500,
      weightGroup: "Medium",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      owner: "Company Y",
      cargoType: "Perishable",
      cargoDescription: "Frozen seafood",
      class: "Class 2",
      unno: "UN5678",
      temperature: -18,
      notes: "Requires freezing",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Unload quickly to prevent thawing",
    },
    {
      Masid: 3,
      stt: 3,
      status: "Delivered",
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 20000,
      vgm: 21000,
      weightGroup: "Heavy",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      owner: "Company Z",
      cargoType: "General cargo",
      cargoDescription: "Electronic goods",
      class: "Class 3",
      unno: "UN9012",
      temperature: 10,
      notes: "Keep in dry conditions",
      oogTop: 0.6,
      oogLeft: 0.3,
      oogRight: 0.2,
      oogBack: 0.1,
      oogFront: 0.4,
      paymentTerms: "Net 60",
      unloadingInstructions: "Use a forklift for unloading",
    },
    {
      Masid: 4,
      stt: 4,
      status: "Pending",
      containerNumber: "C004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 10000,
      vgm: 10500,
      weightGroup: "Light",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      owner: "Company W",
      cargoType: "Fragile",
      cargoDescription: "Glassware",
      class: "Class 4",
      unno: "UN3456",
      temperature: 20,
      notes: "Handle with extra care",
      oogTop: 0.1,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0,
      oogFront: 0,
      paymentTerms: "Upon receipt",
      unloadingInstructions: "Use soft lifting equipment",
    },
    {
      Masid: 5,
      stt: 5,
      status: "In storage",
      containerNumber: "C005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 18000,
      vgm: 19000,
      weightGroup: "Heavy",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      owner: "Company V",
      cargoType: "Textiles",
      cargoDescription: "Clothing materials",
      class: "Class 5",
      unno: "UN7890",
      temperature: 15,
      notes: "Keep dry",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0,
      oogFront: 0.2,
      paymentTerms: "Net 30",
      unloadingInstructions: "Standard unloading procedures",
    },
    {
      Masid: 6,
      stt: 6,
      status: "Available",
      containerNumber: "C006",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 13000,
      vgm: 13500,
      weightGroup: "Medium",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      owner: "Company U",
      cargoType: "Furniture",
      cargoDescription: "Office furniture",
      class: "Class 6",
      unno: "UN1357",
      temperature: 18,
      notes: "No special handling required",
      oogTop: 0.4,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0.1,
      oogFront: 0.2,
      paymentTerms: "Net 45",
      unloadingInstructions: "Use pallet jacks for unloading",
    },
    {
      Masid: 7,
      stt: 7,
      status: "In transit",
      containerNumber: "C007",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 22000,
      vgm: 23000,
      weightGroup: "Heavy",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      owner: "Company T",
      cargoType: "Metals",
      cargoDescription: "Steel beams",
      class: "Class 7",
      unno: "UN2468",
      temperature: 25,
      notes: "Ensure protective cover",
      oogTop: 0,
      oogLeft: 0.1,
      oogRight: 0,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Use crane for unloading",
    },
    {
      Masid: 8,
      stt: 8,
      status: "Delivered",
      containerNumber: "C008",
      operator: "Operator H",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 14000,
      vgm: 14500,
      weightGroup: "Medium",
      portOfLoading: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      owner: "Company S",
      cargoType: "Food products",
      cargoDescription: "Canned goods",
      class: "Class 8",
      unno: "UN8642",
      temperature: 5,
      notes: "Keep at room temperature",
      oogTop: 0.2,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0,
      oogFront: 0.4,
      paymentTerms: "Net 60",
      unloadingInstructions: "Use dolly for unloading",
    },
    {
      Masid: 9,
      stt: 9,
      status: "Available",
      containerNumber: "C009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 16000,
      vgm: 17000,
      weightGroup: "Heavy",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      owner: "Company R",
      cargoType: "Automotive parts",
      cargoDescription: "Car engines",
      class: "Class 9",
      unno: "UN9753",
      temperature: 15,
      notes: "Secure tightly",
      oogTop: 0.3,
      oogLeft: 0.1,
      oogRight: 0.2,
      oogBack: 0.4,
      oogFront: 0.5,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Use specialized lifting equipment",
    },
    {
      Masid: 10,
      stt: 10,
      status: "In storage",
      containerNumber: "C010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 11000,
      vgm: 11500,
      weightGroup: "Light",
      portOfLoading: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      owner: "Company Q",
      cargoType: "Pharmaceuticals",
      cargoDescription: "Medical supplies",
      class: "Class 10",
      unno: "UN2469",
      temperature: 2,
      notes: "Maintain low temperature",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0.1,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Upon delivery",
      unloadingInstructions: "Use refrigerated truck for unloading",
    },
    {
      Masid: 1,
      stt: 1,
      status: "Available",
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 15000,
      vgm: 16000,
      weightGroup: "Heavy",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      owner: "Company X",
      cargoType: "Hazardous",
      cargoDescription: "Chemical substances",
      class: "Class 1",
      unno: "UN1234",
      temperature: -5,
      notes: "Handle with care",
      oogTop: 0.5,
      oogLeft: 0.2,
      oogRight: 0.3,
      oogBack: 0.1,
      oogFront: 0.4,
      paymentTerms: "30 days after delivery",
      unloadingInstructions: "Unload from the left side",
    },
    {
      Masid: 2,
      stt: 2,
      status: "In transit",
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      cargoWeight: 12000,
      vgm: 12500,
      weightGroup: "Medium",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      owner: "Company Y",
      cargoType: "Perishable",
      cargoDescription: "Frozen seafood",
      class: "Class 2",
      unno: "UN5678",
      temperature: -18,
      notes: "Requires freezing",
      oogTop: 0,
      oogLeft: 0,
      oogRight: 0,
      oogBack: 0.2,
      oogFront: 0.3,
      paymentTerms: "Prepaid",
      unloadingInstructions: "Unload quickly to prevent thawing",
    },
    {
      Masid: 3,
      stt: 3,
      status: "Delivered",
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      cargoWeight: 20000,
      vgm: 21000,
      weightGroup: "Heavy",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      owner: "Company Z",
      cargoType: "General cargo",
      cargoDescription: "Electronic goods",
      class: "Class 3",
      unno: "UN9012",
      temperature: 10,
      notes: "Keep in dry conditions",
      oogTop: 0.6,
      oogLeft: 0.3,
      oogRight: 0.2,
      oogBack: 0.1,
      oogFront: 0.4,
      paymentTerms: "Net 60",
      unloadingInstructions: "Use a forklift for unloading",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("ContainerListQuery");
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
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "status", headerName: t("status"), editable: true },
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
      { field: "weightGroup", headerName: t("weightGroup"), editable: true },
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
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      {
        field: "cargoDescription",
        headerName: t("cargoDescription"),
        editable: true,
      },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "temperature", headerName: t("temperature"), editable: true },
      { field: "notes", headerName: t("notes"), editable: true },
      { field: "oogTop", headerName: t("oogTop"), editable: true },
      { field: "oogLeft", headerName: t("oogLeft"), editable: true },
      { field: "oogRight", headerName: t("oogRight"), editable: true },
      { field: "oogBack", headerName: t("oogBack"), editable: true },
      { field: "oogFront", headerName: t("oogFront"), editable: true },
      { field: "paymentTerms", headerName: t("paymentTerms"), editable: true },
      {
        field: "unloadingInstructions",
        headerName: t("unloadingInstructions"),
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
      const newRows: ContainerListQuery[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          stt: currentRowCount + i + 1,
          status: "",
          containerNumber: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          cargoWeight: 0,
          vgm: 0,
          weightGroup: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          owner: "",
          cargoType: "",
          cargoDescription: "",
          class: "",
          unno: "",
          temperature: 0,
          notes: "",
          oogTop: 0,
          oogLeft: 0,
          oogRight: 0,
          oogBack: 0,
          oogFront: 0,
          paymentTerms: "",
          unloadingInstructions: "",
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
          <div>
            <Form
              style={{
                display: "flex",
                justifyContent: "space-between", // Giãn đều các phần tử
                gap: "12px", // Khoảng cách giữa các nhóm
              }}
              layout="inline"
            >
              <div
                style={{
                  flexGrow: 0.4,
                }}
                className=""
              >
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
                      {t("Characteristics")}
                    </div>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <CcheckBox
                        checked={characteristicsChecks.all}
                        onChange={() => handleCharacteristicsChange("all")}
                      >
                        {t("All")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.dry}
                        onChange={() => handleCharacteristicsChange("dry")}
                      >
                        {t("Dry")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.reffer}
                        onChange={() => handleCharacteristicsChange("reffer")}
                      >
                        {t("Reffer")}
                      </CcheckBox>
                      <CcheckBox
                        checked={characteristicsChecks.other}
                        onChange={() => handleCharacteristicsChange("other")}
                      >
                        {t("Other")}
                      </CcheckBox>
                    </div>
                  </div>
                  <div style={{ fontWeight: 500 }}>{t("size")}</div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <CcheckBox
                      checked={sizeChecks.all}
                      onChange={() => handleSizeChange("all")}
                    >
                      {t("All")}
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
              </div>

              <div className="vertical-divider"></div>

              {/* Vessel */}
              <div
                style={{
                  flexGrow: 1,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("port")}</div>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect placeholder={`${t("portOfLoading")}`} />
                </Form.Item>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect placeholder={`${t("dischargePort")}`} />
                </Form.Item>
                <Form.Item style={{ width: "100%" }}>
                  <Cselect placeholder={`${t("destinationPort")}`} />
                </Form.Item>
              </div>

              <div className="vertical-divider"></div>

              {/* Information */}
              <div
                style={{
                  flexGrow: 0.6,
                  gap: "12px",
                  display: "flex",
                  flexDirection: "column",
                }}
                className=""
              >
                <div style={{ fontWeight: "600" }}>{t("coninfor")}</div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "12px",
                  }}
                >
                  <Form.Item>
                    <Cinput placeholder={`${t("entercon")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cinput placeholder={`${t("operator")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("feType")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("enterblock")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("domesticOrForeign")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("Region")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("enterdirection")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("status")}`} />
                  </Form.Item>
                  <Form.Item>
                    <Cselect placeholder={`${t("cargoType")}`} />
                  </Form.Item>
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
              <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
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

export default ContainerListQuery;
