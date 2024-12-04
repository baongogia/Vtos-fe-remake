"use client";
import Cselect from "@/components/basicUI/Cselect";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import "./style.scss";
import React, { useState } from "react";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";

function SealMissingDamageReport() {
  const t = useTranslations("SealMissingDamageReport");
  const [selectedMethod, setSelectedMethod] = useState<"IN" | "OUT">("IN");

  const columnDefs = [
    { headerName: t("Container"), field: "container" },
    { headerName: t("Operator"), field: "hangKhaiThac" },
    { headerName: t("Internal Size"), field: "kichCoNoiBo" },
    { headerName: t("ISO Size"), field: "kichCoISO" },
    { headerName: t("F/E"), field: "fe" },
    { headerName: t("Manifest Seal"), field: "niemChiManifest" },
    {
      headerName: t("QuayJob Seal"),
      field: "niemChiQuayJob",
      cellStyle: { backgroundColor: "red" },
    },
    { headerName: t("Yard Seal"), field: "niemChiBai" },
  ];

  const rowData = [
    {
      container: "WHLU5377425",
      hangKhaiThac: "SOC",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "28149671",
    },
    {
      container: "DRYU2130705",
      hangKhaiThac: "SOC",
      kichCoNoiBo: "20DC",
      kichCoISO: "22G0",
      fe: "F",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "A28163812",
    },
    {
      container: "MAEU1234567",
      hangKhaiThac: "MAERSK",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      fe: "E",
      niemChiManifest: "SEAL001",
      niemChiQuayJob: "",
      niemChiBai: "B29183901",
    },
    {
      container: "TEMU4567890",
      hangKhaiThac: "APL",
      kichCoNoiBo: "20DC",
      kichCoISO: "22G0",
      fe: "F",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "C38129671",
    },
    {
      container: "CSLU7654321",
      hangKhaiThac: "CMA",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R1",
      fe: "F",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "D48163712",
    },
    {
      container: "ONEU8765432",
      hangKhaiThac: "ONE",
      kichCoNoiBo: "20DC",
      kichCoISO: "22G1",
      fe: "E",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "E58249317",
    },
    {
      container: "COSU1234987",
      hangKhaiThac: "COSCO",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      niemChiManifest: "SEAL002",
      niemChiQuayJob: "",
      niemChiBai: "F67289123",
    },
    {
      container: "HAPU9837645",
      hangKhaiThac: "HAPAG",
      kichCoNoiBo: "20DC",
      kichCoISO: "22G0",
      fe: "E",
      niemChiManifest: "SEAL003",
      niemChiQuayJob: "",
      niemChiBai: "G78239481",
    },
    {
      container: "YMLU5436789",
      hangKhaiThac: "YML",
      kichCoNoiBo: "40HC",
      kichCoISO: "45G0",
      fe: "F",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "H89123765",
    },
    {
      container: "ZIMU9876543",
      hangKhaiThac: "ZIM",
      kichCoNoiBo: "40RF",
      kichCoISO: "45R1",
      fe: "E",
      niemChiManifest: ".",
      niemChiQuayJob: "",
      niemChiBai: "I98237654",
    },
  ];
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Row gutter={[12, 12]}>
          <Col span={8}>
            <InputShip />
          </Col>

          <Col
            style={{
              position: "relative",
              borderRadius: 8,
              cursor: "pointer",
            }}
            span={8}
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
                {t("Seal Lost")}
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
                {t("Seal Mismatch")}
              </div>
            </div>
          </Col>

          <Col span={8}>
            <CInputLabel className="full" label={t("Container Number")} />
          </Col>

          <Col span={6}>
            <Cselect className="full" label={t("Operator")} />
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("F/E")} />
          </Col>

          <Col span={6}>
            <Cselect className="full" label={t("Direction")} />
          </Col>
          <Col span={6}>
            <Cselect className="full" label={t("Size")} />
          </Col>
        </Row>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={1}
            gridRef={React.createRef()}
          />
        </>
      }
      content3={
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

export default SealMissingDamageReport;
