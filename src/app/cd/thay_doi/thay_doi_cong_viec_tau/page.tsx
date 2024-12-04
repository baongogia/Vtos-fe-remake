/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CjobTypeSelect from "@/components/basicUI/CapiSelect/JobTypeSelect";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CwGroupSelect from "@/components/basicUI/CapiSelect/WgroupSelect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRangePicker from "@/components/basicUI/CrangePicker";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoVesselOperation } from "@/model/cd/thay_doi/vesselOperation";
import { getVesselOperation } from "@/services/cd/api";
import { CellValueChangedEvent, ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, message, Row } from "antd";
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
import { toast } from "react-toastify";

interface FormValues {
  searchTerm: string;
  shipKeyFromForm?: string;
  date?: any;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  yardJob?: string;
  oprCD?: string;
  status?: string;
  isoSZTP?: string;
  jobStatus?: string;
  nhom?: string;
  cntrNo?: string;
}

const GateOperationChange: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [editedRows, setEditedRows] = useState<dtoVesselOperation[]>([]); // Track các dòng đã được chỉnh sửa
  const [rowData, setRowData] = useState<dtoVesselOperation[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [searchTerm] = useState("");
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("GateOperationChange");
  const [form] = Form.useForm();
  const fetchVesselOperation = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      fromDate?: string,
      toDate?: string,
      yardJob?: string,
      oprCD?: string,
      status?: string,
      isoSZTP?: string,
      jobStatus?: string,
      nhom?: string,
      cntrNo?: string
    ) => {
      if (!shipKeyFromForm) {
        toast.warning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = searchTerm
          ? [{ key: "cntrNo", type: "ilike", value: searchTerm }]
          : [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        if (status)
          searchFilter.push({
            key: "status",
            type: FilterOperationType.IContains,
            value: status,
          });
        if (isoSZTP)
          searchFilter.push({
            key: "isoSZTP",
            type: FilterOperationType.IContains,
            value: isoSZTP,
          });
        if (jobStatus)
          searchFilter.push({
            key: "jobStatus",
            type: FilterOperationType.IContains,
            value: jobStatus,
          });
        if (nhom)
          searchFilter.push({
            key: "nhom",
            type: FilterOperationType.IContains,
            value: nhom,
          });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        const res = await getVesselOperation(
          searchFilter,
          fromDate,
          toDate,
          yardJob
        );
        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    console.log(values);

    const shipKeyFromForm = form.getFieldValue("shipKey");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    fetchVesselOperation(
      searchTerm,
      shipKeyFromForm,
      fromDate,
      toDate,
      values.yardJob,
      values.oprCD,
      values.status,
      values.isoSZTP,
      values.jobStatus,
      values.nhom,
      values.cntrNo
    );
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrNo",
        headerName: t("containerNumber"),
        editable: false,
      },
      { field: "oprCD", headerName: t("operator"), editable: false },
      { field: "isoSZTP", headerName: t("isoSize"), editable: false },
      { field: "status", headerName: t("feType"), editable: false },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: false,
      },
      {
        field: "cargoType.description",
        headerName: t("cargoType"),
        editable: false,
      },
      {
        field: "isLocal",
        headerName: t("domesticOrForeign"),
        editable: true,
      },
      {
        field: "allJobType.nameQuay",
        headerName: t("jobType"),
        editable: false,
      },
      { field: "wGroup.wGroupName", headerName: t("team"), editable: false },
      { field: "startDate", headerName: t("startDate"), editable: false },
      { field: "fdate", headerName: t("endDate"), editable: false },
      { field: "cMaLoaiPT1", headerName: t("equipment"), editable: true },
      { field: "cMaLoaiPT2", headerName: t("tractor"), editable: true },
      { field: "rs", headerName: t("forklift"), editable: true },
      { field: "remark", headerName: t("notes"), editable: true },
      { field: "sealNo", headerName: t("sealNumber"), editable: true },
      { field: "sealNo1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNo2", headerName: t("sealNumber2"), editable: true },
      {
        field: "position",
        headerName: t("position"),
        editable: false,
        valueGetter: (params: any) => {
          const { cVBay, cVRow, cVTier } = params.data;
          return [cVBay, cVRow, cVTier].filter(Boolean).join("-");
        },
      },
      { field: "jobStatus", headerName: t("jobStatus"), editable: true },
      { field: "poLoading", headerName: t("loadingPort"), editable: true },
      {
        field: "poDischarge",
        headerName: t("dischargePort"),
        editable: true,
      },
      {
        field: "fpoDischarge",
        headerName: t("destinationPort"),
        editable: true,
      },
      {
        field: "deliveryMode.cjModeName",
        headerName: t("plan"),
        editable: false,
      },
      {
        field: "deliveryMethod.dMethodName",
        headerName: t("deliveryMethod"),
        editable: false,
      },
      {
        field: "deliveryModeOut.cjModeName",
        headerName: t("exitPlan"),
        editable: false,
      },
      {
        field: "deliveryMethodOut.dMethodName",
        headerName: t("exitMethod"),
        editable: false,
      },
      { field: "workerCD", headerName: t("workerTeam"), editable: true },
      { field: "updatedBy", headerName: t("employee"), editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader();
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  // Xử lý sự kiện khi thay đổi dữ liệu ô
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

  // Lưu các dòng đã chỉnh sửa
  const onSave = useCallback(() => {
    gridRef.current?.api.stopEditing();
    console.log("All Edited Rows: ", editedRows);
    message.success(t("datasave"));
  }, [editedRows, t]);

  if (!isClient) {
    return null; // Tránh render trên server
  }

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {/* Content */}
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
              <Row
                gutter={12}
                style={{
                  marginBottom: "12px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Col className="gutter-row" span={5}>
                  <Form.Item name="shipKey" style={{ margin: 0 }}>
                    <InputShip onSelectShip={handleSelectShip} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="date" style={{ margin: 0 }}>
                    <CRangePicker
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
                <Col className="gutter-row" span={5}>
                  <Form.Item name="yardJob" style={{ margin: 0 }}>
                    <CjobTypeSelect
                      style={{ width: "100%", height: "36px" }}
                      label={`${t("job")}`}
                      isNameQuay
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="oprCD" style={{ margin: 0 }}>
                    <CoperatorSelect
                      isOpr
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("operator")}`}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Form.Item name="status" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={"F/E"}
                      options={[
                        { label: "F", value: "F" },
                        { label: "E", value: "E" },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={12} style={{ marginBottom: "12px" }}>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="isoSZTP" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={`${t("size")}`}
                      options={[
                        { label: "*", value: "" },
                        { label: "20", value: "20" },
                        { label: "40", value: "40" },
                        { label: "45", value: "45" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="jobStatus" style={{ margin: 0 }}>
                    <Cselect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={t("jobStatus")}
                      options={[
                        { label: "A", value: "A" },
                        { label: "B", value: "B" },
                        { label: "C", value: "C" },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="groupCD" style={{ margin: 0 }}>
                    <CwGroupSelect
                      style={{ width: "100%", height: "36px" }}
                      placeholder={t("group")}
                    />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={5}>
                  <Form.Item name="cntrNo" style={{ margin: 0 }}>
                    <CInputLabel label={t("contnumber")} />
                  </Form.Item>
                </Col>
                <Col className="gutter-row" span={4}>
                  <Button
                    htmlType="submit"
                    className="btn-query"
                    type="default"
                    style={{
                      padding: "17px",
                      border: "1px solid #EFB008",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      backgroundColor: "white",
                      textAlign: "center",
                      color: "#EFB008",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
                  </Button>
                </Col>
              </Row>
            </Form>
          </>
        }
        content2={
          <>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <ActionButtons
                isHideDivider={false}
                isAddDelete
                isDeleteDelete
                onSave={onSave}
              />
            </div>

            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              onCellValueChanged={onCellValueChanged}
              gridRef={gridRef}
              maxRowsVisible={7}
              columnFlex={0}
            />
          </>
        }
      />
    </div>
  );
};

export default GateOperationChange;
