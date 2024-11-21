"use client";
import ActionButtons from "@/components/action-button";
import CdatePicker from "@/components/basicUI/CdatePicker";
import CInputLabel from "@/components/basicUI/CInputLabel";
import CRadio from "@/components/basicUI/Cradio";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Row } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useTranslations } from "next-intl";
import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function ViewDockPlan() {
  const t = useTranslations("ViewDockPlan");
  const columnDefs = [
    { headerName: t("maTau"), field: "maTau", sortable: true, filter: true },
    { headerName: t("nam"), field: "nam", sortable: true, filter: true },
    { headerName: t("chuyen"), field: "chuyen", sortable: true, filter: true },
    {
      headerName: t("hangTau"),
      field: "hangTau",
      sortable: true,
      filter: true,
    },
    { headerName: t("tenTau"), field: "tenTau", sortable: true, filter: true },
    {
      headerName: t("imVoyNo"),
      field: "imVoyNo",
      sortable: true,
      filter: true,
    },
    {
      headerName: t("outVoyNo"),
      field: "outVoyNo",
      sortable: true,
      filter: true,
    },
    { headerName: t("maBen"), field: "maBen", sortable: true, filter: true },
  ];
  const rowData = [
    {
      maTau: "HBL",
      nam: "2024",
      chuyen: "0004",
      hangTau: "HAC",
      tenTau: "HAIAN BELL",
      imVoyNo: "E1",
      outVoyNo: "E2",
      maBen: "W#1",
    },
    {
      maTau: "MNA",
      nam: "2024",
      chuyen: "0005",
      hangTau: "MSC",
      tenTau: "MEDITERRANEAN",
      imVoyNo: "F1",
      outVoyNo: "F2",
      maBen: "W#2",
    },
    {
      maTau: "OCL",
      nam: "2024",
      chuyen: "0006",
      hangTau: "OOCL",
      tenTau: "OOCL HONG KONG",
      imVoyNo: "G1",
      outVoyNo: "G2",
      maBen: "W#3",
    },
    {
      maTau: "CMA",
      nam: "2024",
      chuyen: "0007",
      hangTau: "CMA",
      tenTau: "CMA CGM VESPUCCI",
      imVoyNo: "H1",
      outVoyNo: "H2",
      maBen: "W#4",
    },
    {
      maTau: "APL",
      nam: "2024",
      chuyen: "0008",
      hangTau: "APL",
      tenTau: "APL MERCURY",
      imVoyNo: "I1",
      outVoyNo: "I2",
      maBen: "W#5",
    },
    {
      maTau: "HJS",
      nam: "2024",
      chuyen: "0009",
      hangTau: "HJS",
      tenTau: "HYUNDAI SMART",
      imVoyNo: "J1",
      outVoyNo: "J2",
      maBen: "W#6",
    },
    {
      maTau: "ONE",
      nam: "2024",
      chuyen: "0010",
      hangTau: "ONE",
      tenTau: "ONE APUS",
      imVoyNo: "K1",
      outVoyNo: "K2",
      maBen: "W#7",
    },
    {
      maTau: "ZIM",
      nam: "2024",
      chuyen: "0011",
      hangTau: "ZIM",
      tenTau: "ZIM SAN FRANCISCO",
      imVoyNo: "L1",
      outVoyNo: "L2",
      maBen: "W#8",
    },
    {
      maTau: "COS",
      nam: "2024",
      chuyen: "0012",
      hangTau: "COSCO",
      tenTau: "COSCO SHIPPING UNIVERSE",
      imVoyNo: "M1",
      outVoyNo: "M2",
      maBen: "W#9",
    },
    {
      maTau: "HAN",
      nam: "2024",
      chuyen: "0013",
      hangTau: "HAN",
      tenTau: "HANJIN KOREA",
      imVoyNo: "N1",
      outVoyNo: "N2",
      maBen: "W#10",
    },
  ];
  return (
    <LayoutContent
      layoutType={2}
      content1={
        <>
          <div
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
            className=""
          >
            <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
              <Col span={8}>
                <InputShip />
              </Col>
              <Col span={8}>
                <CRadio>{t("Vessel")}</CRadio>
              </Col>
            </Row>

            <Row gutter={[12, 12]}>
              <Col span={12}>
                <CdatePicker
                  style={{ width: "100%", height: 36 }}
                  placeholder={""}
                  label={t("fromday")}
                />
              </Col>
              <Col span={12}>
                <CdatePicker
                  style={{ width: "100%", height: 36 }}
                  placeholder={""}
                  label={t("today")}
                />
              </Col>
              <Col span={12}>
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("type")}
                />
              </Col>
              <Col span={12}>
                <Cselect
                  style={{ width: "100%", height: 36 }}
                  label={t("shipBrand")}
                />
              </Col>
            </Row>
            <div
              style={{
                float: "right",
                display: "flex",
                justifyContent: "flex-end",
                gap: 12,
              }}
            >
              <Button
                className="btn-query"
                type="default"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  marginLeft: 25,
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
              <ActionButtons
                onAdd={() => console.log("Add")}
                onDelete={() => console.log("Delete")}
                onSave={() => console.log("Save")}
                rowSelected={0}
              />
            </div>
            <AgGridComponent
              rowData={rowData}
              columnDefs={columnDefs}
              maxRowsVisible={10}
              columnFlex={1}
              gridRef={React.createRef()}
            />
          </div>
        </>
      }
      content2={
        <>
          <div style={{ paddingBottom: 12 }} className="">
            <div
              style={{
                position: "relative",
                height: 150,
                width: "100%",
              }}
              className=""
            >
              <div
                style={{
                  height: 150,
                  width: "104%",
                  backgroundColor: "#E8F7FD",
                  position: "absolute",
                  top: -12,
                  left: -12,
                  borderTopLeftRadius: 12,
                  borderTopRightRadius: 12,
                  borderBottom: "2px solid #ccc",
                }}
                className=""
              >
                <div
                  style={{
                    width: "100%",
                    textAlign: "center",
                    fontWeight: 600,
                    padding: 2,
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12,
                    backgroundColor: "#5DC9EF",
                  }}
                  className=""
                >
                  HABL-2024-0004
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    fontWeight: 600,
                    position: "absolute",
                    bottom: 15,
                    left: 20,
                  }}
                  className=""
                >
                  <div className="">E1 / E2</div>
                  <div className="">DYS1 / DYYS1 </div>
                  <div className="">W#1 / P</div>
                </div>
                <div
                  style={{ position: "absolute", bottom: 10, right: 30 }}
                  className=""
                >
                  <svg
                    width="126"
                    height="44"
                    viewBox="0 0 126 44"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    xmlnsXlink="http://www.w3.org/1999/xlink"
                  >
                    <rect
                      width="125.481"
                      height="44"
                      fill="url(#pattern0_2564_93961)"
                    />
                    <defs>
                      <pattern
                        id="pattern0_2564_93961"
                        patternContentUnits="objectBoundingBox"
                        width="1"
                        height="1"
                      >
                        <use
                          xlinkHref="#image0_2564_93961"
                          transform="scale(0.012987 0.037037)"
                        />
                      </pattern>
                      <image
                        id="image0_2564_93961"
                        width="77"
                        height="27"
                        xlinkHref="data:image/png;base64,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"
                      />
                    </defs>
                  </svg>
                </div>
              </div>
            </div>
            <Row gutter={[12, 12]}>
              <Col style={{ fontWeight: 600 }} span={24}>
                {t("Yard")}
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="YOT" />
              </Col>{" "}
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="YCT" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ICD CT"
                />
              </Col>
              <Col style={{ fontWeight: 600 }} span={24}>
                {t("Berth")}
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETA" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ATA" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETB" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ATB" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETW" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ATW" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ETC"
                />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ATC"
                />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <Cselect style={{ width: "100%", height: 36 }} label="ETD" />
              </Col>
              <Col style={{ fontWeight: 600 }} span={12}>
                <CInputLabel
                  style={{ width: "100%", height: 36 }}
                  label="ATD"
                />
              </Col>
            </Row>
            <TextArea
              showCount
              maxLength={200}
              placeholder={t("notes")}
              style={{ height: 235, resize: "none", marginTop: 12 }}
            />
          </div>
        </>
      }
    />
  );
}

export default ViewDockPlan;
