/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getOrderNoCom, getOrderNoComDetail } from "@/services/mc/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Modal, Row } from "antd";
import { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  refNo?: string;
}
// Định nghĩa interface Complete
export interface Complete {
  ChangeID: number;
  check: boolean; // Check
  containerNumber: string; // Số container
  size: string; // Kích cỡ
  isoSize: string; // Kích cỡ ISO
  feStatus: string; // F/E
  direction: string; // Hướng
  cargoWeight: number; // TL hàng (Tấn)
  previousLocation: string; // Vị trí cũ
  forklift1: string; // Xe nâng 1
  block: string; // Block
  bay: number; // Bay
  row: number; // Row
  tier: number; // Tier
  area: string; // Area
  moveType: string; // Loại dịch chuyển
  forklift2: string; // Xe nâng 2
  tugboat: string; // Xe kéo
  completionDate: string; // Ngày hoàn tất
}

const Complete: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<Complete[]>([]);
  const [rowData, setRowData] = useState<Complete[]>([]);
  const [rowDataDetail, setRowDataDetail] = useState<any[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [orderNo, setOrderNo] = useState("");
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShiftingInYard");
  const [rowSelected, setRowSelected] = useState<number>(0);

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "ord", headerName: t("ord"), editable: true },
      { field: "no", headerName: "NO", editable: true },
      {
        field: "description",
        headerName: t("description"),
        editable: true,
      },
      {
        field: "refNo",
        headerName: t("orderNumber"),
        editable: true,
      },
      {
        field: "createTime",
        headerName: t("registrationDate"),
        editable: true,
      },
      {
        field: "commandIssuedBy", // ra lệnh
        headerName: t("commandIssuedBy"),
        editable: true,
      },
      { field: "orderTime", headerName: t("issueDate"), editable: true },
      {
        field: "fDate",
        headerName: t("completionDate"),
        editable: true,
      },
    ],
    [t]
  );

  const columnDefs2: ColDef[] = useMemo(
    () => [
      {
        field: "check",
        headerName: t("check"),
        editable: true,
        cellRenderer: "agCheckboxCellRenderer",
        valueGetter: (params) => !!params.data.check,
        valueSetter: (params) => {
          params.data.check = params.newValue;
          return true;
        },
        cellStyle: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
      },
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        cellEditorParams: { maxLength: 11 },
        editable: true,
      },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("feStatus"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      {
        field: "cargoWeight",
        headerName: t("cargoWeight"),
        editable: true,
      },
      {
        field: "previousLocation",
        headerName: t("previousLocation"),
        editable: true,
      },
      { field: "forklift1", headerName: t("forklift1"), editable: true },
      { field: "block", headerName: t("block"), editable: true },
      { field: "bay", headerName: t("bay"), editable: true },
      { field: "row", headerName: t("row"), editable: true },
      { field: "tier", headerName: t("tier"), editable: true },
      { field: "area", headerName: t("area"), editable: true },
      { field: "moveType", headerName: t("moveType"), editable: true },
      { field: "forklift2", headerName: t("forklift2"), editable: true },
      { field: "tugboat", headerName: t("tugboat"), editable: true },
      {
        field: "completionDate",
        headerName: t("completionDate"),
        editable: true,
      },
    ],
    [t]
  );

  const fetchDataCus = useCallback(
    async (fromDate: string, toDate: string, refNo?: string) => {
      if (!fromDate || !toDate) {
        showWarning(t("pleaseSelectDateRange"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (refNo && refNo.length > 0) {
          searchFilter.push({
            key: "refNo",
            type: FilterOperationType.InStrings,
            value: refNo,
          });
        }

        const res = await getOrderNoCom(searchFilter, fromDate, toDate);
        const allData = res.data.data;
        const transformedData = allData.map((item: any) => {
          const orderNo = item.orderNo || "";
          return {
            ...item,
            ord: orderNo.substring(0, 3),
            no: orderNo.substring(3),
          };
        });

        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }

        setRowData(transformedData);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const fetchDataDetail = useCallback(
    async (orderNo: string) => {
      try {
        const res = await getOrderNoComDetail(orderNo);
        const allData = res.data.data;
        if (allData.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowDataDetail(allData);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const onRowClicked = useCallback(
    (event: any) => {
      const orderNo = event.data.orderNo;
      setOrderNo(orderNo);
      if (orderNo) {
        fetchDataDetail(orderNo);
      }
    },
    [fetchDataDetail]
  );

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchDataCus(fromDate, toDate, values.refNo);
  };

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
    showSuccess(t("datasave"));
  }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // Xử lý khi nhấn OK trên Modal
  const handleModalOk = useCallback(() => {
    if (newRowsCount > 0) {
      const newRows: Complete[] = [];
      const currentRowCount = rowData.length;
      for (let i = 0; i < newRowsCount; i++) {
        newRows.push({
          ChangeID: currentRowCount + i + 1,
          check: false,
          containerNumber: "",
          size: "",
          isoSize: "",
          feStatus: "",
          direction: "",
          cargoWeight: 0,
          previousLocation: "",
          forklift1: "",
          block: "",
          bay: 0,
          row: 0,
          tier: 0,
          area: "",
          moveType: "",
          forklift2: "",
          tugboat: "",
          completionDate: "",
        });
      }
      setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
      setIsModalVisible(false); // Đóng modal
      showSuccess(`${newRowsCount} ${t("addrow")}`);
    } else {
      showError(t("plsvalid"));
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
      showSuccess(t("selectrowdel"));
    } else {
      showWarning(t("norowdel"));
    }
  }, [rowData, t]);

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  // Handle selected rows
  const onSelectionChanged = useCallback(() => {
    // Cập nhật số lượng dòng được chọn
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    setRowSelected(selectedNodes ? selectedNodes.length : 0);
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Modal
        title={t("rowadd")}
        visible={isModalVisible}
        // onOk={handleModalOk}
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
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "right",
          gap: "12px",
        }}
      >
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Row gutter={12}>
            <Col span={13}>
              <Form.Item style={{ margin: 0 }} name="">
                <CRangePicker
                  label={[t("fromDate"), t("toDate")]}
                  placeholder={["", ""]}
                  className="input-field"
                  style={{ width: "100%", height: "36px" }}
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      const fromDate = dates[0].toISOString();
                      const toDate = dates[1].toISOString();
                      form.setFieldsValue({
                        fromDate,
                        toDate,
                      });
                    }
                  }}
                />
              </Form.Item>
            </Col>

            <Col className="gutter-row" span={9}>
              <Form.Item name="refNo">
                <CInputLabel
                  style={{ width: "100%", height: "36px" }}
                  label={t("orderNumber")}
                />
              </Form.Item>
            </Col>

            <Col className="gutter-row" span={2}>
              <Button
                className="btn-query"
                type="default"
                style={{
                  padding: "17px",
                  width: "100%",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
                htmlType="submit"
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>

        {/* <ActionButtons onAdd={addRow} onDelete={deleteRow} onSave={onSave} /> */}
      </div>

      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        onRowClicked={onRowClicked}
        gridRef={gridRef}
        maxRowsVisible={5.5}
        columnFlex={1}
        showSearch={true}
        inputSearchProps={{
          id: "filter-text-box",
          placeholder: t("search"),
          onInput: onFilterTextBoxChanged,
        }}
        showActionButtons={true}
        actionButtonsProps={{
          onAdd: addRow,
          onDelete: deleteRow,
          onSave: onSave,
          rowSelected,
          // buttonProps: buttonProps,
          showAddRowsModal: true,
          modalInitialCount: 1,
          onModalOk: handleModalOk,
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
        className=""
      >
        <div
          style={{
            padding: "12px",
            textAlign: "center",
            fontSize: "15px",
          }}
          className="order-no"
        >
          {t("Orderno")}: {orderNo ? orderNo : ""}
        </div>
        <div className="">
          <CcheckBox>{t("onlyshow")}</CcheckBox>
        </div>
      </div>
      <div style={{ marginTop: "24px" }} className="">
        <AgGridComponent
          rowData={rowDataDetail}
          columnDefs={columnDefs2}
          onCellValueChanged={onCellValueChanged}
          gridRef={gridRef}
          maxRowsVisible={5.5}
          columnFlex={0}
        />
      </div>
    </div>
  );
};

export default Complete;
