/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { Customerr } from "@/model/ca/danh_muc_chung/customer";
import { addCustomer, getCustomer } from "@/services/ca/api";
import { validateField } from "@/utils/client/validateTable/validateField ";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { InputNumber, message, Modal, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import "./index.scss";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const Customer: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Customerr[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<Customerr[]>([]);
  const t = useTranslations("Custommer");
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const fetchDataCus = async () => {
    try {
      const res = await getCustomer();
      console.log(res.data.data);
      setRowData(res.data.data);
    } catch (error: any) {
      console.log(error.response.data);
    }
  };
  useEffect(() => {
    fetchDataCus();
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cusID",
        headerName: t("noID"),
        editable: true,
        cellClassRules: {
          "cell-saved": (params) => params.data.isSaved === true, // Thêm lớp 'cell-saved' nếu dòng đã lưu
        },
      },
      { field: "cusName", headerName: t("Customer Name"), editable: true },
      { field: "fax", headerName: t("Tax Number"), editable: true },
      { field: "cusType", headerName: t("Customer Type"), editable: true },
      { field: "tel", headerName: t("Phone"), editable: true },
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

  const validateRowData = (data: Customerr): boolean => {
    return (
      validateField("cusID", data.cusID, 50, true) &&
      validateField("cusName", data.cusName, 400, true) &&
      validateField("cusType", data.cusType, 50, true) &&
      validateField("tel", data.tel, 50, true) &&
      validateField("fax", data.fax, 50, true)
    );
  };
  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const isValid = validateRowData(event.data);
    if (isValid) {
      setEditedRows((prev) => {
        const existingRow = prev.find((row) => row.cusID === event.data.cusID);
        if (existingRow) {
          return prev.map((row) =>
            row.cusID === event.data.cusID ? { ...event.data } : row
          );
        }
        return [...prev, { ...event.data }];
      });
    } else {
      gridRef.current?.api.undoCellEditing(); // Revert changes if validation fails
    }
  }, []);

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(async () => {
    try {
      if (editedRows.length > 0) {
        await addCustomer(editedRows[0]);
        message.success("Data saved successfully!");
        // Đánh dấu các dòng đã lưu với isSaved = true
        // Cập nhật trạng thái dòng đã lưu, chỉ áp dụng cho dòng với `cusID` tương ứng
        const updatedData = rowData.map((row) =>
          editedRows.some((editedRow) => editedRow.cusID === row.cusID)
            ? { ...row, isSaved: true } // Giữ trạng thái `isSaved` cho dòng có `cusID` phù hợp
            : row
        );
        setRowData(updatedData); // Cập nhật lại `rowData`

        // Vẽ lại các dòng để áp dụng màu nền mới
        // gridRef.current?.api.redrawRows();
        setEditedRows([]);
        // fetchDataCus();
      } else {
        message.info("No changes to save.");
        setRowData((prevData) =>
          prevData.map((row) =>
            editedRows.some((editedRow) => editedRow.cusID === row.cusID)
              ? { ...row, isError: true }
              : row
          )
        );
        setEditedRows([]);
      }
    } catch (error: any) {
      // Đánh dấu dòng bị lỗi
      message.error(error.response.data?.message);
      setRowData((prevData) =>
        prevData.map((row) =>
          editedRows.some((editedRow) => editedRow.cusID === row.cusID)
            ? { ...row, isError: true }
            : row
        )
      );
      setEditedRows([]);
    }
  }, [editedRows]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Customerr[] = [];
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          cusID: "",
          cusName: "",
          fax: "",
          cusType: "",
          tel: "",
          isOwner: false,
          isLogis: false,
          isTrans: false,
          isOther: false,
          isActive: false,
          isAgency: false,
          isOpr: false,
        });
      }

      // Use unshift to add new rows to the top
      setRowData((prev) => [...newRows, ...prev]); // Insert new rows at the top
      setIsModalVisible(false); // Close modal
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
