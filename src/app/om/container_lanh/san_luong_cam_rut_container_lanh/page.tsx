/* eslint-disable react/jsx-key */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";

import CdatePicker from "@/components/basicUI/CdatePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { dtoReportReeferInYard } from "@/model/om/container_lanh/reportReeferInYard";
import { getReportReeferInYard } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Checkbox, Col, Form, InputNumber, Modal, Row } from "antd";
import dayjs, { Dayjs } from "dayjs";
import moment from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
interface FormValues {
  fromDate?: string;
  toDate?: string;
  oprCode?: string;
  cntrClass?: string;
  paymentType?: string;
  paymentChk?: boolean;
  checkedValues?: string[];
  status?: string;
  plugType?: number;
}
function ReportReeferContOutput() {
  const t = useTranslations("ReportReeferContOutput");
  const [isClient, setIsClient] = useState(false);
  const [cusType, setCusType] = useState("");
  const [rowData, setRowData] = useState<dtoReportReeferInYard[]>([]);
  const [form] = Form.useForm();
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const options = ["20", "40", "45"];
  const defaultCheckedValues = ["All", ...options];
  // Khai báo kiểu dữ liệu của checkedValues là string[]
  const [checkedValues, setCheckedValues] =
    useState<string[]>(defaultCheckedValues);

  // Hàm xử lý khi giá trị thay đổi
  const handleCheckboxChange = (values: string[]) => {
    if (values.includes("All")) {
      setCheckedValues(["All", ...options]);
    } else {
      setCheckedValues(values);
    }
  };

  const fetchReeferContMonitor = useCallback(
    async (
      fromDate?: string,
      toDate?: string,
      oprCode?: string,
      cntrClass?: string,
      paymentType?: string,
      paymentChk?: boolean,
      checkedValues?: string[],
      status?: string,
      plugType?: number
    ) => {
      try {
        // Loại bỏ "All" ra khỏi checkedValues
        const filteredCheckedValues = checkedValues?.filter(
          (value) => value !== "All"
        );
        console.log(filteredCheckedValues);

        const searchFilter: any = [];

        if (oprCode)
          searchFilter.push({
            key: "oprCode",
            type: FilterOperationType.IContains,
            value: oprCode,
          });
        if (paymentType)
          searchFilter.push({
            key: "paymentType",
            type: FilterOperationType.Contains,
            value: paymentType,
          });
        if (cntrClass)
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.Contains,
            value: cntrClass,
          });
        if (paymentChk)
          searchFilter.push({
            key: "paymentChk",
            type: FilterOperationType.Eq,
            value: true,
          });
        if (paymentChk === false)
          searchFilter.push({
            key: "paymentChk",
            type: FilterOperationType.Eq,
            value: false,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Contains,
            value: status,
          });
        const res = await getReportReeferInYard(
          searchFilter,
          fromDate ? dayjs(fromDate).toISOString() : dayjs().toISOString(),
          toDate ? dayjs(toDate).toISOString() : dayjs().toISOString(),
          plugType ? plugType : 1,
          filteredCheckedValues
        );

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const onFinish = (values: FormValues) => {
    console.log(values);
    const calculatedFromDate: Dayjs | undefined = dayjs(values.fromDate).utc();
    const calculatedToDate: Dayjs | undefined = dayjs(values.toDate).utc();
    fetchReeferContMonitor(
      calculatedFromDate?.toISOString(), // Chuyển đổi giá trị
      calculatedToDate?.toISOString(), // Chuyển đổi giá trị
      values.oprCode,
      values.cntrClass,
      values.paymentType,
      values.paymentChk,
      checkedValues,
      values.status,
      values.plugType
    );
  };
  // Updated column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNo"), editable: false },
      { field: "isoSztp", headerName: t("isoSize"), editable: false },
      { field: "vessel.shipName", headerName: t("shipName"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "oprCode", headerName: t("operator"), editable: false },
      {
        field: "huong",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "vesselSchedule.berthDate",
        headerName: t("arrivalDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "datePlugOut",
        headerName: t("unPlugDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "dateOut",
        headerName: t("yardOutDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "soGioCamDaTinhTien",
        headerName: t("plugPaidHour"),
        editable: false,
      },
      { field: "soGioThucTe", headerName: t("realTimePlug"), editable: false },
      { field: "invNo", headerName: "Solnv", editable: false },
      { field: "paymentType", headerName: "HTTT", editable: false },
    ],
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const onCellValueChanged = useCallback(() => {}, []);

  const onSave = useCallback(() => {}, []);

  const addRow = useCallback(() => {
    setIsModalVisible(true);
  }, []);

  const handleModalOk = useCallback(() => {}, []);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false);
  }, []);

  const deleteRow = useCallback(() => {}, []);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  if (!isClient) {
    return null;
  }

  return (
    <div>
      <Modal
        title={t("addRows")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount">{t("enterRowsCount")}:</label>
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
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
            initialValues={{
              fromDate: dayjs().startOf("day"), // Giá trị mặc định cho 'fromDate'
              toDate: dayjs().endOf("day"), // Giá trị mặc định cho 'toDate'
            }}
          >
            <div className="report-container">
              <div className="report-container__section1">
                <h4 style={{ marginBottom: "12px" }}>{t("time")}</h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <Form.Item
                      name="fromDate"
                      rules={[
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            const endDate = getFieldValue("datePlugOut");
                            if (!value || !endDate || value.isBefore(endDate)) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error("Ngày vào không thể lớn hơn ngày ra")
                            );
                          },
                        }),
                      ]}
                    >
                      <CdatePicker
                        label="Từ ngày"
                        placeholder="date"
                        showTime
                        style={{ width: "100%", height: "36px" }}
                        format="YYYY-MM-DD  HH:mm:ss"
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item
                      name="toDate"
                      rules={[
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            const startDate = getFieldValue("datePlugIn");
                            if (
                              !value ||
                              !startDate ||
                              value.isAfter(startDate)
                            ) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error("Ngày ra không thể bé hơn ngày vào")
                            );
                          },
                        }),
                      ]}
                    >
                      <CdatePicker
                        placeholder="date"
                        label="Đến ngày"
                        showTime
                        style={{ width: "100%", height: "36px" }}
                        format="YYYY-MM-DD HH:mm:ss"
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <h4 style={{ marginBottom: "12px", marginTop: "12px" }}>
                      {t("type")}
                    </h4>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <h4 style={{ marginBottom: "12px", marginTop: "12px" }}>
                      {t("containerSize")}
                    </h4>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="plugType">
                      <Cselect
                        placeholder={t("sType")}
                        style={{ width: "100%", height: "36px" }}
                        defaultValue={1}
                        options={[
                          { value: 1, label: t("currentlyPlugged") },
                          { value: 2, label: t("unplugged") },
                          { value: 3, label: t("plugged") },
                          { value: 4, label: t("pluggedIn") },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="localSztp">
                      <Row>
                        <Checkbox.Group
                          value={checkedValues}
                          defaultValue={defaultCheckedValues}
                          onChange={handleCheckboxChange}
                        >
                          {/* Checkbox "Tất cả" */}
                          <Col span={24} style={{ marginBottom: "8px" }}>
                            <Checkbox value="All">Tất cả</Checkbox>
                          </Col>
                          {/* Checkbox các lựa chọn */}
                          {options.map((option) => (
                            <Col key={option} span={7} className="gutter-row">
                              <Checkbox
                                value={option}
                                disabled={checkedValues.includes("All")}
                              >
                                {option}
                              </Checkbox>
                            </Col>
                          ))}
                        </Checkbox.Group>
                      </Row>
                    </Form.Item>
                  </Col>
                </Row>
              </div>
              <div className="report-container__section2">
                <h4 style={{ marginBottom: "12px" }}>{"F/E"}</h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="status">
                      <Cselect
                        label="Full/Empty"
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: null, label: "*" },
                          { value: "F", label: "Full" },
                          { value: "E", label: "Empty" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="cntrClass">
                      <CntrClassSelect
                        label={t("selectDirection")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="paymentType">
                      <Cselect
                        label={t("selectPayment")}
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: null, label: "*" },
                          { value: "C", label: "Tiền Mặt" },
                          { value: "M", label: "Trả Sau" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <h4 style={{ marginBottom: "12px", marginTop: "12px" }}>
                  {t("payment")}
                </h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="paymentChk">
                      <Cselect
                        placeholder={t("selectMethod")}
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: null, label: "*" },
                          { value: "true", label: "Rồi" },
                          { value: "false", label: "Chưa" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="cusType">
                      <Cselect
                        label={t("selectObjectType")}
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: null, label: "*" },
                          {
                            value: "SHP",
                            label: "Hãng tàu/Hãng khai thác",
                          },
                          { value: "SHA", label: "Đại lý" },
                          { value: "CNS", label: "Chủ hàng" },
                          { value: "FWD", label: "Cty giao nhận" },
                          { value: "TRK", label: "Cty vận tải" },
                          { value: "DIF", label: "Khác" },
                        ]}
                        onChange={(value) => {
                          setCusType(value);
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="oprCode">
                      <CoperatorSelect
                        isAll
                        vatFormat
                        cusType={cusType}
                        label={t("selectType")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col
                    className="gutter-row"
                    span={24}
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "12px",
                    }}
                  >
                    <Button
                      className="query-button"
                      htmlType="submit"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
                        marginLeft: "12px",
                        padding: "18px",
                        border: "1px solid #EFB008",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        backgroundColor: "white",
                        color: "#EFB008",
                      }}
                    >
                      {t("query")}
                    </Button>
                  </Col>
                </Row>
              </div>
            </div>
          </Form>
        }
        content2={
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <InputSearch
                placeholder={t("search")}
                id="filter-text-box"
                onInput={onFilterTextBoxChanged}
              />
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
            />
          </>
        }
      />
    </div>
  );
}

export default ReportReeferContOutput;
