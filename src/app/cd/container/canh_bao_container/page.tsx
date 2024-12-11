/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "@ag-grid-community/react";
import { CellValueChangedEvent } from "@ag-grid-community/core";
import {
  Modal,
  InputNumber,
  message,
  Button, Form,
} from "antd"; // Import Modal và InputNumber từ Ant Design
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import InputSearch from "@/components/basicUI/InputSearch";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import "./index.scss";
import CRangePicker from "@/components/basicUI/CrangePicker";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import { getWarningContainer } from "@/services/cd/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Dayjs } from "dayjs";
import { toast } from "react-toastify";
import { dtoHoldCont_OM } from "@/model/om/holdCont/holdCont";
import moment from "moment";
import { ColDef } from "@ag-grid-community/core";
import { DatepickerCellEditor } from "@/utils/client/EditorDateTable";

interface FormValues {
  searchTerm: string;
  fromDate: string | Dayjs;
  toDate: string | Dayjs;
  cntrNo?: string;
  oprCD?: string;
}

const ContainerAlert: React.FC = () => {
  const t = useTranslations("ContainerAlert");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const [editedRows, setEditedRows] = useState<dtoHoldCont_OM[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoHoldCont_OM[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Số dòng muốn thêm
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm, setSearchTerm] = useState(""); // State cho từ khóa tìm kiế

  const fetchData = useCallback(
    async (
      searchTerm: string = "",
      fromDate: string,
      toDate: string,
      cargoTypeCD?: string,
      cntrNo?: string,
      oprCD?: string,
    ) => {
      try {
        const searchFilter: any = searchTerm
          ? [
            {
              key: "cntrNo",
              type: FilterOperationType.IContains,
              value: searchTerm,
            },
          ]
          : [];
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (cargoTypeCD)
          searchFilter.push({
            key: "cargoTypeCD",
            type: FilterOperationType.IContains,
            value: cargoTypeCD,
          });
        const res = await getWarningContainer(
          searchFilter,
          fromDate,
          toDate);
        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchData(
      searchTerm,
      fromDate,
      toDate,
      values.cntrNo,
      values.oprCD,
    );
  };

  const [createdAtCheck, setDateChecks] = useState({
    createdAt: false
  });

  const handleDateChange = (key: keyof typeof createdAtCheck) => {
    if (key === "createdAt") {
      const allSelected = !createdAtCheck.createdAt;
      setDateChecks({
        createdAt: allSelected
      });
    }
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "createdAt",
        headerName: t("createDate"),
        editable: true,
        valueFormatter: (params: any) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "oprID", headerName: t("operator"), editable: true },
      {
        field: "status",
        headerName: t("fullEmpty"),
        editable: true,
        cellEditor: "agSelectCellEditor", // Sử dụng Select Editor
        cellEditorParams: {
          values: ["FULL", "EMPTY"], // Các giá trị để chọn
        },
        valueGetter: (params) => {
          const status = params.data?.status;
          if (status === "F") return "FULL";
          if (status === "E") return "EMPTY";
          return status || ""; // Trả về giá trị mặc định nếu không phải "F" hoặc "E"
        },
        valueSetter: (params: any) => {
          const newValue = params.newValue;
          if (newValue === "FULL") {
            params.data.status = "F";
          } else if (newValue === "EMPTY") {
            params.data.status = "E";
          } else {
            params.data.status = newValue;
          }
          return true; // Return true để xác nhận giá trị đã được cập nhật
        },
      },
      {
        field: "expDate",
        headerName: t("expirationDate"),
        editable: true,
        cellEditor: DatepickerCellEditor, // Sử dụng editor mặc định của AG-GridcellEditor: "agDateCellEditor",
        valueFormatter: (params: any) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM") : "";
        },
      },
      { field: "holdReason", headerName: t("warningMessage"), editable: true },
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
      const existingRow = prev.find((row) => row.id === event.data.id);
      if (existingRow) {
        return prev.map((row) =>
          row.id === event.data.id ? { ...event.data } : row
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
      const newRows: dtoHoldCont_OM[] = [];
      const currentRowCount = rowData.length;

      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          id: currentRowCount + i + 1,
          createdAt: new Date(),
          updatedAt: undefined, // Không có giá trị ban đầu
          cntrNo: null, // Giá trị mặc định là null
          oprID: null, // Giá trị mặc định là null
          isoSZTP: null, // Giá trị mặc định là null
          localSZPT: null, // Giá trị mặc định là null
          expDate: null, // Giá trị mặc định là null
          holdReason: null, // Giá trị mặc định là null
          status: null, // Giá trị mặc định là null
          createdBy: "current_user", // Thay thế bằng ID hoặc tên người dùng hiện tại
          updatedBy: null, // Không có giá trị ban đầu
          inUseCount: 0, // Giá trị mặc định là 0
        });
      }

      setRowData((prev) => [...prev, ...newRows]);
      setIsModalVisible(false);
    } else {
      message.warning("Please enter a valid number of rows.");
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

  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div className="containerAlert-container">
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
          <Form form={form} onFinish={onFinish} className="from-quey" layout="vertical">
            <div className="filter-container">
              <div style={{ width: "6%", alignContent: "center" }}>
                <CcheckBox
                  checked={createdAtCheck.createdAt}
                  onChange={() => handleDateChange("createdAt")}
                >
                  {t("createDate")}
                </CcheckBox>
              </div>
              <div style={{ width: "41%" }}>
                <Form.Item name="filterDateRange" style={{ width: "100%" }}>
                  <CRangePicker
                    placeholder={[t("fromDate"), t("toDate")]}
                    className="input-field"
                    disabled={!createdAtCheck.createdAt} // Disable nếu không check
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị fromDate và toDate dưới dạng ISO string
                        const fromDate = dates[0].toISOString();
                        const toDate = dates[1].toISOString();
                        // Cập nhật lại giá trị form với ngày đã chuyển đổi
                        form.setFieldsValue({
                          fromDate,
                          toDate,
                        });
                      }
                    }}
                  />
                </Form.Item>
              </div>

              <div style={{ width: "21%" }}>
                <Form.Item name="cntrNo">
                  <CInputLabel label={t("containerNo")} />
                </Form.Item>
              </div>
              <div style={{ width: "21%" }}>
                <Form.Item name="oprCD">
                  <CoperatorSelect
                    style={{ width: "100%", height: "36px" }}
                    placeholder={`${t("operator")}`}
                  />
                </Form.Item>
              </div>
              <div>
                <Button
                  className="btn-query"
                  htmlType="submit"
                  style={{
                    width: "100%",
                    padding: "17px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    fontWeight: "bold",
                    backgroundColor: "white",
                    color: "#EFB008",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <AiOutlineLoading3Quarters size={20} /> {t("query")}
                </Button>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch placeholder={t("search")} onSearch={onSearch} />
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
              maxRowsVisible={12}
              columnFlex={1}
            />
          </>
        }
      />
    </div>
  );
};


export default ContainerAlert;
