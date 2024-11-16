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
import { dtoReportStorageReefer } from "@/model/om/container_lanh/reportStorageReefer";
import { getReportStorageReefer } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, Modal, Radio, Row } from "antd";
import moment, { Moment } from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
interface FormValues {
  searchTerm: string;
  datePlugIn?: string;
  datePlugOut?: string;
  oprCode?: string;
  isoSZTP?: string;
  cntrClass?: string;
  status?: string;
  month?: number;
  year?: number | Moment;
  selectedRadio?: string;
  huongCam?: string;
}
function ReportElectricalOutput() {
  const t = useTranslations("ReportElectricalOutput");
  const [isClient, setIsClient] = useState(false);
  // const [editedRows, setEditedRows] = useState<ReportReferOutput[]>([]);
  const [rowData, setRowData] = useState<dtoReportStorageReefer[]>([]);
  const [form] = Form.useForm();
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);
  const [selectedRadio, setSelectedRadio] = useState("dateRange");
  const [searchTerm, setSearchTerm] = useState("");
  const fetchReeferContMonitor = useCallback(
    async (
      searchTerm: string = "",
      datePlugIn: string = "",
      datePlugOut: string = "",
      oprCode: string = "",
      isoSZTP: string = "",
      cntrClass: string = "",
      status: string = "",
      month?: number,
      year?: number,
      selectedRadio?: string,
      huongCam?: string
    ) => {
      try {
        const searchFilter: any = searchTerm
          ? [
              {
                key: "cntrNo",
                type: "ilike",
                value: searchTerm,
              },
            ]
          : [];

        if (datePlugIn)
          searchFilter.push({
            key: "datePlugIn",
            type: ">=",
            value: datePlugIn,
          });
        if (datePlugOut)
          searchFilter.push({
            key: "datePlugOut",
            type: ">=",
            value: datePlugOut,
          });
        if (oprCode)
          searchFilter.push({
            key: "oprCode",
            type: FilterOperationType.Contains,
            value: oprCode,
          });
        if (isoSZTP)
          searchFilter.push({
            key: "isoSZTP",
            type: FilterOperationType.Contains,
            value: isoSZTP,
          });
        if (cntrClass)
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.Contains,
            value: cntrClass,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Contains,
            value: status,
          });
        if (
          huongCam &&
          huongCam.length > 0 &&
          huongCam?.includes("All") === false
        )
          searchFilter.push({
            key: "chuongCam",
            type: FilterOperationType.InStrings,
            value: huongCam,
          });
        // Tạo đối số gọi API với month và year chỉ khi có giá trị
        const queryParams: any[] = [searchFilter];
        if (selectedRadio === "monthYear") {
          if (month !== undefined) {
            queryParams.push(month);
          }
          if (year !== undefined) {
            queryParams.push(year);
          }
        }

        const res = await getReportStorageReefer(...queryParams);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  const handleRadioChange = (value: any) => {
    setSelectedRadio(value);
  };
  const onFinish = (values: FormValues) => {
    console.log(values);
    // Kiểm tra và lấy giá trị month, year nếu có
    const month = values.month ? Number(values.month) : undefined; // Trả về undefined nếu không có giá trị
    const year = values.year
      ? (values.year as moment.Moment).year()
      : moment().year(); // Trả về undefined nếu không có giá trị
    fetchReeferContMonitor(
      searchTerm,
      values.datePlugIn,
      values.datePlugOut,
      values.oprCode,
      values.isoSZTP,
      values.cntrClass,
      values.status,
      month,
      year,
      selectedRadio,
      values.huongCam
    );
  };
  // Handle search input
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "select", headerName: t("select") },
      { field: "shipCode", headerName: t("shipNo"), editable: true },
      { field: "shipVoy", headerName: t("trip"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "oprCode", headerName: t("operator"), editable: true },
      { field: "haiMuoi", headerName: "20", editable: true },
      { field: "bonMuoi", headerName: "40", editable: true },
      { field: "isoSZTP", headerName: t("isoSize"), editable: true },
      { field: "status", headerName: t("status"), editable: true },
      { field: "huong", headerName: t("direction"), editable: true },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
        },
      },
      {
        field: "datePlugOut",
        headerName: t("unplugDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY") : "";
        },
      },
      { field: "soGioThucTe", headerName: t("realTimePlug"), editable: true },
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

  const onSave = useCallback(() => {
    // gridRef.current?.api.stopEditing();
    // console.log("allEditedRows", editedRows);
    // message.success(t("dataSaved"));
  }, []);

  const addRow = useCallback(() => {
    setIsModalVisible(true); // Show modal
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
          <>
            <Form
              form={form}
              onFinish={onFinish}
              className="from-quey"
              layout="vertical"
            >
              <h4 style={{ marginBottom: "12px" }}>Thời gian tập hợp</h4>
              <div className="container" style={{ maxWidth: "1950px" }}>
                <div className="container__section1">
                  <Row gutter={12} className="container__rows">
                    <Col className="gutter-row" span={1}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "dateRange"}
                          onChange={() => handleRadioChange("dateRange")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={11}>
                      <Form.Item
                        name="datePlugIn"
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const endDate = getFieldValue("datePlugOut");
                              if (
                                !value ||
                                !endDate ||
                                value.isBefore(endDate)
                              ) {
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
                          disabled={selectedRadio !== "dateRange"}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={11}>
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
                          disabled={selectedRadio !== "dateRange"}
                          format="YYYY-MM-DD"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={12}>
                    <Col className="gutter-row" span={1}>
                      <div className="container__radio">
                        <Radio
                          checked={selectedRadio === "monthYear"}
                          onChange={() => handleRadioChange("monthYear")}
                        />
                      </div>
                    </Col>
                    <Col className="gutter-row" span={11}>
                      <Form.Item name="month">
                        <Cselect
                          placeholder="Chọn tháng"
                          style={{ width: "100%", height: "36px" }}
                          showSearch
                          disabled={selectedRadio !== "monthYear"}
                          options={[
                            { value: 1, label: "Tháng 1" },
                            { value: 2, label: "Tháng 2" },
                            { value: 3, label: "Tháng 3" },
                            { value: 4, label: "Tháng 4" },
                            { value: 5, label: "Tháng 5" },
                            { value: 6, label: "Tháng 6" },
                            { value: 7, label: "Tháng 7" },
                            { value: 8, label: "Tháng 8" },
                            { value: 9, label: "Tháng 9" },
                            { value: 10, label: "Tháng 10" },
                            { value: 11, label: "Tháng 11" },
                            { value: 12, label: "Tháng 12" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={11}>
                      <Form.Item name="year">
                        <CdatePicker
                          placeholder="Chọn năm"
                          picker="year"
                          disabled={selectedRadio !== "monthYear"}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
                <div className="container__section2">
                  <Row gutter={12} className="rows">
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="oprCode">
                        <CoperatorSelect
                          isOpr
                          placeholder={t("operator")}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="isoSZTP">
                        <Cselect
                          placeholder={t("isoSize")}
                          style={{ width: "100%", height: "36px" }}
                          options={[
                            { value: null, label: "*" },
                            { value: "20", label: "20" },
                            { value: "40", label: "40" },
                            { value: "45", label: "45" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="status">
                        <Cselect
                          placeholder="Full/Empty"
                          style={{ width: "100%", height: "36px" }}
                          options={[
                            { value: "F", label: "Full" },
                            { value: "E", label: "Empty" },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row" span={6}>
                      <Form.Item name="cntrClass">
                        <CntrClassSelect
                          placeholder={t("direction")}
                          style={{ width: "100%", height: "36px" }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="gutter-row col-space" span={21}>
                      <Form.Item name="huongCam">
                        <Cselect
                          mode="multiple"
                          placeholder={t("plugDirection")}
                          style={{ width: "100%", height: "36px" }}
                          defaultValue={["All"]}
                          options={[
                            { value: "All", label: "Chọn tất cả" },
                            { value: "HC", label: "HC : Hạ container" },
                            { value: "VC", label: "VC : Vào cổng" },
                            { value: "DT", label: "DT : Dỡ tàu" },
                            {
                              value: "SI",
                              label: "SI : Plugin for Stuffing",
                            },
                            { value: "PI", label: "PI : Plugin for PTI" },
                            {
                              value: "CI",
                              label: "CI : Plugin for Pre-cool",
                            },
                            {
                              value: "BI",
                              label: "BI : Plugin for PTI and Pre-cool",
                            },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col
                      className="gutter-row"
                      span={3}
                      style={{ display: "flex", justifyContent: "end" }}
                    >
                      <Button
                        htmlType="submit"
                        className="query-button"
                        icon={<AiOutlineLoading3Quarters />}
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          marginTop: "12px",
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
          </>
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
                isDeleteDelete
                isSaveHidden
                isAddDelete
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={10}
            />
          </>
        }
      />
    </div>
  );
}

export default ReportElectricalOutput;
