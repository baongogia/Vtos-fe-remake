/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoReportReeferConfirm } from "@/model/om/container_lanh/reportReeferConfirm";
import { getReportReeferConfirm } from "@/services/om/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, InputNumber, message, Modal, Row } from "antd";
import dayjs from "dayjs";
import "./index.scss";
import moment, { Moment } from "moment";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
interface FormValues {
  shipKeyFromForm?: string;
  isoSztp?: string;
  cntrClass?: string;
  status?: string;
  month?: number;
  year?: number | Moment;
}
function ReeferElectricityUsageHours() {
  const t = useTranslations("ReeferElectricityUsageHours");
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoReportReeferConfirm[]>([]);
  const [rowData, setRowData] = useState<dtoReportReeferConfirm[]>([]);
  const [newRowsCount, setNewRowsCount] = useState<number>(1); // Rows to add
  const [isModalVisible, setIsModalVisible] = useState(false); // Modal visibility
  const gridRef = useRef<AgGridReact>(null);
  const mes = useTranslations("HandleNotion");
  // Fetch data based on shipKey and search criteria
  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      isoSztp?: string,
      cntrClass?: string,
      status?: string,
      month?: number,
      year?: number
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: FilterOperationType.Eq,
            value: shipKeyFromForm,
          });
        if (isoSztp)
          searchFilter.push({
            key: "isoSztp",
            type: FilterOperationType.IContains,
            value: isoSztp,
          });
        if (cntrClass) {
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.Contains,
            value: cntrClass,
          });
        }
        if (status) {
          searchFilter.push({
            key: "status",
            type: FilterOperationType.Contains,
            value: status,
          });
        }
        // Tạo đối số gọi API với month và year chỉ khi có giá trị
        const queryParams: any[] = [searchFilter];
        if (month !== undefined) {
          queryParams.push(month);
        }
        if (year !== undefined) {
          queryParams.push(year);
        }
        const res = await getReportReeferConfirm(...queryParams);

        setRowData(res.data.data);
        if (rowData.length <= 0) {
          toast.warning(mes("nofind"));
        } else {
          toast.success(mes("successs"));
        }
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    [mes, rowData]
  );
  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  const onFinish = (values: FormValues) => {
    console.log(values);
    const shipKeyFromForm = form.getFieldValue("shipKey");

    // Đảm bảo month luôn có giá trị hợp lệ
    // Kiểm tra và lấy giá trị month, year nếu có
    const month = values.month ? Number(values.month) : undefined; // Trả về undefined nếu không có giá trị
    const year = values.year
      ? (values.year as moment.Moment).year()
      : moment().year(); // Trả về undefined nếu không có giá trị

    fetchData(
      shipKeyFromForm,
      values.isoSztp,
      values.cntrClass,
      values.status,
      month,
      year
    );
  };

  // const [shipKey, setShipKey] = useState("");
  const [form] = Form.useForm();
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "haiMuoi", headerName: "20", editable: true },
      { field: "bonMuoi", headerName: "40", editable: true },
      { field: "shipNameVoy", headerName: t("shipTrip"), editable: true },
      {
        field: "vesselSchedule.berthDate",
        headerName: t("arrivalDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      {
        field: "datePlugOut",
        headerName: t("unplugDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = moment(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY HH:MM:SS") : "";
        },
      },
      { field: "soGioThucTe", headerName: t("hour"), editable: true },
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

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    setEditedRows((prev) => {
      const existingRow = prev.find((row) => row.cntrNo === event.data.cntrNo);
      if (existingRow) {
        return prev.map((row) =>
          row.cntrNo === event.data.cntrNo ? { ...event.data } : row
        );
      }
      return [...prev, { ...event.data }];
    });
  }, []);

  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("allEditedRows", editedRows);
    message.success(t("dataSaved"));
  }, [editedRows, t]);

  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const handleModalOk = useCallback(() => {}, []);

  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Hide modal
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
          >
            <div>
              <Row gutter={12}>
                <Col className="gutter-row" span={3} md={6} xl={3}>
                  <Form.Item name="month">
                    <Cselect
                      placeholder="Chọn tháng"
                      style={{ width: "100%", height: "36px" }}
                      showSearch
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
                <Col className="gutter-row" span={3} md={6} xl={3}>
                  <Form.Item name="year">
                    <CdatePicker
                      defaultValue={dayjs()}
                      placeholder="Chọn năm"
                      picker="year"
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4} md={6} xl={4}>
                  <Form.Item name="shipKey">
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3} md={6} xl={3}>
                  <Form.Item name="isoSztp">
                    <CInputLabel
                      label={t("inputSize")}
                      style={{ width: "100%", height: "36px " }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3} md={6} xl={3}>
                  <Form.Item name="status">
                    <Cselect
                      label={mes("selectStatus")}
                      style={{ width: "100%", height: "36px " }}
                      options={[
                        { value: null, label: "*" },
                        { value: "L", label: "Hàng nội" },
                        { value: "F", label: "Hàng ngoại" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3} md={6} xl={3}>
                  <Form.Item name="">
                    <CoperatorSelect
                      isAll
                      label={t("selectShipCompany")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={3} md={6} xl={3}>
                  <Form.Item name="cntrClasss">
                    <CntrClassSelect
                      label={t("selectDirection")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={2} md={6} xl={2}>
                  <Button
                    htmlType="submit"
                    className="query-button"
                    icon={<AiOutlineLoading3Quarters />}
                    style={{
                      height: 36,
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      color: "#EFB008",
                      width: "100%",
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
            >
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={12}
              columnFlex={0}
              showSearch={true}
              inputSearchProps={{
                id: "filter-text-box",
                placeholder: t("search"),
                onInput: onFilterTextBoxChanged,
              }}
              showActionButtons={true}
              actionButtonsProps={{
                onDelete: deleteRow,
                onSave: onSave,
                showAddRowsModal: true,
                modalInitialCount: 1,
                // buttonProps: buttonProps,
                onModalOk: handleModalOk,
              }}
            />
          </>
        }
      />
    </div>
  );
}

export default ReeferElectricityUsageHours;
