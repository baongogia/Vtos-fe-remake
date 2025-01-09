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
import { Modal, message } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import Cbutton from "@/components/basicUI/Cbutton";
import { IoMdSave } from "react-icons/io";
import "@/app/globals.css";

// Định nghĩa interface YardConfigure
export interface YardConfigure {
  ChangeID: number;
  selected: boolean; // Chọn
  conditionCode: string; // Mã điều kiện
  description: string; // Diễn giải
}

const YardConfigure: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<YardConfigure[]>([]); // Track các dòng đã được chỉnh sửa
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("YardConfigure");

  const [rowData, setRowData] = useState<YardConfigure[]>([
    {
      ChangeID: 1,
      selected: true,
      conditionCode: "COND001",
      description: "Condition for fragile items",
    },
    {
      ChangeID: 2,
      selected: false,
      conditionCode: "COND002",
      description: "Condition for hazardous materials",
    },
    {
      ChangeID: 3,
      selected: true,
      conditionCode: "COND003",
      description: "Condition for temperature-sensitive products",
    },
    {
      ChangeID: 4,
      selected: false,
      conditionCode: "COND004",
      description: "Condition for oversized items",
    },
    {
      ChangeID: 5,
      selected: true,
      conditionCode: "COND005",
      description: "Condition for high-value items",
    },
    {
      ChangeID: 6,
      selected: false,
      conditionCode: "COND006",
      description: "Condition for perishable goods",
    },
    {
      ChangeID: 7,
      selected: true,
      conditionCode: "COND007",
      description: "Condition for flammable substances",
    },
    {
      ChangeID: 8,
      selected: false,
      conditionCode: "COND008",
      description: "Condition for electronic devices",
    },
    {
      ChangeID: 9,
      selected: true,
      conditionCode: "COND009",
      description: "Condition for heavy machinery",
    },
    {
      ChangeID: 10,
      selected: false,
      conditionCode: "COND010",
      description: "Condition for confidential documents",
    },
  ]);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "selected",
        headerName: t("selected"),
        editable: true,
        maxWidth: 150,
        cellStyle: { display: "flex", justifyContent: "center" },
      },
      {
        field: "conditionCode",
        headerName: t("conditionCode"),
        editable: true,
      },
      {
        field: "description",
        headerName: t("description"),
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
      const newRows: YardConfigure[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          selected: false,
          conditionCode: "",
          description: "",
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
    return null;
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
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <div style={{ display: "flex", justifyContent: "right" }}>
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                rowSelected={1}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={15}
              columnFlex={1}
            />

            <div
              style={{ display: "flex", justifyContent: "center", gap: "12px" }}
            >
              <Cbutton
                style={{}}
                origin={{ bgcolor: "#12825F", hoverBgColor: "#12825F" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <IoMdSave size={20} />
                  {t("update")}
                </div>
              </Cbutton>
              <Cbutton
                style={{
                  fontWeight: "500",
                  padding: "8px 30px",
                  border: "2px solid #5DC9EF",
                }}
                origin={{
                  bgcolor: "#E8F7FD",
                  color: "#5DC9EF",
                  hoverBgColor: "#5DC9EF",
                  hoverColor: "#E8F7FD",
                }}
              >
                {t("close")}
              </Cbutton>
            </div>
          </>
        }
      />
    </div>
  );
};

export default YardConfigure;
