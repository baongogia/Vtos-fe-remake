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
import { Modal, InputNumber, message, Form, Button, Row, Col } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// Định nghĩa interface DirectDelivery
export interface DirectDelivery {
  Masid: number;
  select: boolean;
  cntrClass: string;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  feType: string;
  portOfLoading: string;
  dischargePort: string;
  destinationPort: string;
  bookingNo: string;
  planCode: string;
  gnMethod: string;
  notes: string;
}

const DirectDelivery: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<DirectDelivery[]>([]); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<DirectDelivery[]>([
    {
      Masid: 1,
      select: false,
      cntrClass: "Class A",
      containerNumber: "CNT001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      portOfLoading: "Port A",
      dischargePort: "Port B",
      destinationPort: "Port C",
      bookingNo: "B001",
      planCode: "Plan A",
      gnMethod: "Method 1",
      notes: "Note A",
    },
    {
      Masid: 2,
      select: false,
      cntrClass: "Class B",
      containerNumber: "CNT002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      portOfLoading: "Port D",
      dischargePort: "Port E",
      destinationPort: "Port F",
      bookingNo: "B002",
      planCode: "Plan B",
      gnMethod: "Method 2",
      notes: "Note B",
    },
    {
      Masid: 3,
      select: false,
      cntrClass: "Class A",
      containerNumber: "CNT003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      portOfLoading: "Port G",
      dischargePort: "Port H",
      destinationPort: "Port I",
      bookingNo: "B003",
      planCode: "Plan C",
      gnMethod: "Method 3",
      notes: "Note C",
    },
    {
      Masid: 4,
      select: false,
      cntrClass: "Class B",
      containerNumber: "CNT004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      portOfLoading: "Port J",
      dischargePort: "Port K",
      destinationPort: "Port L",
      bookingNo: "B004",
      planCode: "Plan D",
      gnMethod: "Method 4",
      notes: "Note D",
    },
    {
      Masid: 5,
      select: false,
      cntrClass: "Class A",
      containerNumber: "CNT005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      portOfLoading: "Port M",
      dischargePort: "Port N",
      destinationPort: "Port O",
      bookingNo: "B005",
      planCode: "Plan E",
      gnMethod: "Method 5",
      notes: "Note E",
    },
    {
      Masid: 6,
      select: false,
      cntrClass: "Class C",
      containerNumber: "CNT006",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      portOfLoading: "Port P",
      dischargePort: "Port Q",
      destinationPort: "Port R",
      bookingNo: "B006",
      planCode: "Plan F",
      gnMethod: "Method 6",
      notes: "Note F",
    },
    {
      Masid: 7,
      select: false,
      cntrClass: "Class A",
      containerNumber: "CNT007",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      portOfLoading: "Port S",
      dischargePort: "Port T",
      destinationPort: "Port U",
      bookingNo: "B007",
      planCode: "Plan G",
      gnMethod: "Method 7",
      notes: "Note G",
    },
    {
      Masid: 8,
      select: false,
      cntrClass: "Class B",
      containerNumber: "CNT008",
      operator: "Operator H",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      portOfLoading: "Port V",
      dischargePort: "Port W",
      destinationPort: "Port X",
      bookingNo: "B008",
      planCode: "Plan H",
      gnMethod: "Method 8",
      notes: "Note H",
    },
    {
      Masid: 9,
      select: false,
      cntrClass: "Class C",
      containerNumber: "CNT009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO40",
      feType: "F",
      portOfLoading: "Port Y",
      dischargePort: "Port Z",
      destinationPort: "Port AA",
      bookingNo: "B009",
      planCode: "Plan I",
      gnMethod: "Method 9",
      notes: "Note I",
    },
    {
      Masid: 10,
      select: false,
      cntrClass: "Class A",
      containerNumber: "CNT010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      feType: "E",
      portOfLoading: "Port AB",
      dischargePort: "Port AC",
      destinationPort: "Port AD",
      bookingNo: "B010",
      planCode: "Plan J",
      gnMethod: "Method 10",
      notes: "Note J",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("DirectDelivery");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "select",
        headerName: t("select"),
        editable: true,
        maxWidth: 100,
        cellStyle: { display: "flex", justifyContent: "center" },
      },
      { field: "cntrClass", headerName: t("cntrClass"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feType", headerName: t("feType"), editable: true },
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
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "planCode", headerName: t("planCode"), editable: true },
      { field: "gnMethod", headerName: t("gnMethod"), editable: true },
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
      const newRows: DirectDelivery[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          select: false,
          cntrClass: "",
          containerNumber: "",
          operator: "",
          size: "",
          isoSize: "",
          feType: "",
          portOfLoading: "",
          dischargePort: "",
          destinationPort: "",
          bookingNo: "",
          planCode: "",
          gnMethod: "",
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
          <div className="">
            <Form>
              <Row gutter={12}>
                <Col className="gutter-row" span={6}>
                  <InputShip />
                </Col>
                <Col className="gutter-row" span={6}>
                  <Cselect
                    style={{ width: "100%", height: "100%" }}
                    placeholder={`${t("contnumber")}`}
                  />
                </Col>
                <Col className="gutter-row" span={5}>
                  <Cselect
                    style={{ width: "100%", height: "100%" }}
                    placeholder={`${t("kt")}`}
                  />
                </Col>
                <Col className="gutter-row" span={5}>
                  <Cselect
                    style={{ width: "100%", height: "100%" }}
                    placeholder={`${t("size")}`}
                  />
                </Col>
                <Col span={2}>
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
            </Form>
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
              maxRowsVisible={10}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default DirectDelivery;
