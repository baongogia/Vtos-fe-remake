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
import {
  Modal,
  InputNumber,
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

// Định nghĩa interface Assignment
export interface Assignment {
  ChangeID: number;
  equId: string; // EQU ID
  areaApron: string; // Area APRON
  areaCfs: string; // Area CFS
  areaEmpty: string; // Area Empty
  areaOog: string; // Area OOG
  areaStock: string; // Area STOCK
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

  const [rowData, setRowData] = useState<Assignment[]>([
    {
      ChangeID: 1,
      equId: "EQU001",
      areaApron: "Apron A",
      areaCfs: "CFS 1",
      areaEmpty: "Empty Zone 1",
      areaOog: "OOG Zone A",
      areaStock: "Stockpile A",
    },
    {
      ChangeID: 2,
      equId: "EQU002",
      areaApron: "Apron B",
      areaCfs: "CFS 2",
      areaEmpty: "Empty Zone 2",
      areaOog: "OOG Zone B",
      areaStock: "Stockpile B",
    },
    {
      ChangeID: 3,
      equId: "EQU003",
      areaApron: "Apron C",
      areaCfs: "CFS 3",
      areaEmpty: "Empty Zone 3",
      areaOog: "OOG Zone C",
      areaStock: "Stockpile C",
    },
    {
      ChangeID: 4,
      equId: "EQU004",
      areaApron: "Apron D",
      areaCfs: "CFS 4",
      areaEmpty: "Empty Zone 4",
      areaOog: "OOG Zone D",
      areaStock: "Stockpile D",
    },
    {
      ChangeID: 5,
      equId: "EQU005",
      areaApron: "Apron E",
      areaCfs: "CFS 5",
      areaEmpty: "Empty Zone 5",
      areaOog: "OOG Zone E",
      areaStock: "Stockpile E",
    },
    {
      ChangeID: 6,
      equId: "EQU006",
      areaApron: "Apron F",
      areaCfs: "CFS 6",
      areaEmpty: "Empty Zone 6",
      areaOog: "OOG Zone F",
      areaStock: "Stockpile F",
    },
    {
      ChangeID: 7,
      equId: "EQU007",
      areaApron: "Apron G",
      areaCfs: "CFS 7",
      areaEmpty: "Empty Zone 7",
      areaOog: "OOG Zone G",
      areaStock: "Stockpile G",
    },
    {
      ChangeID: 8,
      equId: "EQU008",
      areaApron: "Apron H",
      areaCfs: "CFS 8",
      areaEmpty: "Empty Zone 8",
      areaOog: "OOG Zone H",
      areaStock: "Stockpile H",
    },
    {
      ChangeID: 9,
      equId: "EQU009",
      areaApron: "Apron I",
      areaCfs: "CFS 9",
      areaEmpty: "Empty Zone 9",
      areaOog: "OOG Zone I",
      areaStock: "Stockpile I",
    },
    {
      ChangeID: 10,
      equId: "EQU010",
      areaApron: "Apron J",
      areaCfs: "CFS 10",
      areaEmpty: "Empty Zone 10",
      areaOog: "OOG Zone J",
      areaStock: "Stockpile J",
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("EquipmentAllocation");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "equId", headerName: t("equId"), editable: true },
      { field: "areaApron", headerName: t("areaApron"), editable: true },
      { field: "areaCfs", headerName: t("areaCfs"), editable: true },
      { field: "areaEmpty", headerName: t("areaEmpty"), editable: true },
      { field: "areaOog", headerName: t("areaOog"), editable: true },
      { field: "areaStock", headerName: t("areaStock"), editable: true },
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
      const newRows: Assignment[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          equId: "",
          areaApron: "",
          areaCfs: "",
          areaEmpty: "",
          areaOog: "",
          areaStock: "",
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
        <Row gutter={[24, 12]}>
          {/* Part 1 */}
          <Col span={12}>
            <Row gutter={12} align="middle">
              <Col span={2} style={{ display: "flex" }}>
                <Radio value="block">{t("block")}</Radio>
              </Col>
              <Col span={11}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <Cselect
                    placeholder={t("selectBlock")}
                    style={{ width: "100%" }}
                  />
                </div>
              </Col>
              <Col span={11}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <Cselect
                    placeholder={t("selectDevice")}
                    style={{ width: "100%" }}
                  />
                </div>
              </Col>
            </Row>

            <Row style={{ height: "24px" }}>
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
                <Cbutton origin={{ bgcolor: "#D83232" }}>
                  <IoMdClose size={20} />
                  {t("clearAll")}
                </Cbutton>
              </Col>
            </Row>
          </Col>

          {/* Check box */}
          <Col span={12}>
            <Row gutter={12}>
              <Col span={8}>
                <Radio value="rowFirst">{t("numberByRowFirst")}</Radio>
              </Col>
              <Col span={12}>
                <Radio value="bayFirst">{t("numberByBayFirst")}</Radio>
              </Col>
            </Row>

            <Row style={{ height: "38px" }}>
              <Col span={24}>
                <Divider />
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={8}>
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
          style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}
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

export default Assignment;
