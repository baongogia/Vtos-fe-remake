/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CntrClassSelect from "@/components/basicUI/CapiSelect/CntrClass";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoReeferMonitorDetail } from "@/model/om/container_lanh/reeferMonitorDetail";
import { getReeferMonitorDetail } from "@/services/om/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Radio, Row } from "antd";
import { RadioChangeEvent } from "antd/lib";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
interface FormValues {
  searchTerm: string;
  shipKeyFromForm?: string;
  cntrNo?: string;
  oprCode?: string;
  cntrClass?: string;
}
function ReeferMonitorHistory() {
  const mes = useTranslations("HandleNotion");
  const t = useTranslations("ReeferMonitorHistory");
  const [isClient, setIsClient] = useState(false);
  const [value, setValue] = useState();
  const [form] = Form.useForm();
  const [searchTerm, setSearchTerm] = useState("");
  const [rowData, setRowData] = useState<dtoReeferMonitorDetail[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const fetchReeferContMonitor = useCallback(
    async (
      searchTerm: string = "",
      shipKeyFromForm?: string,
      cntrNo?: string,
      oprCode?: string,
      cntrClass?: string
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

        // if (datePlugIn)
        //   searchFilter.push({
        //     key: "datePlugIn",
        //     type: FilterOperationType.Gte,
        //     value: new Date(datePlugIn).toISOString(),
        //   });
        if (cntrNo)
          searchFilter.push({
            key: "cntrNo",
            type: FilterOperationType.Eq,
            value: cntrNo,
          });
        if (oprCode)
          searchFilter.push({
            key: "oprCode",
            type: FilterOperationType.Eq,
            value: oprCode,
          });
        if (cntrClass)
          searchFilter.push({
            key: "cntrClass",
            type: FilterOperationType.Eq,
            value: String(`"${cntrClass}"`),
          });

        const res = await getReeferMonitorDetail(searchFilter);

        setRowData(res.data.data);
      } catch (error: any) {
        toast.error(error.response?.data || "Error fetching data");
      }
    },
    []
  );
  const onFinish = (values: FormValues) => {
    console.log(values);
    const shipKeyFromForm = form.getFieldValue("shipKey");
    fetchReeferContMonitor(
      searchTerm,
      shipKeyFromForm,
      values.cntrNo,
      values.oprCode,
      values.cntrClass
    );
  };
  const onChange = (e: RadioChangeEvent) => {
    console.log("radio checked", e.target.value);
    setValue(e.target.value);
  };
  const onSearch = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const coldReeferColumnDefs: ColDef[] = useMemo(
    () => [
      {
        field: "cntrDetailMaster.cusCD",
        headerName: t("owner"),
        editable: true,
      },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      {
        field: "cntrDetailMaster.isoSZTP",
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
      { field: "datePlugIn", headerName: t("plugDate"), editable: true },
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
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      {
        field: "classMode.className",
        headerName: t("direction"),
        editable: true,
      },
      {
        field: "cntrDetailMaster.isoSZTP",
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
                      <Radio.Group onChange={onChange} value={value}>
                        <CRadio value={1}>{t("inYard")}</CRadio>
                        <CRadio value={2}>{t("stacking")}</CRadio>
                        <CRadio value={3}>{t("outYard")}</CRadio>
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
                    <Form.Item name="">
                      <CoperatorSelect
                        isOwner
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
                    <CdatePicker
                      placeholder={t("monthYear")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row" span={12}>
                    <CdatePicker
                      placeholder={t("selectYear")}
                      style={{ width: "100%", height: "36px" }}
                    />
                  </Col>
                  <Col className="gutter-row rows-gap" span={12}>
                    <CdatePicker
                      placeholder={t("printDate")}
                      style={{ width: "100%", height: "36px" }}
                    />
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
            >
              <InputSearch
                placeholder={t("search")}
                onSearch={onSearch}
                onPressEnter={() => form.submit()}
              />
            </div>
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
