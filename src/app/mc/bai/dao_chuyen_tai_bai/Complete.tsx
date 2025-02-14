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
import { Modal, message, Row, Col, Button, Form } from "antd";
import ActionButtons from "@/components/action-button";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import CcheckBox from "@/components/basicUI/CcheckBox";
import "./index.scss";
import "@/app/globals.css";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { toast } from "react-toastify";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { getOrderNoCom } from "@/services/mc/api";
import { Dayjs } from "dayjs";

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
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShiftingInYard");

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "check", headerName: t("check"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "feStatus", headerName: t("feStatus"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "cargoWeight", headerName: t("cargoWeight"), editable: true },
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
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  const fetchDataCus = useCallback(
    async (fromDate: string, toDate: string, refNo?: string) => {
      if (!fromDate || !toDate) {
        toast.warning("Vui lòng chọn khoảng thời gian");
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

        if (allData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }

        setRowData(allData);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [mes]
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
    message.success(t("datasave"));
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
                  placeholder={[t("fromDate"), t("toDate")]}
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

        <ActionButtons onAdd={addRow} onDelete={deleteRow} onSave={onSave} />
      </div>

      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        onCellValueChanged={onCellValueChanged}
        gridRef={gridRef}
        maxRowsVisible={5.5}
        columnFlex={0}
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
            width: "5%",
            textAlign: "center",
            backgroundColor: "#E8F7FD",
            borderRadius: "10px",
            textWrap: "nowrap",
            border: "1px solid #5DC9EF",
          }}
          className="order-no"
        >
          {t("Orderno")}
        </div>
        <div className="">
          <CcheckBox>{t("onlyshow")}</CcheckBox>
        </div>
      </div>
      <div style={{ marginTop: "24px" }} className="">
        <AgGridComponent
          rowData={[
            {
              ord: 1,
              no: 1001,
              description: "Shipping electronics",
              orderNumber: "ORD-001",
              registrationDate: "2024-10-01",
              commandIssuedBy: "John Doe",
              issueDate: "2024-10-02",
              completionDate: "2024-10-10",
            },
            {
              ord: 2,
              no: 1002,
              description: "Furniture delivery",
              orderNumber: "ORD-002",
              registrationDate: "2024-10-03",
              commandIssuedBy: "Jane Smith",
              issueDate: "2024-10-04",
              completionDate: "2024-10-12",
            },
            {
              ord: 3,
              no: 1003,
              description: "Textile shipment",
              orderNumber: "ORD-003",
              registrationDate: "2024-10-05",
              commandIssuedBy: "Emily Johnson",
              issueDate: "2024-10-06",
              completionDate: "2024-10-13",
            },
            {
              ord: 4,
              no: 1004,
              description: "Automotive parts delivery",
              orderNumber: "ORD-004",
              registrationDate: "2024-10-07",
              commandIssuedBy: "Michael Brown",
              issueDate: "2024-10-08",
              completionDate: "2024-10-15",
            },
            {
              ord: 5,
              no: 1005,
              description: "Food supplies shipment",
              orderNumber: "ORD-005",
              registrationDate: "2024-10-09",
              commandIssuedBy: "Sarah Davis",
              issueDate: "2024-10-10",
              completionDate: "2024-10-17",
            },
            {
              ord: 6,
              no: 1006,
              description: "Pharmaceutical supplies",
              orderNumber: "ORD-006",
              registrationDate: "2024-10-11",
              commandIssuedBy: "Christopher Wilson",
              issueDate: "2024-10-12",
              completionDate: "2024-10-20",
            },
            {
              ord: 7,
              no: 1007,
              description: "Construction materials delivery",
              orderNumber: "ORD-007",
              registrationDate: "2024-10-13",
              commandIssuedBy: "Patricia Martinez",
              issueDate: "2024-10-14",
              completionDate: "2024-10-21",
            },
          ]}
          columnDefs={[
            { field: "ord", headerName: t("ord"), editable: true },
            { field: "no", headerName: t("no"), editable: true },
            {
              field: "description",
              headerName: t("description"),
              editable: true,
            },
            {
              field: "orderNumber",
              headerName: t("orderNumber"),
              editable: true,
            },
            {
              field: "registrationDate",
              headerName: t("registrationDate"),
              editable: true,
            },
            {
              field: "commandIssuedBy",
              headerName: t("commandIssuedBy"),
              editable: true,
            },
            { field: "issueDate", headerName: t("issueDate"), editable: true },
            {
              field: "completionDate",
              headerName: t("completionDate"),
              editable: true,
            },
          ]}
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
