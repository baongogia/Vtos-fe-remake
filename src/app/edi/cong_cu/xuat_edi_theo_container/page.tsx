"use client";
import "./custom.scss";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FiRotateCcw, FiSend } from "react-icons/fi";
import Cbutton from "@/components/basicUI/Cbutton";
import { Button, Col, Row } from "antd";
import CRangePicker from "@/components/basicUI/CrangePicker";

function ExportEDIByContainer() {
  const t = useTranslations("ExportEDIByContainer");
  const [selectedMessageId, setSelectedMessageId] = useState<string>("");
  console.log({ selectedMessageId });

  const options = [
    { value: "BAPLIE", label: "BAPLIE" },
    { value: "CODECO", label: "CODECO" },
    { value: "COARRI", label: "COARRI" },
    { value: "DYNAMY", label: "DYNAMY" },
    { value: "STIFF", label: "STIFF" },
    { value: "DESTIM", label: "DESTIM" },
    { value: "BOOKING", label: "BOOKING" },
  ];

  const rowData = [
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
    {
      select: false,
      containerNo: "C12345",
      direction: "Inward",
      fe: "F",
      carrier: "Carrier A",
      isoSize: "20",
      containerWeight: "5000",
      bookingNo: "B12345",
      blNo: "BL12345",
      ediSendTime: "2024-11-25 14:00",
      exitGate: "2024-11-25 16:00",
      entryGate: "2024-11-25 12:00",
      status: "Active",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogTop: "0.5",
    },
    {
      select: false,
      containerNo: "C67890",
      direction: "Outward",
      fe: "E",
      carrier: "Carrier B",
      isoSize: "40",
      containerWeight: "10000",
      bookingNo: "B67890",
      blNo: "BL67890",
      ediSendTime: "2024-11-24 10:00",
      exitGate: "2024-11-24 18:00",
      entryGate: "2024-11-24 08:00",
      status: "Completed",
      oogLeft: "0",
      oogRight: "0",
      oogTop: "0.1",
    },
  ];

  const columnDefs = [
    {
      headerName: t("select"),
      field: "select",
      width: 120,
      cellStyle: { display: "flex", justifyContent: "center" },
    },
    {
      headerName: t("containerNo"),
      field: "containerNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("direction"),
      field: "direction",
      sortable: true,
      filter: true,
    },
    { headerName: t("fe"), field: "fe", sortable: true, filter: true },
    {
      headerName: t("carrier"),
      field: "carrier",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("isoSize"),
      field: "isoSize",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("containerWeight"),
      field: "containerWeight",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("bookingNo"),
      field: "bookingNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("blNo"),
      field: "blNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("ediSendTime"),
      field: "ediSendTime",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("exitGate"),
      field: "exitGate",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("entryGate"),
      field: "entryGate",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("status"),
      field: "status",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("oogLeft"),
      field: "oogLeft",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("oogRight"),
      field: "oogRight",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("oogTop"),
      field: "oogTop",
      sortable: true,
      filter: true,
    },
  ];

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
          <Col span={3}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label="Message ID"
              allowClear
              options={options}
              onChange={(value) => setSelectedMessageId(value)}
            />
          </Col>

          <Col span={3}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("carrier")}
            />
          </Col>
          <Col span={4}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("template")}
            />
          </Col>
          <Col span={5}>
            <CRangePicker
              label={[t("fromDate"), t("toDate")]}
              placeholder={["", ""]}
              className="input-field"
              style={{ width: "100%", height: "36px" }}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  // const fromDate = dates[0].toISOString();
                  // const toDate = dates[1].toISOString();
                }
              }}
            />
          </Col>
          <Col span={9}>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                width: "100%",
                gap: 12,
              }}
            >
              <Cbutton
                icon={<FiRotateCcw size={18} />}
                style={{
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  padding: "0 24px",
                }}
                origin={{
                  color: "white",
                  bgcolor: "#D64545",
                  hoverBgColor: "#B53737",
                }}
              >
                {t("reset")}
              </Cbutton>
              <Cbutton
                icon={<FiSend size={18} />}
                style={{
                  display: "flex",
                  textTransform: "uppercase",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  padding: "0 24px",
                }}
                origin={{
                  color: "white",
                  bgcolor: "#0077B6",
                  hoverBgColor: "#005B8E",
                }}
              >
                {t("createEDI")}
              </Cbutton>
              <Button
                className="btn-query"
                type="default"
                style={{
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  padding: 12,
                  height: 38,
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
            </div>
          </Col>
        </Row>
      }
      content2={
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          maxRowsVisible={11}
          gridRef={React.createRef()}
        />
      }
    />
  );
}

export default ExportEDIByContainer;
