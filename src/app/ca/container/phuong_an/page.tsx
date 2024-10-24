/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Define the interface for your method data
export interface Method {
  serviceCode: number;
  serviceName: string;
  cfsService: string;
  shipService: boolean;
  yardService: boolean;
  nonContainerService: boolean;
  sanitationService: boolean;
  executionTime: Date;
}

function InfoMethod() {
  const t = useTranslations("InfoMethod");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Method[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<Method[]>([
    {
      serviceCode: 1,
      serviceName: "Service A",
      cfsService: "CFS 1",
      shipService: true,
      yardService: false,
      nonContainerService: true,
      sanitationService: false,
      executionTime: new Date(),
    },
    {
      serviceCode: 2,
      serviceName: "Service B",
      cfsService: "CFS 2",
      shipService: false,
      yardService: true,
      nonContainerService: false,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 3,
      serviceName: "Service C",
      cfsService: "CFS 3",
      shipService: false,
      yardService: true,
      nonContainerService: false,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 4,
      serviceName: "Service D",
      cfsService: "CFS 4",
      shipService: false,
      yardService: true,
      nonContainerService: false,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 5,
      serviceName: "Service E",
      cfsService: "CFS 5",
      shipService: false,
      yardService: true,
      nonContainerService: false,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 6,
      serviceName: "Service F",
      cfsService: "CFS 6",
      shipService: true,
      yardService: false,
      nonContainerService: true,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 7,
      serviceName: "Service G",
      cfsService: "CFS 7",
      shipService: false,
      yardService: true,
      nonContainerService: false,
      sanitationService: false,
      executionTime: new Date(),
    },
    {
      serviceCode: 8,
      serviceName: "Service H",
      cfsService: "CFS 8",
      shipService: true,
      yardService: true,
      nonContainerService: true,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 9,
      serviceName: "Service I",
      cfsService: "CFS 9",
      shipService: false,
      yardService: false,
      nonContainerService: true,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 10,
      serviceName: "Service J",
      cfsService: "CFS 10",
      shipService: true,
      yardService: true,
      nonContainerService: false,
      sanitationService: false,
      executionTime: new Date(),
    },
    {
      serviceCode: 11,
      serviceName: "Service K",
      cfsService: "CFS 11",
      shipService: false,
      yardService: true,
      nonContainerService: true,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 12,
      serviceName: "Service L",
      cfsService: "CFS 12",
      shipService: true,
      yardService: false,
      nonContainerService: false,
      sanitationService: true,
      executionTime: new Date(),
    },
    {
      serviceCode: 13,
      serviceName: "Service M",
      cfsService: "CFS 13",
      shipService: false,
      yardService: true,
      nonContainerService: true,
      sanitationService: false,
      executionTime: new Date(),
    },
    {
      serviceCode: 14,
      serviceName: "Service N",
      cfsService: "CFS 14",
      shipService: true,
      yardService: true,
      nonContainerService: false,
      sanitationService: false,
      executionTime: new Date(),
    },
    {
      serviceCode: 15,
      serviceName: "Service O",
      cfsService: "CFS 15",
      shipService: false,
      yardService: false,
      nonContainerService: true,
      sanitationService: true,
      executionTime: new Date(),
    },
  ]);

  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "serviceCode", headerName: t("serviceCode"), editable: true },
      { field: "serviceName", headerName: t("serviceName"), editable: true },
      { field: "cfsService", headerName: t("cfsService"), editable: true },
      { field: "shipService", headerName: t("shipService"), editable: true },
      { field: "yardService", headerName: t("yardService"), editable: true },
      {
        field: "nonContainerService",
        headerName: t("nonContainerService"),
        editable: true,
      },
      {
        field: "sanitationService",
        headerName: t("sanitationService"),
        editable: true,
      },
      {
        field: "executionTime",
        headerName: t("executionTime"),
        editable: true,
        type: "date",
      },
    ],
    [t]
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
        (row) => row.serviceCode === event.data.serviceCode
      );
      if (existingRow) {
        return prev.map((row) =>
          row.serviceCode === event.data.serviceCode ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success("Data saved successfully!");
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Method[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          serviceCode: currentRowCount + i + 1, // Đảm bảo serviceCode là duy nhất
          serviceName: "",
          cfsService: "",
          shipService: false,
          yardService: false,
          nonContainerService: false,
          sanitationService: false,
          executionTime: new Date(),
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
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
      message.success("Selected rows deleted successfully!");
    } else {
      message.warning("No rows selected to delete.");
    }
  }, [rowData, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("title")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("placeholder")}:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)} // Xử lý khi không có giá trị
          style={{ marginLeft: "5px" }}
        />
      </Modal>

      <LayoutContent
        layoutType={1}
        content1={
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
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
}

export default InfoMethod;
