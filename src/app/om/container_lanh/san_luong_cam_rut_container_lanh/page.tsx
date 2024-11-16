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
import moment from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
interface FormValues {
  searchTerm: string;
  datePlugIn?: string;
  datePlugOut?: string;
  oprCode?: string;
  cntrClass?: string;
  paymentType?: string;
  paymentChk?: boolean;
  checkedValues?: string;
  status?: string;
}
function ReportReeferContOutput() {
  const t = useTranslations("ReportReeferContOutput");
  const [isClient, setIsClient] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [rowData, setRowData] = useState<dtoReportReeferInYard[]>([]);
  const [form] = Form.useForm();
  const [newRowsCount, setNewRowsCount] = useState<number>(1);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const gridRef = useRef<AgGridReact>(null);

  // Trạng thái lưu các giá trị đang được check
  // Khai báo kiểu dữ liệu của checkedValues là string[]
  const [checkedValues, setCheckedValues] = useState<string[]>([]);

  const options = ["20", "40", "45"];

  const onChange = (checkedValues: string[]) => {
    if (checkedValues.includes("All")) {
      setCheckedValues(["All", ...options]);
    } else {
      setCheckedValues(checkedValues);
    }
  };

  const fetchReeferContMonitor = useCallback(
    async (
      searchTerm: string = "",
      datePlugIn?: string,
      datePlugOut?: string,
      oprCode?: string,
      cntrClass?: string,
      paymentType?: string,
      paymentChk?: boolean,
      checkedValues?: string,
      status?: string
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

        if (datePlugIn)
          searchFilter.push({
            key: "datePlugIn",
            type: FilterOperationType.Gte,
            value: new Date(datePlugIn).toISOString(),
          });
        if (datePlugOut)
          searchFilter.push({
            key: "datePlugOut",
            type: FilterOperationType.Lte,
            value: new Date(datePlugOut).toISOString(),
          });
        if (oprCode)
          searchFilter.push({ key: "oprCode", type: "=", value: oprCode });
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
            type: FilterOperationType.Contains,
            value: paymentChk,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Contains,
            value: status,
          });
        if (checkedValues)
          searchFilter.push({
            key: "localSZPT",
            type: FilterOperationType.ArrayContains,
            value: checkedValues,
          });

        const res = await getReportReeferInYard(searchFilter);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  const onFinish = (values: FormValues) => {
    console.log(values);
    fetchReeferContMonitor(
      searchTerm,
      values.datePlugIn,
      values.datePlugOut,
      values.oprCode,
      values.cntrClass,
      values.paymentType,
      values.paymentChk,
      values.checkedValues,
      values.status
    );
  };
  // Updated column definitions
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNo"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
      { field: "vessel.shipName", headerName: t("shipName"), editable: false },
      { field: "shipVoy", headerName: t("trip"), editable: false },
      { field: "oprCode", headerName: t("operator"), editable: false },
      {
        field: "cntrClass",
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
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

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
          >
            <div className="report-container">
              <div className="report-container__section1">
                <h4 style={{ marginBottom: "12px" }}>{t("time")}</h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <Form.Item
                      name="datePlugIn"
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
                        placeholder="Từ ngày"
                        style={{ width: "100%", height: "36px" }}
                        format="YYYY-MM-DD"
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item
                      name="datePlugOut"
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
                        placeholder="Đến ngày"
                        style={{ width: "100%", height: "36px" }}
                        format="YYYY-MM-DD"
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
                    <Cselect
                      placeholder={t("sType")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: "1", label: t("currentlyPlugged") },
                        { value: "2", label: t("unplugged") },
                        { value: "3", label: t("plugged") },
                        { value: "4", label: t("pluggedIn") },
                      ]}
                    />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="localSZPT">
                      <Row>
                        <Checkbox.Group
                          value={checkedValues}
                          onChange={onChange}
                        >
                          <Col style={{ marginBottom: "8px" }} span={24}>
                            <Checkbox
                              value="All"
                              onChange={() => {
                                setCheckedValues(
                                  checkedValues.includes("All")
                                    ? []
                                    : ["All", ...options]
                                );
                              }}
                            >
                              Tất cả
                            </Checkbox>
                          </Col>
                          {options.map((option) => (
                            <Col className="gutter-row" span={7}>
                              <Checkbox
                                key={option} // Thêm prop "key" cho từng checkbox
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
                <h4 style={{ marginBottom: "12px" }}>{t("status")}</h4>
                <Row gutter={12}>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="status">
                      <Cselect
                        placeholder="Full/Empty"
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
                        placeholder={t("selectDirection")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <Form.Item name="paymentType">
                      <Cselect
                        placeholder={t("selectPayment")}
                        style={{ width: "100%", height: "36px" }}
                        options={[
                          { value: null, label: "*" },
                          { value: "Tiền Mặt", label: "Tiền Mặt" },
                          { value: "Trả Sau", label: "Trả Sau" },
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
                    <Cselect
                      placeholder={t("selectObjectType")}
                      style={{ width: "100%", height: "36px" }}
                      options={[
                        { value: null, label: "*" },
                        {
                          value: "Hãng tàu/Hãng khai thác",
                          label: "Hãng tàu/Hãng khai thác",
                        },
                        { value: "Đại lý", label: "Đại lý" },
                        { value: "Chủ hàng", label: "Chủ hàng" },
                        { value: "Cty giao nhận", label: "Cty giao nhận" },
                        { value: "Cty vận tải", label: "Cty vận tải" },
                        { value: "Khác", label: "Khác" },
                      ]}
                    />
                  </Col>
                  <Col className="gutter-row" span={8}>
                    <CoperatorSelect
                      isOwner
                      vatFormat
                      placeholder={t("selectType")}
                      style={{ width: "100%", height: "36px" }}
                    />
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
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <InputSearch
                placeholder={t("search")}
                onSearch={onSearch}
                onPressEnter={() => form.submit()}
              />
              <ActionButtons
                onAdd={addRow}
                onDelete={deleteRow}
                onSave={onSave}
                isAddDelete
                isDeleteDelete
                isSaveHidden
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
