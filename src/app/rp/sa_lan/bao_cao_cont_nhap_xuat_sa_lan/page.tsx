"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, DatePicker, Row } from "antd";
import { RangePickerProps } from "antd/es/date-picker";
import { DatePickerProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { IoPrint } from "react-icons/io5";

function BargeImportExportContainerReport() {
  const t = useTranslations("BargeImportExportContainerReport");
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };
  const columnDefs = [
    { headerName: t("in"), field: "in" },
    { headerName: t("containerNumber"), field: "containerNumber" },
    { headerName: t("operator"), field: "operator" },
    { headerName: t("size"), field: "size" },
    { headerName: t("isoSize"), field: "isoSize" },
    { headerName: t("fe"), field: "fe" },
    { headerName: t("vesselName"), field: "vesselName" },
    { headerName: t("issueDate"), field: "issueDate" },
    { headerName: t("importVoyage"), field: "importVoyage" },
    { headerName: t("exportVoyage"), field: "exportVoyage" },
    { headerName: t("cargoType"), field: "cargoType" },
    { headerName: t("cargo"), field: "cargo" },
    { headerName: t("temperature"), field: "temperature" },
    { headerName: t("sealNumber"), field: "sealNumber" },
    { headerName: t("domesticForeign"), field: "domesticForeign" },
    { headerName: t("status"), field: "status" },
    { headerName: t("yardLocation"), field: "yardLocation" },
    { headerName: t("berthPosition"), field: "berthPosition" },
    { headerName: t("entryDate"), field: "entryDate" },
    { headerName: t("exitDate"), field: "exitDate" },
    { headerName: t("equipment"), field: "equipment" },
    { headerName: t("plan"), field: "plan" },
    { headerName: t("ptGn"), field: "ptGn" },
    { headerName: t("bookingNumber"), field: "bookingNumber" },
    { headerName: t("billOfLading"), field: "billOfLading" },
    { headerName: t("customer"), field: "customer" },
    { headerName: t("customStatus"), field: "customStatus" },
    { headerName: t("note"), field: "note" },
    { headerName: t("transferPort"), field: "transferPort" },
    { headerName: t("receivingPort"), field: "receivingPort" },
  ];

  const rowData = [
    {
      in: true,
      containerNumber: "AMFU8824474",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-01",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: null,
      domesticForeign: "Domestic",
      status: "Incoming",
      yardLocation: "QC2",
      berthPosition: "QC2",
      entryDate: "2023-12-01",
      exitDate: null,
      equipment: "QC2",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD1",
      billOfLading: "ND1",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: null,
      transferPort: "TP1",
      receivingPort: "RP1",
    },
    {
      in: false,
      containerNumber: "APHU6737116",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-02",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: "12345",
      domesticForeign: "Domestic",
      status: "Outgoing",
      yardLocation: "QC3",
      berthPosition: "QC3",
      entryDate: "2023-12-02",
      exitDate: "2023-12-03",
      equipment: "QC3",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD2",
      billOfLading: "ND2",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: null,
      transferPort: "TP2",
      receivingPort: "RP2",
    },
    {
      in: true,
      containerNumber: "APRU5817509",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-03",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: "12346",
      domesticForeign: "Foreign",
      status: "Incoming",
      yardLocation: "QC4",
      berthPosition: "QC4",
      entryDate: "2023-12-03",
      exitDate: null,
      equipment: "QC4",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD3",
      billOfLading: "ND3",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: "Empty Container",
      transferPort: "TP3",
      receivingPort: "RP3",
    },
    {
      in: false,
      containerNumber: "APZU4335070",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-04",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: "12347",
      domesticForeign: "Domestic",
      status: "Outgoing",
      yardLocation: "QC5",
      berthPosition: "QC5",
      entryDate: "2023-12-04",
      exitDate: "2023-12-05",
      equipment: "QC5",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD4",
      billOfLading: "ND4",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: "Inspection Required",
      transferPort: "TP4",
      receivingPort: "RP4",
    },
    {
      in: true,
      containerNumber: "AXIU1637812",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-05",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: "12348",
      domesticForeign: "Foreign",
      status: "Incoming",
      yardLocation: "QC6",
      berthPosition: "QC6",
      entryDate: "2023-12-05",
      exitDate: null,
      equipment: "QC6",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD5",
      billOfLading: "ND5",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: null,
      transferPort: "TP5",
      receivingPort: "RP5",
    },
    {
      in: true,
      containerNumber: "AMFU8824474",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-01",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: null,
      domesticForeign: "Domestic",
      status: "Incoming",
      yardLocation: "QC2",
      berthPosition: "QC2",
      entryDate: "2023-12-01",
      exitDate: null,
      equipment: "QC2",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD1",
      billOfLading: "ND1",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: null,
      transferPort: "TP1",
      receivingPort: "RP1",
    },
    {
      in: false,
      containerNumber: "APHU6737116",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-02",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: "12345",
      domesticForeign: "Domestic",
      status: "Outgoing",
      yardLocation: "QC3",
      berthPosition: "QC3",
      entryDate: "2023-12-02",
      exitDate: "2023-12-03",
      equipment: "QC3",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD2",
      billOfLading: "ND2",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: null,
      transferPort: "TP2",
      receivingPort: "RP2",
    },
    {
      in: true,
      containerNumber: "APRU5817509",
      operator: "HAC",
      size: "20DC",
      isoSize: "22G0",
      fe: "E",
      vesselName: "Storage",
      issueDate: "2023-12-03",
      importVoyage: "CN",
      exportVoyage: "CX",
      cargoType: "Empty",
      cargo: "None",
      temperature: null,
      sealNumber: "12346",
      domesticForeign: "Foreign",
      status: "Incoming",
      yardLocation: "QC4",
      berthPosition: "QC4",
      entryDate: "2023-12-03",
      exitDate: null,
      equipment: "QC4",
      plan: "Trả rỗng",
      ptGn: "Giao nhận Bãi <=>",
      bookingNumber: "VD3",
      billOfLading: "ND3",
      customer: "Hoang Truong",
      customStatus: "Hold",
      note: "Empty Container",
      transferPort: "TP3",
      receivingPort: "RP3",
    },
  ];
  return (
    <LayoutContent
      layoutType={10}
      content1={
        <Row gutter={12}>
          <Col span={6}>
            <InputShip />
          </Col>
          <Col
            style={{
              position: "relative",
              borderRadius: 8,
              cursor: "pointer",
            }}
            span={7}
          >
            <div style={{ width: "100%", height: 36 }} className="">
              <div
                onClick={() => setSelectedMethod("IN")}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "50%",
                  height: 36,
                  backgroundColor: selectedMethod === "IN" ? "#5DC9EF" : "#fff",
                  borderTopLeftRadius: 8,
                  borderBottomLeftRadius: 8,
                  display: "flex",
                  fontWeight: 600,
                  justifyContent: "center",
                  border: "1px solid #ccc",
                  alignItems: "center",
                  color: selectedMethod === "IN" ? "#fff" : "#ccc",
                }}
                className=""
              >
                {t("import")}
              </div>
              <div
                onClick={() => setSelectedMethod("OUT")}
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: "50%",
                  height: 36,
                  border: "1px solid #ccc",
                  backgroundColor:
                    selectedMethod === "OUT" ? "#5DC9EF" : "#fff",
                  borderTopRightRadius: 8,
                  borderBottomRightRadius: 8,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontWeight: 600,
                  color: selectedMethod === "OUT" ? "#fff" : "#ccc",
                }}
              >
                {t("export")}
              </div>
            </div>
          </Col>
          <Col span={7}>
            <DatePicker.RangePicker
              showTime={{ format: "HH:mm" }}
              format="YYYY-MM-DD HH:mm"
              onChange={(dateString) => {
                console.log("Formatted Selected Time: ", dateString);
              }}
              onOk={onOk}
              style={{ width: "100%", height: "36px" }}
            />
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 12,
            }}
            span={4}
          >
            <Cbutton
              origin={{
                bgcolor: "#FFF",
                color: "#5DC9EF",
                hoverBgColor: "#5DC9EF",
                hoverColor: "#fff",
                border: "1px solid #5DC9EF",
              }}
            >
              <div
                className=""
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "8px 8px",
                  fontSize: 14,
                  gap: 8,
                }}
              >
                <IoPrint size={20} />
                {t("EIRprint")}
              </div>
            </Cbutton>

            <Button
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
      }
      content2={
        <Row
          style={{ display: "flex", justifyContent: "center" }}
          gutter={[12, 12]}
        >
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("operator")}
            />
          </Col>
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("deliveryMethod")}
            />
          </Col>
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("jobStatus")}
            />
          </Col>
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("cargoType")}
            />
          </Col>
          <Col span={24}>
            <Cselect style={{ width: "100%", height: 36 }} label={t("plan")} />
          </Col>
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("domesticOrForeign")}
            />
          </Col>
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("status")}
            />
          </Col>
          <Col span={24}>
            <Cselect style={{ width: "100%", height: 36 }} label={t("fe")} />
          </Col>
          <Col span={24}>
            <Cselect style={{ width: "100%", height: 36 }} label={t("size")} />
          </Col>
          <Col span={24}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label={t("equipment")}
            />
          </Col>
        </Row>
      }
      content3={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={8}
            columnFlex={0}
            gridRef={React.createRef()}
          />
        </>
      }
      content4={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 F: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 F: 0</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 F: 0</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalContainers")}: 4</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>20 E: 1</p>
          </Col>
          <Col span={8}>
            <p style={{ fontWeight: 600 }}>40 E: 1</p>
          </Col>
          <Col span={6}>
            <p style={{ fontWeight: 600 }}>45 E: 1</p>
          </Col>
          <Col span={2}>
            <p style={{ fontWeight: 600 }}>{t("totalTEU")}: 4</p>
          </Col>
          <Col
            style={{
              display: "flex",
              justifyContent: "flex-end",
            }}
            span={24}
          >
            <p style={{ fontWeight: 600 }}>{t("totalWeight")}: 88,0</p>
          </Col>
        </Row>
      }
    />
  );
}

export default BargeImportExportContainerReport;
