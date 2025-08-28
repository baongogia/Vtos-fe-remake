/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { showError, showWarning } from "@/hooks/useNotification";
import { dtoReeferMonitorDetail } from "@/model/om/container_lanh/reeferMonitorDetail";
import { getReeferMonitorDetail } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
interface FormValues {
  shipKeyFromForm?: string;
  cntrNo?: string;
  oprCode?: string;
  cntrClass?: string;
  valueRadio?: string;
  owner?: string;
  fromDate?: string;
  toDate?: string;
  printDate?: string;
}
function ReeferMonitorHistory() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ReeferMonitorHistory");
  const [isClient, setIsClient] = useState(false);
  const [valueRadio, setValueRadio] = useState();
  const [form] = Form.useForm();
  const [rowData, setRowData] = useState<dtoReeferMonitorDetail[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const fetchReeferContMonitor = useCallback(
    async (
      shipKeyFromForm?: string,
      cntrNo?: string,
      oprCode?: string,
      cntrClass?: string,
      value?: string,
      owner?: string,
      fromDate?: string | undefined, // Explicitly allow undefined or string
      toDate?: string | undefined,
      printDate?: string
    ) => {
      if (!shipKeyFromForm) {
        showWarning(mes("warning.selectShipFirst"));
        return;
      }
      try {
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });

        if (fromDate) {
          searchFilter.push({
            key: "dateIn",
            type: FilterOperationType.Gte,
            value: new Date(fromDate).toISOString(),
          });
        }
        if (toDate) {
          searchFilter.push({
            key: "dateIn",
            type: FilterOperationType.Lte,
            value: new Date(toDate).toISOString(),
          });
        }
        if (value === "inYard") {
          if (fromDate) {
            const fromDateObj = new Date(fromDate);
            if (!isNaN(fromDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateIn",
                type: FilterOperationType.Gte,
                value: fromDateObj.toISOString(),
              });
            }
          }

          // Check if toDate is valid before using it
          if (toDate) {
            const toDateObj = new Date(toDate);
            if (!isNaN(toDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateIn",
                type: FilterOperationType.Lte,
                value: toDateObj.toISOString(),
              });
            }
          }
        }
        if (value === "stacking") {
          if (fromDate) {
            const fromDateObj = new Date(fromDate);
            if (!isNaN(fromDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateOut",
                type: FilterOperationType.Gte,
                value: fromDateObj.toISOString(),
              });
            }
          }

          // Check if toDate is valid before using it
          if (toDate) {
            const toDateObj = new Date(toDate);
            if (!isNaN(toDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateOut",
                type: FilterOperationType.Lte,
                value: toDateObj.toISOString(),
              });
            }
          }
        }
        if (value === "outYard") {
          if (fromDate) {
            const fromDateObj = new Date(fromDate);
            if (!isNaN(fromDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateIn",
                type: FilterOperationType.Gte,
                value: fromDateObj.toISOString(),
              });
            }
          }

          // Check if toDate is valid before using it
          if (toDate) {
            const toDateObj = new Date(toDate);
            if (!isNaN(toDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateIn",
                type: FilterOperationType.Lte,
                value: toDateObj.toISOString(),
              });
            }
          }
          searchFilter.push({
            key: "dateOut",
            type: FilterOperationType.EqNull,
            value: "",
          });
          if (toDate) {
            const toDateObj = new Date(toDate);
            if (!isNaN(toDateObj.getTime())) {
              // Ensure it's a valid date
              searchFilter.push({
                key: "dateout",
                type: FilterOperationType.Lte,
                value: toDateObj.toISOString(),
              });
            }
          }
        }
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.IContains,
            value: cntrNo,
          });
        if (oprCode)
          searchFilter.push({
            key: "oprCode",
            type: FilterOperationType.IContains,
            value: oprCode,
          });
        if (cntrClass)
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.IContains,
            value: cntrClass,
          });
        if (owner)
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.IContains,
            value: owner,
          });
        if (printDate)
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.IContains,
            value: new Date(printDate).toISOString(),
          });

        const res = await getReeferMonitorDetail(searchFilter);

        setRowData(res.data.data);
      } catch (error: any) {
        showError(error.response?.data || "Error fetching data");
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
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchReeferContMonitor(
      shipKeyFromForm,
      values.cntrNo,
      values.oprCode,
      values.cntrClass,
      valueRadio,
      values.owner,
      values.fromDate,
      values.toDate,
      values.printDate
    );
  };
  const onChange = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValueRadio(e.target.value);
  };

  const coldReeferColumnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrDetailMaster.cusCD",
        headerName: t("owner"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("containerNo"), editable: true, cellEditorParams: { maxLength: 11 } },
      {
        field: "cntrDetailMaster.isoSztp",
        headerName: t("isoSize"),
        editable: true,
      },
      { field: "oprCode", headerName: t("operator"), editable: true },
      { field: "cntrClass", headerName: t("direction"), editable: true },
      {
        field: "cntrDetailMaster.vesselSchedule.vessel.shipName",
        headerName: t("shipName"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.vesselSchedule.imVoy",
        headerName: t("imVoy"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.vesselSchedule.exVoy",
        headerName: t("outVoy"),
        editable: true,
      },
      {
        field: "yardPosition",
        headerName: t("yardPosition"),
        editable: true,
        valueGetter: (params: any) => {
          const { Block, cBay, cRow, cTier } = params.data;
          return [Block, cBay, cRow, cTier].filter(Boolean).join("-");
        },
      },
      { field: "cmdCD", headerName: t("product"), editable: true },
      { field: "inTemp", headerName: t("plugTem"), editable: true },
      {
        field: "datePlugIn",
        headerName: t("plugDate"),
        editable: true,
        valueFormatter: (params) => {
          const date = dayjs(params.value);
          return date.isValid() ? date.utc().format("DD/MM/YYYY hh:mm:ss") : "";
        },
      },
      {
        field: "cntrRfDTL.temperature",
        headerName: t("temperature"),
        editable: true,
      },
      {
        field: "cntrRfDTL.engineStatus",
        headerName: t("machineStatus"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
    ],
    [t]
  );

  // Column definitions for pluggedIn
  const pluggedInColumnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrDetailMaster.vesselSchedule.vessel.shipName",
        headerName: t("shipName"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.vesselSchedule.imVoy",
        headerName: t("imVoy"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.vesselSchedule.exVoy",
        headerName: t("outVoy"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("containerNo"), editable: true, cellEditorParams: { maxLength: 11 } },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.isoSztp",
        headerName: t("isoSize"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.status",
        headerName: t("direction2"),
        editable: true,
      },
      {
        field: "cntrRfDTL.checkDate",
        headerName: t("testDate"),
        editable: true,
      },
      { field: "cntrRfDTL.note", headerName: t("note"), editable: true },
    ],
    [t]
  );
  // Handle ship selection and update shipKey
  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  useEffect(() => {
    setIsClient(true);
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
          >
            <div className="history-container">
              <div className="history-container__section1">
                <Row gutter={12}>
                  <Form.Item name="shipKey">
                    <InputShip
                      onSelectShip={handleSelectShip}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Form.Item>
                  <Col className="gutter-row rows-gap" span={24}>
                    <Form.Item name="">
                      <Radio.Group onChange={onChange} value={valueRadio}>
                        <CRadio value="inYard">{t("inYard")}</CRadio>
                        <CRadio value="stacking">{t("stacking")}</CRadio>
                        <CRadio value="outYard">{t("outYard")}</CRadio>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                </Row>
              </div>
              <div className="history-container__section2">
                <Row gutter={12} className="rows">
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="oprCode">
                      <CoperatorSelect
                        isOpr
                        placeholder={t("operator")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="cntrNo">
                      <CInputLabel
                        label={t("containerNo")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="owner">
                      <CoperatorSelect
                        isOwner
                        nameFormat
                        placeholder={t("selectDeliveryPerson")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="cntrClass">
                      <CntrClassSelect
                        placeholder={t("selectDirection")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
              <div className="history-container__section3">
                <Row gutter={12}>
                  <Col className="gutter-row" span={12}>
                    <Form.Item name="fromDate">
                      <CdatePicker
                        showTime
                        label={t("fromDate")}
                        placeholder={t("monthYear")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>

                  <Col className="gutter-row" span={12}>
                    <Form.Item name="toDate">
                      <CdatePicker
                        showTime
                        label={t("toDate")}
                        placeholder={t("selectYear")}
                        style={{
                          width: "100%",
                          height: "36px",
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <Form.Item name="printDate">
                      <CdatePicker
                        label={t("printDate")}
                        showTime
                        placeholder={t("printDate")}
                        style={{ width: "100%", height: "36px" }}
                      />
                    </Form.Item>
                  </Col>
                  <Col
                    className="gutter-row"
                    span={12}
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "12px",
                    }}
                  >
                    <Button
                      htmlType="submit"
                      className="query-button"
                      icon={<AiOutlineLoading3Quarters />}
                      style={{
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
            ></div>
            <>
              <div>
                <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
                  {t("coldReefer")}
                </h3>
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={coldReeferColumnDefs}
                  gridRef={gridRef}
                  maxRowsVisible={4}
                  showSearch={true}
                  inputSearchProps={{
                    id: "filter-text-box",
                    placeholder: t("search"),
                    onInput: onFilterTextBoxChanged,
                  }}
                />
              </div>
              <div style={{ marginTop: "12px" }}>
                <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
                  {t("electricPlug")}
                </h3>
                <AgGridComponent
                  rowData={rowData}
                  columnDefs={pluggedInColumnDefs}
                  gridRef={gridRef}
                  maxRowsVisible={5}
                  showSearch={true}
                  inputSearchProps={{
                    id: "filter-text-box",
                    placeholder: t("search"),
                    onInput: onFilterTextBoxChanged,
                  }}
                />
              </div>
            </>
          </>
        }
      />
    </div>
  );
}

export default ReeferMonitorHistory;
