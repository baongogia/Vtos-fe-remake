/* eslint-disable react/jsx-key */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { dtoReportReeferInYard } from "@/model/om/container_lanh/reportReeferInYard";
import { getPayerType, getReportReeferInYard } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Checkbox, Col, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import utc from "dayjs/plugin/utc";
import CRangePicker from "@/components/basicUI/CrangePicker";
import { showError } from "@/hooks/useNotification";
dayjs.extend(utc);
interface FormValues {
  fromDate: string;
  toDate: string;
  typePlug: string;
  size: string[];
  status?: string;
  cntrClass?: string;
  httt?: string;
  oprCD?: string;
  isPaid?: boolean;
  paymentObject?: string;
}
function ReportReeferContOutput() {
  const t = useTranslations("ReportReeferContOutput");
  const [isClient, setIsClient] = useState(false);
  const [cusType, setCusType] = useState("");
  const [rowData, setRowData] = useState<dtoReportReeferInYard[]>([]);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const options = ["20", "40", "45"];
  const defaultCheckedValues = ["ALL"];
  // Khai báo kiểu dữ liệu của checkedValues là string[]
  const [checkedValues, setCheckedValues] =
    useState<string[]>(defaultCheckedValues);
  const [operators, setOperators] = useState<any[]>([]);

  // Hàm xử lý khi giá trị thay đổi
  const handleCheckboxChange = (values: string[]) => {
    if (values.includes("ALL")) {
      setCheckedValues(["ALL", ...options]);
    } else {
      setCheckedValues(values);
    }
  };

  const fetchReeferContMonitor = useCallback(
    async (
      fromDate: string,
      toDate: string,
      typePlug: string,
      size: string[],
      status?: string,
      cntrClass?: string,
      httt?: string,
      oprCD?: string,
      isPaid?: boolean,
      paymentObject?: string
    ) => {
      try {
        const res = await getReportReeferInYard(
          fromDate,
          toDate,
          typePlug,
          size,
          status,
          cntrClass,
          httt,
          oprCD,
          isPaid,
          paymentObject
        );

        setRowData(res.data.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const fetchPayerType = useCallback(async (payerType: string) => {
    try {
      const res = await getPayerType(payerType);
      setOperators(res.data.data);
    } catch (error: any) {
      showError(error.response?.data || "Error fetching data");
    }
  }, []);

  useEffect(() => {
    if (cusType) {
      fetchPayerType(cusType);
    }
  }, [cusType, fetchPayerType]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const onFinish = (values: FormValues) => {
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchReeferContMonitor(
      fromDate, // Chuyển đổi giá trị
      toDate, // Chuyển đổi giá trị
      values.typePlug,
      checkedValues,
      values.status,
      values.cntrClass,
      values.httt,
      values.oprCD,
      values.isPaid,
      values.paymentObject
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
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "datePlugOut",
        headerName: t("unPlugDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "dateOut",
        headerName: t("yardOutDate"),
        editable: false,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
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
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {/* <h4 style={{ marginBottom: "12px" }}>{t("time")}</h4> */}
              <Row gutter={12}>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="filterDateRange">
                    <CRangePicker
                      label={[t("fromDate"), t("toDate")]}
                      placeholder={["", ""]}
                      style={{ width: "100%", height: "36px" }}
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
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="status">
                    <Cselect
                      label={t("fullEmpty")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        { value: "F", label: t("full") },
                        { value: "E", label: t("empty") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="cntrClass">
                    <CntrClassSelect
                      label={t("selectDirection")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="httt">
                    <Cselect
                      label={t("selectPayment")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        { value: "M", label: t("cash") },
                        { value: "C", label: t("payLater") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col style={{ width: "20%" }}>
                  <Form.Item name="oprCD">
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: 36 }}
                      label={t("oprCD")}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={12}>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="typePlug">
                    <Cselect
                      label={t("sType")}
                      style={{ width: "100%", height: "36px" }}
                      defaultValue="PLUGINUNPLUGOUT"
                      options={[
                        {
                          value: "PLUGINUNPLUGOUT",
                          label: t("currentlyPlugged"),
                        },
                        { value: "PLUGOUT", label: t("unplugged") },
                        { value: "PLUGIN", label: t("plugged") },
                        { value: "CAMDIENTRONGKY", label: t("pluggedIn") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="size">
                    <Row>
                      <Checkbox.Group
                        value={checkedValues}
                        defaultValue={defaultCheckedValues}
                        onChange={handleCheckboxChange}
                      >
                        <Col
                          span={24}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            flexWrap: "wrap",
                          }}
                        >
                          <h4>{t("containerSize")}</h4>
                          <div style={{ display: "flex" }}>
                            <Checkbox value="ALL">Tất cả</Checkbox>
                            {options.map((option) => (
                              <Checkbox
                                value={option}
                                disabled={checkedValues.includes("ALL")}
                              >
                                {option}
                              </Checkbox>
                            ))}
                          </div>
                        </Col>

                        {/* Checkbox các lựa chọn */}
                      </Checkbox.Group>
                    </Row>
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="isPaid">
                    <Cselect
                      placeholder={t("selectMethod")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        { value: "true", label: t("yes") },
                        { value: "false", label: t("no") },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="cusType">
                    <Cselect
                      label={t("selectObjectType")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        {
                          value: "SHP",
                          label: t("shipOperatorBrand"),
                        },
                        { value: "SHA", label: t("shipAgent") },
                        { value: "CNS", label: t("consignee") },
                        { value: "FWD", label: t("forwarder") },
                        { value: "TRK", label: t("trucker ") },
                        { value: "DIF", label: t("diff") },
                      ]}
                      onChange={(value) => {
                        setCusType(value);
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" style={{ width: "20%" }}>
                  <Form.Item name="paymentObject">
                    <Cselect
                      placeholder={t("selectType")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { key: "0", value: null, label: "*" },
                        ...operators.map((operator, index) => {
                          return {
                            key: `${operator.value}-${index}`,
                            value: operator.value,
                            label: operator.label,
                          };
                        }),
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col
                  className="gutter-row"
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    width: "100%",
                    marginTop: "11px",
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
            ></div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default ReportReeferContOutput;
