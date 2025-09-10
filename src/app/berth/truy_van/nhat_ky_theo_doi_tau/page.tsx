/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CoperatorSelect from "@/components/basicUI/CapiSelect/OperatorSelect";
import CselectVesselType from "@/components/basicUI/CapiSelect/VesselTypeSelect";
import CRangePicker from "@/components/basicUI/CrangePicker";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { dtoHistoryVessel } from "@/model/berth/truy_van/hisVessel";
import { getHisVessel } from "@/services/berth/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { Button, Col, Form, Row } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import "./index.scss";
import { showError, showWarning } from "@/hooks/useNotification";

interface FormValues {
  shipKeyFromForm?: string;
  date?: any;
  ata?: string | Dayjs;
  fromDate?: string | Dayjs;
  toDate?: string | Dayjs;
  oprCD?: string;
  // vesselType?: string;
}

function LogFollowUp() {
  const t = useTranslations("LogFollowUp");
  const [isClient, setIsClient] = useState(false);
  const [rowData, setRowData] = useState<dtoHistoryVessel[]>([]);
  const gridRef = useRef<AgGridReact>(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(
    async (
      shipKeyFromForm?: string,
      ata?: string,
      oprCD?: string,
      fromDate?: string,
      toDate?: string
    ) => {
      try {
        setLoading(true);
        const searchFilter: any = [];
        if (shipKeyFromForm)
          searchFilter.push({
            key: "shipKey",
            type: "ilike",
            value: shipKeyFromForm,
          });
        if (ata)
          searchFilter.push({
            key: "ata",
            type: FilterOperationType.IContains,
            value: ata,
          });
        if (oprCD)
          searchFilter.push({
            key: "oprCD",
            type: FilterOperationType.IContains,
            value: oprCD,
          });
        const res = await getHisVessel(searchFilter, fromDate, toDate);
        setRowData(res.data.data);
      } catch (error: any) {
        showError(error.response.data);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({ shipKey: selectedShip.shipKey });
  };

  const onFinish = (values: FormValues) => {
    const shipKeyFromForm = form.getFieldValue("shipKey");
    const ATA = form.getFieldValue("ata");
    const fromDate = form.getFieldValue("fromDate");
    const toDate = form.getFieldValue("toDate");
    if (fromDate && toDate && ATA) {
      const ataDate = new Date(ATA).getTime();
      const fromDateTimestamp = new Date(fromDate).getTime();
      const toDateTimestamp = new Date(toDate).getTime();

      // Nếu ATA không nằm trong khoảng thời gian
      if (ataDate < fromDateTimestamp || ataDate > toDateTimestamp) {
        showWarning(t("ATAIsNotInTheSelectedTime"));
        return;
      }
    }
    fetchData(shipKeyFromForm, ATA, values.oprCD, fromDate, toDate);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("shipName"),
        field: "shipName",
        editable: false,
      },
      {
        headerName: t("shipVoy"),
        field: "shipVoy",
        editable: false,
      },
      {
        headerName: t("callSign"),
        field: "callSign",
        editable: false,
      },
      {
        headerName: t("opr"),
        field: "oprCD",
        editable: false,
      },
      {
        headerName: t("nation"),
        field: "nationCD",
        editable: false,
      },
      {
        headerName: t("agency"),
        field: "agency",
        editable: false,
      },
      {
        headerName: t("pilotOn"),
        field: "pilotOn",
        editable: false,
        width: 230,
      },
      {
        headerName: t("dwt"),
        field: "dwt",
        editable: false,
      },
      {
        headerName: t("nLoa"),
        field: "nLoa",
        editable: false,
      },
      {
        headerName: "GRT/DWT",
        field: "grtDwt",
        editable: false,
      },
      {
        headerName: t("cargo"),
        field: "cargo",
        editable: false,
      },
      {
        headerName: t("berthNo"),
        field: "berthNo",
        editable: false,
      },
      {
        headerName: "Closing Time ICDs",
        field: "btr",
        editable: false,
        width: 230,
      },
      {
        headerName: "Closing time at SP-ITC",
        field: "yardClose",
        editable: false,
        width: 230,
      },
      {
        headerName: "ATA",
        field: "ata",
        editable: false,
        width: 230,
      },
      {
        headerName: "ATB",
        field: "berthDate",
        editable: false,
        width: 230,
      },
      {
        headerName: "ATW",
        field: "atw",
        editable: false,
        width: 230,
      },
      {
        headerName: "ATC",
        field: "atc",
        editable: false,
        width: 230,
      },
      {
        headerName: "ATD",
        field: "atd",
        editable: false,
        width: 230,
      },
      {
        headerName: t("soGio"),
        field: "soGio",
        editable: false,
      },
      {
        headerName: "GPCM",
        field: "gpcm",
        editable: false,
      },
      {
        headerName: t("fromDate"),
        field: "fromGpcm",
        editable: false,
        width: 230,
      },
      {
        headerName: t("toDate"),
        field: "toGpcm",
        editable: false,
        width: 230,
      },
      {
        headerName: t("terminalPort"),
        field: "terminalCD",
        editable: false,
      },
      {
        headerName: t("note"),
        field: "remark",
        editable: false,
      },
    ],
    [t]
  );

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  console.log("loading", loading);
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <>
          <Form
            form={form}
            onFinish={onFinish}
            className="from-quey"
            layout="vertical"
            initialValues={{
              date: [dayjs().startOf("day"), dayjs().endOf("day")],
            }}
          >
            <Row gutter={12} className="responsive-form-row">
              <Col span={6} className="form-col-ship">
                <Form.Item name="shipKey" style={{ margin: 0 }}>
                  <InputShip onSelectShip={handleSelectShip} />
                </Form.Item>
              </Col>
              <Col span={6} className="form-col-date">
                <Form.Item name="date" style={{ margin: 0 }}>
                  <CRangePicker
                    label={[t("fromDate"), t("toDate")]}
                    placeholder={["", ""]}
                    style={{ width: "100%", height: "36px" }}
                    defaultValue={[
                      dayjs().startOf("day"),
                      dayjs().endOf("day"),
                    ]} // Giá trị mặc định
                    onChange={(dates) => {
                      if (dates && dates[0] && dates[1]) {
                        // Lấy giá trị từ ngày và đến ngày dưới dạng ISO string
                        const fromDate = dates[0].toISOString();
                        const toDate = dates[1].toISOString();
                        form.setFieldsValue({
                          fromDate,
                          toDate,
                        });
                      } else {
                        form.setFieldsValue({
                          fromDate: undefined,
                          toDate: undefined,
                        });
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={5} className="form-col-opr">
                <Form.Item name="oprCD" style={{ margin: 0 }}>
                  <CoperatorSelect
                    isOpr
                    style={{ width: "100%", height: 36 }}
                    label={t("opr")}
                  />
                </Form.Item>
              </Col>
              <Col span={5} className="form-col-vessel">
                <Form.Item name="vesselType" style={{ margin: 0 }}>
                  <CselectVesselType
                    style={{ width: "100%", height: 36 }}
                    label={t("type")}
                  />
                </Form.Item>
              </Col>
              <Col span={2} className="form-col-query">
                <Button
                  htmlType="submit"
                  className="btn-query"
                  type="default"
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    height: 36,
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
            maxRowsVisible={12}
            gridRef={gridRef}
            loading={loading}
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
  );
}

export default LogFollowUp;
