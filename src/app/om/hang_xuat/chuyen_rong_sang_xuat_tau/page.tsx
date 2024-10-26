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
import { Modal, InputNumber, message, Button } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// Định nghĩa interface EmptyContTransVesselExport
export interface EmptyContTransVesselExport {
  Masid: number;
  select: boolean;
  containerNumber: string;
  operator: string;
  size: string;
  isoSize: string;
  containerStatus: string;
  portOfLoading: string;
  dischargePort: string;
}

const EmptyContTransVesselExport: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<EmptyContTransVesselExport[]>(
    []
  ); // Track các dòng đã được chỉnh sửa

  const [rowData, setRowData] = useState<EmptyContTransVesselExport[]>([
    {
      Masid: 1,
      select: false,
      containerNumber: "C001",
      operator: "Operator A",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      portOfLoading: "Port A",
      dischargePort: "Port B",
    },
    {
      Masid: 2,
      select: false,
      containerNumber: "C002",
      operator: "Operator B",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      portOfLoading: "Port C",
      dischargePort: "Port D",
    },
    {
      Masid: 3,
      select: false,
      containerNumber: "C003",
      operator: "Operator C",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      portOfLoading: "Port E",
      dischargePort: "Port F",
    },
    {
      Masid: 4,
      select: false,
      containerNumber: "C004",
      operator: "Operator D",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      portOfLoading: "Port G",
      dischargePort: "Port H",
    },
    {
      Masid: 5,
      select: false,
      containerNumber: "C005",
      operator: "Operator E",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      portOfLoading: "Port I",
      dischargePort: "Port J",
    },
    {
      Masid: 6,
      select: false,
      containerNumber: "C006",
      operator: "Operator F",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      portOfLoading: "Port K",
      dischargePort: "Port L",
    },
    {
      Masid: 7,
      select: false,
      containerNumber: "C007",
      operator: "Operator G",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      portOfLoading: "Port M",
      dischargePort: "Port N",
    },
    {
      Masid: 8,
      select: false,
      containerNumber: "C008",
      operator: "Operator H",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      portOfLoading: "Port O",
      dischargePort: "Port P",
    },
    {
      Masid: 9,
      select: false,
      containerNumber: "C009",
      operator: "Operator I",
      size: "40ft",
      isoSize: "ISO40",
      containerStatus: "Full",
      portOfLoading: "Port Q",
      dischargePort: "Port R",
    },
    {
      Masid: 10,
      select: false,
      containerNumber: "C010",
      operator: "Operator J",
      size: "20ft",
      isoSize: "ISO20",
      containerStatus: "Empty",
      portOfLoading: "Port S",
      dischargePort: "Port T",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EmptyContTransVesselExport");

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "select",
        headerName: t("select"),
        editable: true,
        maxWidth: 100,
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
      },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "operator", headerName: t("Operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      {
        field: "containerStatus",
        headerName: t("status"),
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
      const newRows: EmptyContTransVesselExport[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          Masid: currentRowCount + i + 1,
          select: false,
          containerNumber: "",
          operator: "",
          size: "",
          isoSize: "",
          containerStatus: "",
          portOfLoading: "",
          dischargePort: "",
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
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div style={{ flexGrow: 0.1 }} className="">
              <InputShip />
            </div>
            <div className="">
              <Button
                className="btn-query"
                type="default"
                style={{
                  paddingLeft: "24px",
                  paddingRight: "24px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "#5DC9EF",
                  color: "white",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  marginRight: "12px",
                }}
              >
                Tim kiem cont
              </Button>
              <Button
                className="btn-query"
                type="default"
                style={{
                  paddingLeft: "24px",
                  paddingRight: "24px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "black",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                0 cont
              </Button>
            </div>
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
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "18px",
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

export default EmptyContTransVesselExport;
