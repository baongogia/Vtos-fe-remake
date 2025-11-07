/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Button, Col, Divider, Form, Modal, Row, Tooltip } from "antd";
import { useTranslations } from "next-intl";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { BsPrinter } from "react-icons/bs";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AgGridReact } from "@ag-grid-community/react";
import { ColDef } from "@ag-grid-community/core";
import dayjs from "dayjs";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { getReprintData, rePrintGateout } from "@/services/so/api";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { printLocationSlip } from "../locationSlipUtils";
import { PrintAllTemplates } from "./printEirTemplate";
import { useReactToPrint } from "react-to-print";

const ReprintModal: React.FC = () => {
  const t = useTranslations("Gate");
  // const mes = useTranslations("HandleNotion");
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [printRowData, setPrintRowData] = useState<RowData[]>([]);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const { userProfile } = useSelector((state: RootState) => state.auth);

  const eirPrintRef = useRef<HTMLDivElement>(null);
  const [eirDataPrint, setEirDataPrint] = useState<any | null>(null);
  const [isPrint, setIsPrint] = useState(false);

  interface RowData {
    eirNo?: string;
    pinCd?: string;
    cntrNo?: string;
    shipName?: string;
    isoSztp?: string;
    cargoType?: string;
    dMethodCd?: string;
    status?: string;
    etb?: string;
    etd?: string;
  }

  const handleAfterPrint = useCallback(() => {
    document.body.style.overflow = "";
    setEirDataPrint(null);
    setIsPrint(false);
  }, []);

  const handleBeforePrint = useCallback(() => {
    document.body.style.overflow = "visible";
    return Promise.resolve();
  }, []);

  const printEirFn = useReactToPrint({
    contentRef: eirPrintRef,
    onBeforePrint: handleBeforePrint,
    onAfterPrint: handleAfterPrint,
    pageStyle: `@media print { body { zoom: 100%; } @page { size: A4; margin: 15mm; } }`,
  });

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("orderNumber"),
        field: "eirNo",
        minWidth: 100,
        editable: false,
      },
      { headerName: t("pinNumber"), field: "pinCd", editable: false },
      {
        headerName: t("queryInfo.containerNumber"),
        field: "cntrNo",
        width: 160,
        editable: false,
      },
      { headerName: t("carrier"), field: "oprCd", editable: false },
      { headerName: t("isoSize"), field: "isoSztp", editable: false },
      { headerName: t("cntrClass"), field: "cntrClass", editable: false },
      { headerName: t("solution"), field: "cjModeName", editable: false },
      { headerName: t("position"), field: "viTriBai", editable: false },
      { headerName: t("timeIn"), field: "timeIn", editable: false },
      { headerName: t("timeOut"), field: "timeOut", editable: false },
    ],
    [t]
  );

  const formatDateTime = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const dd = d.getDate().toString().padStart(2, "0");
    const mm = (d.getMonth() + 1).toString().padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = d.getHours().toString().padStart(2, "0");
    const min = d.getMinutes().toString().padStart(2, "0");
    const ss = d.getSeconds().toString().padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
  };

  const fetchPrintData = useCallback(async () => {
    try {
      const searchFilter: any = [];
      searchFilter.push({
        key: "eirNo",
        type: FilterOperationType.Contains,
        value: form.getFieldValue("eirNo"),
      });
      searchFilter.push({
        key: "cntrNo",
        type: FilterOperationType.Contains,
        value: form.getFieldValue("cntrNo"),
      });
      const fromDate = form.getFieldValue("fromDate").toISOString();
      const toDate = form.getFieldValue("toDate").toISOString();
      const res = await getReprintData(searchFilter, fromDate, toDate);
      if (res?.data?.data.length > 0) {
        const formattedData = res.data.data.map((item: any) => ({
          eirNo: item.eirNo ?? "",
          pinCd: item.pinCd ?? "",
          cntrNo: item.cntrNo ?? "",
          oprCd: item.oprCd ?? "",
          isoSztp: item.isoSztp ?? "",
          cntrClass: item.cntrClass ?? "",
          cjModeName: item.cjModeName ?? "",
          viTriBai: item.viTriBai ?? "",
          timeIn: item.timeIn ? formatDateTime(item.timeIn) : "",
          timeOut: item.timeOut ? formatDateTime(item.timeOut) : "",
        }));
        setPrintRowData(formattedData);
        showSuccess(t("dataLoaded"));
      } else {
        setPrintRowData([]);
        showWarning(t("noData"));
      }
    } catch (error) {
      console.error("Error searching print data:", error);
      showError(t("errorFetchingGateData"));
      setPrintRowData([]);
    }
  }, [form, t]);

  const handlePrintLocation = useCallback(async () => {
    if (selectedRows.length === 0) {
      showError(t("pleaseSelectRow"));
      return;
    }
    const selectedRow = selectedRows[0];
    const resp = await rePrintGateout(selectedRow.cntrNo);
    const printData = resp.data.data[0];
    console.log("printData", printData);

    const locationData = {
      cntrNo: printData.cntrNo || "",
      truckNo: printData.truckNo || "",
      trailersNumber: printData.trailersNumber || "",
      romoocNumber: printData.romoocNumber || "",
      bKbL: printData.bookingNo ? printData.bookingNo : printData.blNo || "",
      cBlock: printData.cBlock || "",
      cBay: printData.cBay || "",
      cRow: printData.cRow || "",
      cTier: printData.cTier || "",
      pod: printData.pod || "",
      retLocation: printData.retLocation || "",
      cjModeCd: printData.cjModeCd || "",
      localSztp: printData.localSztp || "",
      isoSztp: printData.isoSztp || "",
      shipName: printData.shipName || "",
      imVoy: printData.imVoy || "",
      oprCd: printData.oprCd || "",
      sealNo: printData.sealNo || "",
      fpod: printData.fpod || "",
      equNo: printData.equNo || "",
      cargoType: printData.cargoType || "",
      driverName: printData.driverName || "",
      note: printData.note || "",
      shipVoy: printData.shipName + "/" + printData.shipVoy || "",
    };
    await printLocationSlip(locationData, userProfile);
  }, [selectedRows, t, userProfile]);

  const handlePrintCommand = useCallback(async () => {
    if (selectedRows.length === 0) {
      showError(t("pleaseSelectRow"));
      return;
    }
    const selectedRow = selectedRows[0];
    const resp = await rePrintGateout(selectedRow.cntrNo);
    const apiData = resp?.data?.data[0];
    console.log("apiData", apiData);

    const eirData = {
      eirNo: apiData.eirNo || "",
      issueDate: apiData.issueDate,
      expDate: apiData.expDate,
      invoiceNo: apiData.invoiceNo || "",
      bookingNo: apiData.bookingNo || "",
      bKbL: apiData.bookingNo ? apiData.bookingNo : apiData.blNo || "",
      fpod: apiData.fpod || "",
      transist: apiData.transist || "",
      shipCD: apiData.shipCd || "",
      imVoy: apiData.imVoy || "",
      exVoy: apiData.exVoy || "",
      cBlock: apiData.cBlock || "",
      cBay: apiData.cBay || "",
      cRow: apiData.cRow || "",
      cTier: apiData.cTier || "",
      cjModeCd: apiData.cjModeCd || "",
      shipperName: apiData.shipperName || "",
      expPluginDate: apiData.expPluginDate || "",
      cntrNo: apiData.cntrNo || "",
      isoSztp: apiData.isoSztp || "",
      oprCd: apiData.oprCd || "",
      sealNo: apiData.sealNo || "",
      sealNo1: apiData.sealNo1 || "",
      status: apiData.status || "",
      cmdWeight: apiData.cmdWeight || "",
      dgCd: apiData.dgCd || "",
      unno: apiData.unno || "",
      temp: apiData.temp || "",
      truckNo: apiData.truckNo || "",
      trailersNumber: apiData.trailersNumber || "",
      timeIn: apiData.timeIn || "",
      timeOut: apiData.timeOut || "",
      note: apiData.note || "",
      retLocation: apiData.retLocation || "",
      oogTop: apiData.oogTop || "",
      oogLeft: apiData.oogLeft || "",
      oogRight: apiData.oogRight || "",
      signaturePersonName: userProfile?.fullName || "",
      transit: apiData.transit || "",
    };
    console.log("eirData", eirData);

    setEirDataPrint(eirData);
    setIsPrint(true);
    setTimeout(() => printEirFn(), 0);
  }, [selectedRows, t, userProfile, printEirFn]);

  return (
    <>
      <Tooltip placement="bottom" title={t("reprint")}>
        <Button
          size="small"
          onClick={() => setOpen(true)}
          style={{
            height: 28,
            padding: "0 8px",
            fontSize: "0.75rem",
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: open
              ? "linear-gradient(135deg, #17a2b8, #20c997)"
              : "linear-gradient(135deg, #fff3e0, #ffe0b2)",
            border: "1px solid #ff9800",
            color: open ? "white" : "#e65100",
            boxShadow: open ? "0 2px 8px rgba(23, 162, 184, 0.3)" : undefined,
            transform: open ? "scale(1.02)" : undefined,
            transition: "all 0.3s ease",
          }}
        >
          <BsPrinter
            style={{ width: 14, height: 14, color: open ? "white" : "#f57c00" }}
          />
          {/* {t("reprint")} */}
        </Button>
      </Tooltip>

      <Modal
        width="95%"
        style={{ maxWidth: 1300, margin: "auto" }}
        title={t("print")}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        centered
      >
        <Form
          form={form}
          onFinish={fetchPrintData}
          initialValues={{
            fromDate: dayjs().startOf("day"),
            toDate: dayjs().endOf("day"),
            cntrNo: "",
            eirNo: "",
          }}
        >
          <Row gutter={[12, 12]}>
            <Col xs={24} sm={12} md={6} lg={4}>
              <Form.Item name="fromDate">
                <CdatePicker
                  label={t("fromDate")}
                  format="DD/MM/YYYY HH:mm:ss"
                  showTime
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4}>
              <Form.Item name="toDate">
                <CdatePicker
                  label={t("toDate")}
                  format="DD/MM/YYYY HH:mm:ss"
                  showTime
                  style={{ width: "100%", height: 36 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4}>
              <Form.Item name="cntrNo">
                <CInputLabel label={t("queryInfo.containerNumber")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4}>
              <Form.Item name="eirNo">
                <CInputLabel label={t("orderNumber")} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4}>
              <Button
                className="btn-query"
                onClick={() => form.submit()}
                style={{
                  padding: 17,
                  border: "1px solid #EFB008",
                  borderRadius: 4,
                  fontWeight: "bold",
                  backgroundColor: "white",
                  textAlign: "center",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  width: "100%",
                  fontSize: "1rem",
                  height: 40,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>
          </Row>
        </Form>
        <Divider />
        <Row>
          <Col span={24}>
            <div className="gate-grid-container">
              <AgGridComponent
                rowData={printRowData || []}
                columnDefs={columnDefs}
                gridRef={gridRef as React.RefObject<AgGridReact<any>>}
                maxRowsVisible={10}
                rowSelection="single"
                onSelectionChanged={() => {
                  const selectedNodes = gridRef.current?.api.getSelectedNodes();
                  const selectedData = selectedNodes?.map((node) => node.data);
                  setSelectedRows(selectedData || []);
                }}
              />
            </div>
          </Col>
        </Row>
        <div className="gate-print-buttons">
          <Button
            style={{
              padding: "10px 20px",
              height: 36,
              fontWeight: "bold",
              color: "#fff",
            }}
            type="primary"
            onClick={handlePrintLocation}
          >
            Phiếu vị trí
          </Button>
          <Button
            style={{
              padding: "10px 20px",
              height: 36,
              fontWeight: "bold",
              color: "#fff",
            }}
            type="primary"
            onClick={handlePrintCommand}
            disabled={!selectedRows?.[0]?.timeOut}
          >
            Phiếu EIR
          </Button>
        </div>
      </Modal>

      <div style={{ display: "none" }}>
        {eirDataPrint && (
          <PrintAllTemplates
            ref={eirPrintRef}
            eirData={isPrint ? eirDataPrint : null}
          />
        )}
      </div>
    </>
  );
};

export default ReprintModal;
