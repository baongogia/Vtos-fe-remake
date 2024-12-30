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
import { Modal, message, Row, Col, Button, Radio } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cbutton from "@/components/basicUI/Cbutton";
import { IoPrintOutline } from "react-icons/io5";
import "@/app/globals.css";

// Định nghĩa interface Print
export interface Print {
  ChangeID: number;
  vehicleCode: string; // Mã Phương Tiện
  blockArea: string; // Block / Area
  fromBayRow: string; // From (Bay - Row)
  toBayRow: string; // To (Bay - Row)
}

const Print: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Print[]>([]); // Track các dòng đã được chỉnh sửa
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<string[]>([]);
  const handleCheckboxChange = (value: string) => {
    setSelectedCheckboxes((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  };

  const [rowData, setRowData] = useState<Print[]>([
    {
      ChangeID: 1,
      vehicleCode: "VH001",
      blockArea: "Block A",
      fromBayRow: "Bay 1 - Row 2",
      toBayRow: "Bay 3 - Row 4",
    },
    {
      ChangeID: 2,
      vehicleCode: "VH002",
      blockArea: "Area B",
      fromBayRow: "Bay 2 - Row 1",
      toBayRow: "Bay 4 - Row 3",
    },
    {
      ChangeID: 3,
      vehicleCode: "VH003",
      blockArea: "Block C",
      fromBayRow: "Bay 5 - Row 6",
      toBayRow: "Bay 7 - Row 8",
    },
    {
      ChangeID: 4,
      vehicleCode: "VH004",
      blockArea: "Area D",
      fromBayRow: "Bay 6 - Row 5",
      toBayRow: "Bay 8 - Row 7",
    },
    {
      ChangeID: 5,
      vehicleCode: "VH005",
      blockArea: "Block E",
      fromBayRow: "Bay 3 - Row 4",
      toBayRow: "Bay 1 - Row 2",
    },
    {
      ChangeID: 6,
      vehicleCode: "VH006",
      blockArea: "Area F",
      fromBayRow: "Bay 8 - Row 7",
      toBayRow: "Bay 6 - Row 5",
    },
    {
      ChangeID: 7,
      vehicleCode: "VH007",
      blockArea: "Block G",
      fromBayRow: "Bay 4 - Row 3",
      toBayRow: "Bay 2 - Row 1",
    },
    {
      ChangeID: 8,
      vehicleCode: "VH008",
      blockArea: "Area H",
      fromBayRow: "Bay 7 - Row 8",
      toBayRow: "Bay 5 - Row 6",
    },
    {
      ChangeID: 9,
      vehicleCode: "VH009",
      blockArea: "Block I",
      fromBayRow: "Bay 9 - Row 10",
      toBayRow: "Bay 11 - Row 12",
    },
    {
      ChangeID: 10,
      vehicleCode: "VH010",
      blockArea: "Area J",
      fromBayRow: "Bay 10 - Row 9",
      toBayRow: "Bay 12 - Row 11",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EquipmentAllocation");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "vehicleCode", headerName: t("vehicleCode"), editable: true },
      { field: "blockArea", headerName: t("blockArea"), editable: true },
      { field: "fromBayRow", headerName: t("fromBayRow"), editable: true },
      { field: "toBayRow", headerName: t("toBayRow"), editable: true },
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
      const newRows: Print[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          vehicleCode: "",
          blockArea: "",
          fromBayRow: "",
          toBayRow: "",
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
      {/* Select */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        {/* Check */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "100px",
          }}
          className=""
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
            className=""
          >
            <div style={{ fontWeight: "600" }} className="">
              {t("equipmentAllocationInYard")}
            </div>
            <Radio value="block">{t("printFollowDevice")}</Radio>
            <Radio value="block">{t("printFollowBlockArea")}</Radio>
          </div>

          <div
            style={{
              border: "1px solid #E5E5E5",
              padding: "20px",
              overflow: "auto",
              width: "30%",
              borderRadius: "4px",
            }}
            className=""
          >
            <Row gutter={[16, 16]}>
              {["HA12", "HA2", "HA3", "HA6", "HA4", "HA5"].map((item) => (
                <Col span={8} key={item}>
                  <CcheckBox
                    checked={selectedCheckboxes.includes(item)}
                    onChange={() => handleCheckboxChange(item)}
                  >
                    {item}
                  </CcheckBox>
                </Col>
              ))}
            </Row>
          </div>
        </div>

        {/* Button */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginBottom: 12,
          }}
        >
          <Cbutton origin={{ bgcolor: "white" }}>
            <div
              style={{
                fontWeight: "600",
                padding: "8px",
                paddingLeft: "16px",
                paddingRight: "16px",
                borderRadius: "4px",
                textTransform: "uppercase",
                display: "flex",
                gap: "8px",
                color: "#5DC9EF",
                border: "1px solid #5DC9EF",
                marginRight: "-12px",
              }}
              className=""
            >
              <IoPrintOutline size={20} />
              {t("printnow")}
            </div>
          </Cbutton>

          <Button
            className="btn-query"
            type="default"
            style={{
              padding: "18px",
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
          <ActionButtons onAdd={addRow} onDelete={deleteRow} onSave={onSave} />
        </div>
      </div>
      {/* Table */}
      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={5.5}
        columnFlex={1}
      />
    </div>
  );
};

export default Print;
