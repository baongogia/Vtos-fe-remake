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

interface Transport {
  transportId: number;
  transportNo: string;
  remoocNo: string;
  truckWeight: number;
  remoocWeight: number;
  truckWeightAllowed: number;
  remoocWeightAllowed: number;
  driverNum: number;
}

const Transportation = () => {
  const t = useTranslations("Transportation");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Transport[]>([]);
  const [rowData, setRowData] = useState<Transport[]>([
    {
      transportId: 1,
      transportNo: "T001",
      remoocNo: "R001",
      truckWeight: 5000,
      remoocWeight: 2000,
      truckWeightAllowed: 7000,
      remoocWeightAllowed: 2500,
      driverNum: 1,
    },
    {
      transportId: 2,
      transportNo: "T002",
      remoocNo: "R002",
      truckWeight: 5500,
      remoocWeight: 2200,
      truckWeightAllowed: 7200,
      remoocWeightAllowed: 2600,
      driverNum: 2,
    },
    {
      transportId: 3,
      transportNo: "T003",
      remoocNo: "R003",
      truckWeight: 5300,
      remoocWeight: 2100,
      truckWeightAllowed: 7100,
      remoocWeightAllowed: 2550,
      driverNum: 3,
    },
    {
      transportId: 4,
      transportNo: "T004",
      remoocNo: "R004",
      truckWeight: 5400,
      remoocWeight: 2150,
      truckWeightAllowed: 7300,
      remoocWeightAllowed: 2650,
      driverNum: 4,
    },
    {
      transportId: 5,
      transportNo: "T005",
      remoocNo: "R005",
      truckWeight: 5600,
      remoocWeight: 2250,
      truckWeightAllowed: 7400,
      remoocWeightAllowed: 2700,
      driverNum: 5,
    },
    {
      transportId: 6,
      transportNo: "T006",
      remoocNo: "R006",
      truckWeight: 5700,
      remoocWeight: 2300,
      truckWeightAllowed: 7500,
      remoocWeightAllowed: 2750,
      driverNum: 6,
    },
    {
      transportId: 7,
      transportNo: "T007",
      remoocNo: "R007",
      truckWeight: 5800,
      remoocWeight: 2350,
      truckWeightAllowed: 7600,
      remoocWeightAllowed: 2800,
      driverNum: 7,
    },
    {
      transportId: 8,
      transportNo: "T008",
      remoocNo: "R008",
      truckWeight: 5900,
      remoocWeight: 2400,
      truckWeightAllowed: 7700,
      remoocWeightAllowed: 2850,
      driverNum: 8,
    },
    {
      transportId: 9,
      transportNo: "T009",
      remoocNo: "R009",
      truckWeight: 6000,
      remoocWeight: 2450,
      truckWeightAllowed: 7800,
      remoocWeightAllowed: 2900,
      driverNum: 9,
    },
    {
      transportId: 10,
      transportNo: "T010",
      remoocNo: "R010",
      truckWeight: 6100,
      remoocWeight: 2500,
      truckWeightAllowed: 7900,
      remoocWeightAllowed: 2950,
      driverNum: 10,
    },
    {
      transportId: 11,
      transportNo: "T011",
      remoocNo: "R011",
      truckWeight: 6100,
      remoocWeight: 2500,
      truckWeightAllowed: 7900,
      remoocWeightAllowed: 2950,
      driverNum: 11,
    },
    {
      transportId: 12,
      transportNo: "T012",
      remoocNo: "R012",
      truckWeight: 6200,
      remoocWeight: 2550,
      truckWeightAllowed: 8000,
      remoocWeightAllowed: 3000,
      driverNum: 12,
    },
    {
      transportId: 13,
      transportNo: "T013",
      remoocNo: "R013",
      truckWeight: 6300,
      remoocWeight: 2600,
      truckWeightAllowed: 8100,
      remoocWeightAllowed: 3050,
      driverNum: 13,
    },
    {
      transportId: 14,
      transportNo: "T014",
      remoocNo: "R014",
      truckWeight: 6400,
      remoocWeight: 2650,
      truckWeightAllowed: 8200,
      remoocWeightAllowed: 3100,
      driverNum: 14,
    },
    {
      transportId: 15,
      transportNo: "T015",
      remoocNo: "R015",
      truckWeight: 6500,
      remoocWeight: 2700,
      truckWeightAllowed: 8300,
      remoocWeightAllowed: 3150,
      driverNum: 15,
    },
    {
      transportId: 16,
      transportNo: "T016",
      remoocNo: "R016",
      truckWeight: 6600,
      remoocWeight: 2750,
      truckWeightAllowed: 8400,
      remoocWeightAllowed: 3200,
      driverNum: 16,
    },
  ]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "transportNo",
        headerName: t("transportNo"),
        editable: true,
        width: 230,
      },
      {
        field: "remoocNo",
        headerName: t("remoocNo"),
        editable: true,
        width: 230,
      },
      {
        field: "truckWeight",
        headerName: t("truckWeight"),
        editable: true,
        width: 230,
      },
      {
        field: "remoocWeight",
        headerName: t("remoocWeight"),
        editable: true,
        width: 230,
      },
      {
        field: "truckWeightAllowed",
        headerName: t("truckWeightAllowed"),
        editable: true,
        width: 300,
      },
      {
        field: "remoocWeightAllowed",
        headerName: t("remoocWeightAllowed"),
        editable: true,
        width: 300,
      },
      {
        field: "driverNum",
        headerName: t("driverNum"),
        editable: true,
        width: 230,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi);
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
        (row) => row.transportId === event.data.transportId
      );
      if (existingRow) {
        return prev.map((row) =>
          row.transportId === event.data.transportId ? { ...event.data } : row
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
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Transport[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          transportId: currentRowCount + i + 1, // Đảm bảo transportId là duy nhất
          transportNo: "",
          remoocNo: "",
          truckWeight: 0,
          remoocWeight: 0,
          truckWeightAllowed: 0,
          remoocWeightAllowed: 0,
          driverNum: 0,
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      message.success(`${newRowsCount} rows added successfully!`);
    } else {
      message.error("Please enter a valid number of rows to add.");
    }
  }, [newRowsCount, rowData]);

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
  }, [rowData]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("tittle")}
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
};

export default Transportation;
