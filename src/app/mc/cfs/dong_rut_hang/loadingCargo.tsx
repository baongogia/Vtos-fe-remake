/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { getLoadingCargo } from "@/services/mc/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, DatePicker, Form, Row } from "antd";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

interface emptyContainer {
  close: boolean;
  commandNo: string;
  pinCodeNo: string;
  containerNo: string;
  internalSize: string;
  operator: string;
  owner: string;
  bookingNo: string;
  shipYearTripNew: string;
  newDirection: string;
  loadPort: string;
  unloadPort: string;
  targetPort: string;
  sealNo: string;
  weight: string;
  vgm: boolean;
  innerProduct: string;
  productType: string;
  product: string;
  tem: string;
  class: string;
  unno: string;
  vent: string;
  ventUnit: string;
  containerFinishDate: Date;
  note: string;
  productNote: string;
  device1: string;
  device2: string;
  device3: string;
  workerGroup: string;
  ctlhq: string;
}

interface closeContainer {
  print: boolean;
  containerNo: string;
  commandNo: string;
  pinCodeNo: string;
  finishDate: Date;
  operator: string;
  size: string;
  isoSize: string;
  fe: string;
  owner: string;
  yardPosition: string;
  yardArrivalDate: Date;
  blNo: string;
  bookingNo: string;
  productType: string;
  product: string;
  direction: string;
  tlhq: string;
  loadPort: string;
  unloadPort: string;
  arrivalPort: string;
  productWeight: string;
  vgm: string;
  sealNumber: string;
  sealNumber1: string;
  sealNumber2: string;
  tem: string;
  note: string;
  productNote: string;
  device1: string;
  device2: string;
  device3: string;
  workerGroup: string;
}

function LoadingCargo() {
  const t = useTranslations("LoadingCargo");
  const { RangePicker } = DatePicker;
  const emptyContainerGridRef = useRef<AgGridReact>(null);
  const closeContainerGridRef = useRef<AgGridReact>(null);
  const [isClient, setIsClient] = useState(false);
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const onDateChange = (dates: any) => {
    if (dates && dates.length === 2) {
      const fromDate = dayjs(dates[0]).toISOString();
      const toDate = dayjs(dates[1]).toISOString();
      setDateRange([fromDate, toDate]);
    }
  };
  //table 1
  const [rowData1, setRowData1] = useState<emptyContainer[]>([]);
  const columnDefsContainer: ColDef[] = useMemo(
    () => [
      { field: "close", headerName: t("close"), editable: true },
      { field: "cmdCD", headerName: t("commandNo"), editable: true },
      { field: "pinCode", headerName: t("pinCodeNo"), editable: true },
      { field: "cntrNo", headerName: t("containerNo"), editable: true },
      { field: "localSztp", headerName: t("internalSize"), editable: true },
      { field: "oprCD", headerName: t("operator"), editable: true },
      { field: "cusCD", headerName: t("owner"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      {
        field: "draftInvNo",
        headerName: t("shipYearTripNew"),
        editable: true,
      },
      { field: "cntrClass", headerName: t("newDirection"), editable: true },
      { field: "pol", headerName: t("loadPort"), editable: true },
      { field: "pod", headerName: t("unloadPort"), editable: true },
      { field: "fpod", headerName: t("targetPort"), editable: true },
      { field: "sealNo", headerName: t("sealNo"), editable: true },
      { field: "cWeight", headerName: t("weight"), editable: true },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "isLocal", headerName: t("innerProduct"), editable: true },
      { field: "cargoType", headerName: t("productType"), editable: true },
      { field: "operationType", headerName: t("product"), editable: true },
      { field: "temperature", headerName: t("tem"), editable: true },
      { field: "class", headerName: t("class"), editable: true },
      { field: "unno", headerName: t("unno"), editable: true },
      { field: "vent", headerName: t("vent"), editable: true },
      { field: "ventUnit", headerName: t("ventUnit"), editable: true },
      {
        field: "execTime",
        headerName: t("containerFinishDate"),
        editable: true,
      },
      { field: "note", headerName: t("note"), editable: true },
      { field: "cargoRemark", headerName: t("productNote"), editable: true },
      { field: "equ1", headerName: t("device1"), editable: true },
      { field: "equ2", headerName: t("device2"), editable: true },
      { field: "equ3", headerName: t("device3"), editable: true },
      {
        field: "cntrDetail.workerCD",
        headerName: t("workerGroup"),
        editable: true,
      },
      {
        field: "cntrDetail.terHoldCHK",
        headerName: t("ctlhq"),
        editable: true,
      },
    ],
    [t]
  );

  const fetchData = useCallback(async () => {
    if (!dateRange) {
      toast.error("Vui lòng chọn khoảng thời gian");
      return;
    }
    const [fromDate, toDate] = dateRange;
    try {
      const res = await getLoadingCargo([], fromDate, toDate);
      const allData = res.data.data;
      setRowData1(allData);
      if (allData.length <= 0) {
        toast.warning(mes("nofind"));
      } else {
        toast.success(mes("successs"));
      }
    } catch (error: any) {
      toast.error(`${error.response?.data || "Error fetching data"}`);
    }
  }, [dateRange, mes]);

  //table 2
  const [rowData2] = useState<closeContainer[]>([]);
  const columnDefsClose: ColDef[] = useMemo(
    () => [
      { field: "print", headerName: t("print"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "pinCodeNo", headerName: t("pinCodeNo"), editable: true },
      { field: "finishDate", headerName: t("finishDate"), editable: true },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "size", headerName: t("size"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: t("fe"), editable: true },
      { field: "owner", headerName: t("owner"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      {
        field: "yardArrivalDate",
        headerName: t("yardArrivalDate"),
        editable: true,
      },
      { field: "blNo", headerName: t("blNo"), editable: true },
      { field: "bookingNo", headerName: t("bookingNo"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "product", headerName: t("product"), editable: true },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "tlhq", headerName: t("tlhq"), editable: true },
      { field: "loadPort", headerName: t("loadPort"), editable: true },
      { field: "unloadPort", headerName: t("unloadPort"), editable: true },
      { field: "arrivalPort", headerName: t("arrivalPort"), editable: true },
      {
        field: "productWeight",
        headerName: t("productWeight"),
        editable: true,
      },
      { field: "vgm", headerName: t("vgm"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
      { field: "tem", headerName: t("tem"), editable: true },
      { field: "note", headerName: t("note"), editable: true },
      { field: "productNote", headerName: t("productNote"), editable: true },
      { field: "device1", headerName: t("device1"), editable: true },
      { field: "device2", headerName: t("device2"), editable: true },
      { field: "device3", headerName: t("device3"), editable: true },
      { field: "workerGroup", headerName: t("workerGroup"), editable: true },
    ],
    [t]
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <div className="cargo-container" style={{ width: "100%", height: "100%" }}>
      <div style={{ marginBottom: "12px" }}>
        <Form form={form} onFinish={fetchData}>
          <Row gutter={12}>
            <Col
              style={{ borderRight: "1px solid #CBD4E1" }}
              className="gutter-row"
              span={10}
            >
              <RangePicker
                showTime={{ format: "HH:mm" }}
                format="YYYY-MM-DD HH:mm"
                onChange={onDateChange}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>

            <Col className="gutter-row" span={6}>
              <Form.Item style={{ margin: "0" }} name={"commandNo"}>
                <CInputLabel label={t("commandNo")} />
              </Form.Item>
            </Col>

            <Col className="gutter-row" span={6}>
              <Form.Item style={{ margin: "0" }} name={"pinCodeNo"}>
                <CInputLabel label={t("pinCodeNo")} />
              </Form.Item>
            </Col>

            <Col className="gutter-row" span={2}>
              <Button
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
                onClick={form.submit}
              >
                {t("query")}
              </Button>
            </Col>
          </Row>
        </Form>
      </div>
      <div>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("emptyContainerList")}
        </h3>
        <AgGridComponent
          rowData={rowData1}
          columnDefs={columnDefsContainer}
          gridRef={emptyContainerGridRef}
          maxRowsVisible={5}
        />
      </div>
      <div style={{ marginTop: "12px" }}>
        <h3 style={{ fontSize: "20px", marginBottom: "12px" }}>
          {t("loadedContainer")}
        </h3>
        <AgGridComponent
          rowData={rowData2}
          columnDefs={columnDefsClose}
          gridRef={closeContainerGridRef}
          maxRowsVisible={5}
        />
      </div>
    </div>
  );
}

export default LoadingCargo;
