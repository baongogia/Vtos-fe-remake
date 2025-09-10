/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import "@/app/globals.css";
// import ActionButtons from "@/components/action-button";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { dtoOrderNo } from "@/model/mc/bai/orderNo";
import { getCntrNoList, getOrderNo, getOrderNoDetail } from "@/services/mc/api";
import { getRefNo, getStateModeDaoChuyen } from "@/services/selectTableApi";
import AntdSelectCellEditor from "@/utils/client/AntdSelectCellEditor";
import { ColDef } from "@ag-grid-community/core";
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
import CFESelect from "@/components/basicUI/CapiSelect/FullEmptySelect";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

interface FormValues {
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  refNo?: string;
  cntrNo: string;
  commandNo?: string;
  status?: string;
  area?: string;
  block?: string;
  bay?: string;
  row?: string;
}

const Waiting: React.FC = () => {
  const [form] = Form.useForm();
  const [cntrListForm] = Form.useForm();
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ShiftingInYard");
  const gridRef = useRef<AgGridReact>(null);
  const gridRefCntrList = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [rowData, setRowData] = useState<dtoOrderNo[]>([]);
  const [rowDataDetail, setRowDataDetail] = useState<any[]>([]);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [orderNoDetailData, setOrderNoDetailData] = useState<any[]>([]);
  const [orderNo, setOrderNo] = useState(false);
  const [rowSelected, setRowSelected] = useState<number>(0);

  const [ord] = useState([
    { value: "CPU", label: "By Control" },
    { value: "CFS", label: "Stuffing/Unstuffing" },
  ]);
  const [stateMode, setStateMode] = useState<
    { label: string; value: string }[]
  >([]);
  console.log(stateMode);

  const [refNo, setRefNo] = useState<{ label: string; value: string }[]>([]);

  const fetchDataDropdown = useCallback(async () => {
    try {
      const res = await getStateModeDaoChuyen();
      const data = res.data.data;
      setStateMode(data);
      const resRefNo = await getRefNo();
      const dataRefNo = resRefNo.data;
      setRefNo(dataRefNo);
    } catch (error: any) {
      console.log(error);
    }
  }, []);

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
        const res = await getOrderNo(searchFilter, fromDate, toDate);
        const data = res.data.data;
        const transformedData = data.map((item: any) => {
          const orderNo = item.orderNo || "";
          return {
            ...item,
            ord: orderNo.substring(0, 3),
            no: orderNo.substring(3),
          };
        });
        if (data.length <= 0) {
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
        const res = await getOrderNoDetail(orderNo);
        const data = res.data.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setRowDataDetail(data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const fetchDataOrderNo = useCallback(
    async (cntrNo: string) => {
      try {
        const res = await getCntrNoList(cntrNo);
        const data = res.data.data;
        if (data.length <= 0) {
          showWarning(mes("nofind"));
        } else {
          showSuccess(mes("successs"));
        }
        setOrderNoDetailData(data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    [mes]
  );

  const onRowClicked = useCallback(
    (event: any) => {
      const orderNo = event.data.orderNo;
      if (orderNo) {
        fetchDataDetail(orderNo);
        setOrderNo(orderNo);
      }
    },
    [fetchDataDetail]
  );

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchDataCus(fromDate, toDate, values.refNo);
  };

  const onFinishCntrList = () => {
    const cntrNo = cntrListForm.getFieldValue("cntrNo");
    fetchDataOrderNo(cntrNo);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "ord",
        headerName: t("ord"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: ord,
        },
      },
      { field: "no", headerName: t("no"), editable: true },
      { field: "description", headerName: t("description"), editable: true },
      {
        field: "refNo",
        headerName: t("orderNumber"),
        editable: true,
        cellEditor: AntdSelectCellEditor,
        cellEditorParams: {
          values: refNo,
        },
      },
      {
        field: "createTime",
        headerName: t("registrationDate"),
        editable: true,
      },
      {
        field: "dealocChk",
        headerName: t("commandIssuedBy"),
        editable: true,
      },
      { field: "orderTime", headerName: t("issueDate"), editable: true },
      { field: "fDate", headerName: t("completionDate"), editable: true },
    ],
    [t, ord, refNo]
  );

  const columnDefsDown: ColDef[] = useMemo(
    () => [
      { field: "check", headerName: t("check"), editable: true },
      {
        field: "containerNumber",
        headerName: t("containerNumber"),
        editable: true,
      },
      { field: "oprCD", headerName: t("operator"), editable: true },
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
      {
        field: "destinationPort",
        headerName: t("destinationPort"),
        editable: true,
      },
      {
        field: "domesticOrForeign",
        headerName: t("domesticOrForeign"),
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

  const columnDefsCntrList: ColDef[] = useMemo(
    () => [
      {
        field: "check",
        headerName: t("check"),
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
      },
      { field: "oprCD", headerName: t("oprCD") },
      { field: "size", headerName: t("size") },
      { field: "isoSize", headerName: t("isoSize") },
      { field: "status", headerName: t("feStatus"), editable: true },
      { field: "direction", headerName: t("direction") },
      { field: "cargoWeight", headerName: t("cargoWeight") },
      { field: "berthLocation", headerName: t("previousLocation") },
      { field: "area", headerName: t("area") },
    ],
    [t]
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    fetchDataDropdown();
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // // Xử lý sự kiện khi thay đổi dữ liệu ô
  // const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
  //   setEditedRows((prev) => {
  //     const existingRow = prev.find(
  //       (row) => row.ChangeID === event.data.ChangeID
  //     );
  //     if (existingRow) {
  //       return prev.map((row) =>
  //         row.ChangeID === event.data.ChangeID ? { ...event.data } : row
  //       );
  //     }
  //     return [...prev, { ...event.data }];
  //   });
  // }, []);

  // // Lưu các dòng đã chỉnh sửa
  // const onSave = useCallback(() => {
  //   gridRef.current?.api.stopEditing();
  //   console.log("All Edited Rows: ", editedRows);
  //   showSuccess(t("datasave"));
  // }, [editedRows, t]);

  // Thêm Modal để nhập số dòng mới
  const addRow = useCallback(() => {
    setIsModalVisible(true); // Hiển thị modal
  }, []);

  // // Xử lý khi nhấn OK trên Modal
  // const handleModalOk = useCallback(() => {
  //   if (newRowsCount > 0) {
  //     const newRows: dtoOrderNo[] = [];
  //     const currentRowCount = rowData.length;
  //     for (let i = 0; i < newRowsCount; i++) {
  //       newRows.push({
  //         ChangeID: currentRowCount + i + 1,
  //         check: false,
  //         containerNumber: "",
  //         size: "",
  //         isoSize: "",
  //         feStatus: "",
  //         direction: "",
  //         cargoWeight: 0,
  //         previousLocation: "",
  //         forklift1: "",
  //         block: "",
  //         bay: 0,
  //         row: 0,
  //         tier: 0,
  //         area: "",
  //         moveType: "",
  //         forklift2: "",
  //         tugboat: "",
  //         completionDate: "",
  //       });
  //     }
  //     setRowData((prev) => [...prev, ...newRows]); // Thêm các dòng mới vào rowData
  //     setIsModalVisible(false); // Đóng modal
  //     showSuccess(`${newRowsCount} ${t("addrow")}`);
  //   } else {
  //     message.error(t("plsvalid"));
  //   }
  // }, [newRowsCount, rowData, t]);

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

  //tìm kiếm all col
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
    <div className="waiting-container">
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

      <Modal
        title={t("detailInfo")}
        visible={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={null}
        width={1200}
      >
        <Form
          form={cntrListForm}
          name="validateOnly"
          layout="vertical"
          className="antd-form"
          onFinish={onFinishCntrList}
        >
          <div className="firstRow">
            <div className="filterField">
              <Form.Item
                required={false}
                id="cntrNo"
                name="cntrNo"
                style={{ margin: 0 }}
              >
                <CInputLabel label={t("cntrNo")} />
              </Form.Item>
            </div>
            <div className="filterField">
              <Form.Item
                required={false}
                id="commandNo"
                name="commandNo"
                style={{ margin: 0 }}
              >
                <CInputLabel label={t("commandNo")} />
              </Form.Item>
            </div>
            <div className="filterField">
              <Form.Item required={false} name="fe" style={{ margin: 0 }}>
                <CFESelect
                  style={{ width: "100%", height: "36px" }}
                  label={`${t("destinationPort")}`}
                />
              </Form.Item>
            </div>
          </div>
        </Form>
        <AgGridComponent
          rowData={orderNoDetailData}
          columnDefs={columnDefsCntrList}
          gridRef={gridRefCntrList}
          maxRowsVisible={6}
          columnFlex={1}
          showSearch={true}
        />
      </Modal>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "right",
        }}
      >
        <Form form={form} className="from-quey" onFinish={onFinish}>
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
                onClick={() => form.submit()}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
        {/* <ActionButtons onAdd={addRow} onDelete={deleteRow} /> */}
      </div>

      <AgGridComponent
        rowData={rowData}
        columnDefs={columnDefs}
        // onCellValueChanged={onCellValueChanged}
        onSelectionChanged={onSelectionChanged}
        onRowClicked={onRowClicked}
        gridRef={gridRef}
        maxRowsVisible={4}
        columnFlex={1}
        exportFileName="Mẫu-đảo-chuyển-tại-bãi.xlsx"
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
          // onSave: onSave,
          rowSelected,
          // buttonProps: buttonProps,
          showAddRowsModal: true,
          modalInitialCount: 1,
          // onModalOk: handleModalOk,
        }}
      />
      <div
        style={{
          padding: "12px",
          textAlign: "center",
          fontSize: "15px",
          cursor: "pointer",
          textDecoration: "underline",
          color: "#007bff",
        }}
        className="order-no"
        onClick={() => {
          setIsDetailModalVisible(true);
        }}
      >
        {t("Orderno")}: {orderNo ? orderNo : ""}
      </div>

      <div style={{ marginTop: "24px" }} className="">
        <AgGridComponent
          rowData={rowDataDetail}
          columnDefs={columnDefsDown}
          // onCellValueChanged={onCellValueChanged}
          gridRef={gridRef}
          maxRowsVisible={5}
          columnFlex={0}
        />
      </div>
    </div>
  );
};

export default Waiting;
