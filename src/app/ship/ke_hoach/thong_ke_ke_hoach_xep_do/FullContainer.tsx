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
import { ColDef } from "@ag-grid-community/core";
import { Modal, InputNumber, message, Row, Col, Radio } from "antd";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import { useMediaQuery } from "react-responsive";
import "./index.scss";

// Định nghĩa interface FullContainer
export interface FullContainer {
  ChangeID: number;
  dock: string; // Cảng dỡ hàng
  containerType: string; // Loại container
  size: string; // Kích thước
  cargoType: string; // Loại hàng hóa
  total: number; // Tổng số
  projectedQuantity: number; // Số lượng dự kiến
  remainingQuantity: number; // Số lượng còn lại
}

const FullContainer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const isTablet = useMediaQuery({ maxWidth: 1024 });

  const [rowData, setRowData] = useState<FullContainer[]>([
    {
      ChangeID: 1,
      dock: "HAP",
      containerType: "Refrigerated",
      size: "40ft",
      cargoType: "Perishable Goods",
      total: 100,
      projectedQuantity: 90,
      remainingQuantity: 10,
    },
    {
      ChangeID: 2,
      dock: "HAP",
      containerType: "Standard",
      size: "20ft",
      cargoType: "Electronics",
      total: 50,
      projectedQuantity: 45,
      remainingQuantity: 5,
    },
    {
      ChangeID: 3,
      dock: "HAP",
      containerType: "High Cube",
      size: "40ft",
      cargoType: "Furniture",
      total: 75,
      projectedQuantity: 60,
      remainingQuantity: 15,
    },
    {
      ChangeID: 4,
      dock: "HAP",
      containerType: "Open Top",
      size: "20ft",
      cargoType: "Construction Materials",
      total: 120,
      projectedQuantity: 100,
      remainingQuantity: 20,
    },
    {
      ChangeID: 5,
      dock: "HAP",
      containerType: "Flat Rack",
      size: "40ft",
      cargoType: "Heavy Machinery",
      total: 30,
      projectedQuantity: 25,
      remainingQuantity: 5,
    },
    {
      ChangeID: 6,
      dock: "HAP",
      containerType: "Refrigerated",
      size: "40ft",
      cargoType: "Frozen Foods",
      total: 60,
      projectedQuantity: 55,
      remainingQuantity: 5,
    },
    {
      ChangeID: 7,
      dock: "HAP",
      containerType: "Standard",
      size: "40ft",
      cargoType: "Textiles",
      total: 80,
      projectedQuantity: 70,
      remainingQuantity: 10,
    },
    {
      ChangeID: 8,
      dock: "HAP",
      containerType: "High Cube",
      size: "20ft",
      cargoType: "Chemicals",
      total: 40,
      projectedQuantity: 35,
      remainingQuantity: 5,
    },
    {
      ChangeID: 9,
      dock: "HAP",
      containerType: "Standard",
      size: "40ft",
      cargoType: "Automobile Parts",
      total: 90,
      projectedQuantity: 85,
      remainingQuantity: 5,
    },
    {
      ChangeID: 10,
      dock: "HAP",
      containerType: "Refrigerated",
      size: "20ft",
      cargoType: "Pharmaceuticals",
      total: 45,
      projectedQuantity: 40,
      remainingQuantity: 5,
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const t = useTranslations("HandlingPlanStatistic");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "dock", headerName: t("dock"), editable: true },
      {
        field: "containerType",
        headerName: t("containerType"),
        editable: true,
      },
      { field: "size", headerName: t("size"), editable: true },
      { field: "cargoType", headerName: t("cargoType"), editable: true },
      { field: "total", headerName: t("total"), editable: true },
      {
        field: "projectedQuantity",
        headerName: t("projectedQuantity"),
        editable: true,
      },
      {
        field: "remainingQuantity",
        headerName: t("remainingQuantity"),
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

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: FullContainer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          dock: "",
          containerType: "",
          size: "",
          cargoType: "",
          total: 0,
          projectedQuantity: 0,
          remainingQuantity: 0,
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

      <div
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        className="group-select"
      >
        <Row>
          <Col span={2}>{t("groupFactor")}</Col>
          <Col span={2}>
            <Radio>{t("loading")}</Radio>
          </Col>
          <Col span={2}>
            <Radio>{t("inYard")}</Radio>
          </Col>
          <Col span={2}>
            <Radio>{t("compare")}</Radio>
          </Col>
        </Row>
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          maxRowsVisible={5.5}
          columnFlex={isTablet ? 0 : 1}
        />
      </div>
    </div>
  );
};

export default FullContainer;
