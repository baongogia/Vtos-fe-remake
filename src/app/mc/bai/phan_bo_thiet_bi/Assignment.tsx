/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import {
  Modal,
  message,
  Row,
  Col,
  Button,
  Divider,
  Radio,
} from "antd";
import ActionButtons from "@/components/action-button";
import { IoMdClose } from "react-icons/io";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CcheckBox from "@/components/basicUI/CcheckBox";
import Cselect from "@/components/basicUI/Cselect";
import Cbutton from "@/components/basicUI/Cbutton";
import "@/app/globals.css";

// Định nghĩa interface Assignment
export interface Assignment {
  rowNo: string;
  bay0102: number;
  bay0304: number;
  bay0506: number;
  bay0708: number;
  bay0910: number;
  bay1112: number;
}

const Assignment: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Assignment[]>([]); // Track các dòng đã được chỉnh sửa
  const [assignChecked, setAssignChecked] = useState(false);
  const [unassignChecked, setUnassignChecked] = useState(false);

  const handleAssignChange = () => {
    setAssignChecked((prev) => !prev);
  };

  const handleUnassignChange = () => {
    setUnassignChecked((prev) => !prev);
  };

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EquipmentAllocation");
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  console.log("selectedBlock", selectedBlock);

  const handleBlockChange = useCallback((block: string) => {
    setSelectedBlock(block);
  }, []);

  const [rowData, setRowData] = useState<Assignment[]>([
    {
      rowNo: "01",
      bay0102: 1,
      bay0304: 6,
      bay0506: 11,
      bay0708: 16,
      bay0910: 21,
      bay1112: 26,
    },
    {
      rowNo: "02",
      bay0102: 2,
      bay0304: 7,
      bay0506: 12,
      bay0708: 17,
      bay0910: 22,
      bay1112: 27,
    },
    {
      rowNo: "03",
      bay0102: 3,
      bay0304: 8,
      bay0506: 13,
      bay0708: 18,
      bay0910: 23,
      bay1112: 28,
    },
    {
      rowNo: "04",
      bay0102: 4,
      bay0304: 9,
      bay0506: 14,
      bay0708: 19,
      bay0910: 24,
      bay1112: 29,
    },
    {
      rowNo: "05",
      bay0102: 5,
      bay0304: 10,
      bay0506: 15,
      bay0708: 20,
      bay0910: 25,
      bay1112: 30,
    },
  ]);

  const columnDefs = [
    { headerName: "ROW No.", field: "rowNo" },
    { headerName: "BAY 01/02", field: "bay0102" },
    { headerName: "BAY 03/04", field: "bay0304" },
    { headerName: "BAY 05/06", field: "bay0506" },
    { headerName: "BAY 07/08", field: "bay0708" },
    { headerName: "BAY 09/10", field: "bay0910" },
    { headerName: "BAY 11/12", field: "bay1112" },
  ];

  const columnDefs2 = [
    { headerName: "ROW No.", field: "rowNo" },
    { headerName: "BAY 01/02", field: "bay0102" },
    { headerName: "BAY 03/04", field: "bay0304" },
    { headerName: "BAY 05/06", field: "bay0506" },
    { headerName: "BAY 07/08", field: "bay0708" },
    { headerName: "BAY 09/10", field: "bay0910" },
    { headerName: "BAY 11/12", field: "bay1112" },
    { headerName: "BAY 13/14", field: "bay1314" },
    { headerName: "BAY 15/16", field: "bay1516" },
  ];

  const rowData2 = [
    {
      rowNo: "01",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
    },
    {
      rowNo: "02",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
    },
    {
      rowNo: "03",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
    },
    {
      rowNo: "04",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
    },
  ];

  const columnDefs3 = [
    { headerName: "ROW No.", field: "rowNo" },
    { headerName: "BAY 01/02", field: "bay0102" },
    { headerName: "BAY 03/04", field: "bay0304" },
    { headerName: "BAY 05/06", field: "bay0506" },
    { headerName: "BAY 07/08", field: "bay0708" },
    { headerName: "BAY 09/10", field: "bay0910" },
    { headerName: "BAY 11/12", field: "bay1112" },
    { headerName: "BAY 13/14", field: "bay1314" },
    { headerName: "BAY 15/16", field: "bay1516" },
    { headerName: "BAY 17/18", field: "bay1718" },
    { headerName: "BAY 19/20", field: "bay1920" },
    { headerName: "BAY 21/22", field: "bay2122" },
    { headerName: "BAY 23/24", field: "bay2324" },
    { headerName: "BAY 25/26", field: "bay2526" },
    { headerName: "BAY 27/28", field: "bay2728" },
    { headerName: "BAY 29/30", field: "bay2930" },
    { headerName: "BAY 31/32", field: "bay3132" },
    { headerName: "BAY 33/34", field: "bay3334" },
    { headerName: "BAY 35/36", field: "bay3536" },
  ];

  const rowData3 = [
    {
      rowNo: "01",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "02",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "03",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "04",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "05",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "06",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "07",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "08",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "09",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "10",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "11",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "12",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "13",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "14",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
    {
      rowNo: "15",
      bay0102: null,
      bay0304: null,
      bay0506: null,
      bay0708: null,
      bay0910: null,
      bay1112: null,
      bay1314: null,
      bay1516: null,
      bay1718: null,
      bay1920: null,
      bay2122: null,
      bay2324: null,
      bay2526: null,
      bay2728: null,
      bay2930: null,
      bay3132: null,
      bay3334: null,
      bay3536: null,
    },
  ];

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.rowNo === event.data.ChangeID);
      if (existingRow) {
        return prev.map((row) =>
          row.rowNo === event.data.ChangeID ? { ...event.data } : row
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
      const newRows: Assignment[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          rowNo: (currentRowCount + i + 1).toString().padStart(2, "0"),
          bay0102: 0,
          bay0304: 0,
          bay0506: 0,
          bay0708: 0,
          bay0910: 0,
          bay1112: 0,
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
        {/* Assign */}
        <Row gutter={[35, 12]}>
          {/* Part 1 */}
          <Col span={12}>
            <Row gutter={12}>
              <Col span={4}>
                <Radio value="block">{t("block")}</Radio>
              </Col>

              <Col span={10}>
                <Cselect
                  placeholder={t("selectBlock")}
                  onChange={handleBlockChange}
                  style={{ width: "100%", height: 36 }}
                  options={[
                    { value: "A0", label: "A0" },
                    { value: "A1", label: "A1" },
                    { value: "B0", label: "B0" },
                  ]}
                />
              </Col>

              <Col span={10}>
                <Cselect
                  placeholder={t("selectDevice")}
                  style={{ width: "100%", height: 36 }}
                />
              </Col>
            </Row>

            <Row style={{ height: "24px", margin: 0 }}>
              <Col span={24}>
                <Divider />
              </Col>
            </Row>

            <Row gutter={[12, 12]} align="middle" style={{ marginTop: "12px" }}>
              <Col span={6} style={{ display: "flex" }}>
                <Radio value="region">{t("region")}</Radio>
              </Col>

              <Col span={6}>
                <CcheckBox
                  checked={assignChecked}
                  onChange={handleAssignChange}
                >
                  {t("assign")}
                </CcheckBox>
              </Col>

              <Col span={8}>
                <CcheckBox
                  checked={unassignChecked}
                  onChange={handleUnassignChange}
                >
                  {t("unassign")}
                </CcheckBox>
              </Col>

              <Col style={{ marginLeft: "12px" }} span={3}>
                <Cbutton
                  origin={{ bgcolor: "#D83232", hoverBgColor: "#D83232" }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 4 }}
                  >
                    <IoMdClose size={20} />
                    {t("clearAll")}
                  </div>
                </Cbutton>
              </Col>
            </Row>
          </Col>

          {/* Check box */}
          <Col span={12}>
            <Row gutter={12}>
              <Col span={12}>
                <Radio value="rowFirst">{t("numberByRowFirst")}</Radio>
              </Col>
              <Col span={12}>
                <Radio value="bayFirst">{t("numberByBayFirst")}</Radio>
              </Col>
            </Row>

            <Row style={{ height: "45px" }}>
              <Col span={24}>
                <Divider />
              </Col>
            </Row>

            <Row gutter={[12, 12]}>
              <Col span={12}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <Radio value="leftToRightTopDown">
                    {t("leftToRightTopDown")}
                  </Radio>
                  <Radio value="rightToLeftTopDown">
                    {t("rightToLeftTopDown")}
                  </Radio>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <Radio value="leftToRightBottomUp">
                    {t("leftToRightBottomUp")}
                  </Radio>
                  <Radio value="rightToLeftBottomUp">
                    {t("rightToLeftBottomUp")}
                  </Radio>
                </div>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Button */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginBottom: 12,
          }}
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
              textAlign: "center",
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
            rowSelected={1}
          />
        </div>
      </div>
      {/* Table */}
      <AgGridComponent
        rowData={
          selectedBlock === "A0"
            ? rowData
            : selectedBlock === "A1"
            ? rowData2
            : selectedBlock === "B0"
            ? rowData3
            : []
        }
        columnDefs={
          selectedBlock === "A0"
            ? columnDefs
            : selectedBlock === "A1"
            ? columnDefs2
            : selectedBlock === "B0"
            ? columnDefs3
            : []
        }
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={10}
        columnFlex={0}
      />
    </div>
  );
};

export default Assignment;
