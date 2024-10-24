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
import { Modal, InputNumber, message, Tabs } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";

// Định nghĩa interface Customer
export interface Customer {
  noID: number;
  cusName: string;
  noTax: string;
  typeCus: string;
  phone: number;
}

const Customer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Customer[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<Customer[]>([
    {
      noID: 2,
      cusName: "Customer A",
      noTax: "TX123456",
      typeCus: "Retail",
      phone: 123456789,
    },
    {
      noID: 1,
      cusName: "Customer B",
      noTax: "TX789012",
      typeCus: "Wholesale",
      phone: 987654321,
    },
    {
      noID: 3,
      cusName: "Customer C",
      noTax: "TX345678",
      typeCus: "Retail",
      phone: 234567890,
    },
    {
      noID: 4,
      cusName: "Customer D",
      noTax: "TX456789",
      typeCus: "Wholesale",
      phone: 345678901,
    },
    {
      noID: 5,
      cusName: "Customer E",
      noTax: "TX567890",
      typeCus: "Retail",
      phone: 456789012,
    },
    {
      noID: 6,
      cusName: "Customer F",
      noTax: "TX678901",
      typeCus: "Wholesale",
      phone: 567890123,
    },
    {
      noID: 7,
      cusName: "Customer G",
      noTax: "TX789123",
      typeCus: "Retail",
      phone: 678901234,
    },
    {
      noID: 8,
      cusName: "Customer H",
      noTax: "TX890234",
      typeCus: "Wholesale",
      phone: 789012345,
    },
    {
      noID: 9,
      cusName: "Customer I",
      noTax: "TX901345",
      typeCus: "Retail",
      phone: 890123456,
    },
    {
      noID: 10,
      cusName: "Customer J",
      noTax: "TX012456",
      typeCus: "Wholesale",
      phone: 901234567,
    },
  ]);
  const t = useTranslations("Custommer");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "noID", headerName: t("noID"), editable: true },
      { field: "cusName", headerName: t("Customer Name"), editable: true },
      { field: "noTax", headerName: t("Tax Number"), editable: true },
      { field: "typeCus", headerName: t("Customer Type"), editable: true },
      { field: "phone", headerName: t("Phone"), editable: true },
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
      const existingRow = prev.find((row) => row.noID === event.data.noID);
      if (existingRow) {
        return prev.map((row) =>
          row.noID === event.data.noID ? { ...event.data } : row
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
      const newRows: Customer[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          noID: currentRowCount + i + 1,
          cusName: "",
          noTax: "",
          typeCus: "",
          phone: 0,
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
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("Operator"),
      children: "",
    },
    {
      key: "2",
      label: t("Agent"),
      children: "",
    },
    {
      key: "3",
      label: t("Shipper"),
      children: "",
    },
  ];

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title="Add Rows"
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">Số dòng bạn muốn thêm:</label>
        <InputNumber
          id="newRowsCount"
          min={1}
          value={newRowsCount}
          onChange={(value) => setNewRowsCount(value || 1)}
          style={{ marginLeft: "5px" }}
        />
      </Modal>
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <Tabs defaultActiveKey="1" items={items} tabBarGutter={100} />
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

export default Customer;
