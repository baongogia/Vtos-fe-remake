"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import { Col, Row } from "antd";
import React, { useState } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import CcheckBox from "@/components/basicUI/CcheckBox";
import "./style.scss";
import Cselect from "@/components/basicUI/Cselect";

interface SizeCheckboxes {
  all: boolean;
  "20": boolean;
  "20HC": boolean;
  "45": boolean;
  "40": boolean;
  "40HC": boolean;
  "48": boolean;
}

function DamagedContainerHandoverRecord() {
  const t = useTranslations("DamagedContainerHandoverRecord");
  const [sizeCheckboxes, setSizeCheckboxes] = useState<SizeCheckboxes>({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });

  const handleSizeChange = (key: keyof SizeCheckboxes) => {
    if (key === "all") {
      const newValue = !sizeCheckboxes.all;
      setSizeCheckboxes({
        all: newValue,
        "20": newValue,
        "20HC": newValue,
        "45": newValue,
        "40": newValue,
        "40HC": newValue,
        "48": newValue,
      });
    } else {
      const updatedCheckboxes: SizeCheckboxes = {
        ...sizeCheckboxes,
        [key]: !sizeCheckboxes[key],
        all: false, // Reset "all" when an individual checkbox changes
      };
      // If all individual checkboxes are selected, set "all" to true
      if (
        Object.values(updatedCheckboxes).every(
          (value, idx) => idx === 0 || value
        )
      ) {
        updatedCheckboxes.all = true;
      }
      setSizeCheckboxes(updatedCheckboxes);
    }
  };

  const columnDefs = [
    { headerName: t("Select"), field: "chon", type: "boolean" },
    { headerName: t("Container Number"), field: "soContainer" },
    { headerName: t("Direction"), field: "huong" },
    { headerName: t("ISO Size"), field: "kichCoISO" },
    { headerName: t("Operator"), field: "hangKt" },
    { headerName: t("Seal Number"), field: "soNiemChi" },
    { headerName: t("Seal Number 1"), field: "soNiemChi1" },
    { headerName: t("Container Condition"), field: "tinhTrangContainer" },
  ];
  const rowData = [
    {
      chon: false,
      soContainer: "SMTK2222222",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 1,
      soNiemChi1: "IHUUJKK",
      tinhTrangContainer: "IHUUJKK",
    },
    {
      chon: true,
      soContainer: "SMTK2222227",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 1,
      soNiemChi1: "121212",
      tinhTrangContainer: "121212",
    },
    {
      chon: true,
      soContainer: "SMTK2222220",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 1,
      soNiemChi1: "JBGGHJJJ.",
      tinhTrangContainer: "JBGGHJJJ.",
    },
    {
      chon: true,
      soContainer: "SMTK2222224",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 1,
      soNiemChi1: "122456IOP987654345678912344444",
      tinhTrangContainer: "122456IOP987654345678912344444",
    },
    {
      chon: true,
      soContainer: "NGTH0511002",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 2,
      soNiemChi1: "12",
      tinhTrangContainer: "12",
    },
    {
      chon: true,
      soContainer: "NGTH0511004",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 2,
      soNiemChi1: "GGHJKLJYGGGH",
      tinhTrangContainer: "GGHJKLJYGGGH",
    },
    {
      chon: true,
      soContainer: "NGTH0511005",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 2,
      soNiemChi1: "JKKK",
      tinhTrangContainer: "JKKK",
    },
    {
      chon: true,
      soContainer: "NGTH0511006",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 2,
      soNiemChi1: "TGHJJ",
      tinhTrangContainer: "TGHJJ",
    },
    {
      chon: true,
      soContainer: "NGTH0511007",
      huong: "IMPORT",
      kichCoISO: "22G0",
      hangKt: "HAC",
      soNiemChi: 2,
      soNiemChi1: "6YUK,JU",
      tinhTrangContainer: "6YUK,JU",
    },
    {
      chon: false,
      soContainer: "SMTK3333333",
      huong: "EXPORT",
      kichCoISO: "45G0",
      hangKt: "YML",
      soNiemChi: 1,
      soNiemChi1: "ABCDEFG",
      tinhTrangContainer: "Container sạch",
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

          <Col span={8}>
            <Cselect className="full" label={t("Direction")} />
          </Col>

          <Col style={{ position: "relative" }} span={8}>
            <textarea
              style={{
                position: "absolute",
                width: "98%",
                top: 0,
                padding: 8,
                fontWeight: 600,
                minHeight: 84,
                zIndex: 1,
              }}
              placeholder={t("note")}
            />
          </Col>

          <Col style={{ marginTop: 8 }} span={2}>
            <Row style={{ display: "flex", alignItems: "center" }} gutter={12}>
              <Col span={10}>
                <p style={{ fontWeight: 600 }}>{t("size")}</p>
              </Col>
              <Col span={14}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes.all}
                  onChange={() => handleSizeChange("all")}
                >
                  {t("all")}
                </CcheckBox>
              </Col>
            </Row>
          </Col>

          <Col style={{ marginTop: 8 }} span={6}>
            <Row
              style={{ display: "flex", alignItems: "center" }}
              gutter={[16, 4]}
            >
              <Col span={4}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["20"]}
                  onChange={() => handleSizeChange("20")}
                >
                  {"20'"}
                </CcheckBox>
              </Col>
              <Col span={4}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["20HC"]}
                  onChange={() => handleSizeChange("20HC")}
                >
                  {"20'HC"}
                </CcheckBox>
              </Col>
              <Col style={{ transform: "translateX(12px)" }} span={4}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["40"]}
                  onChange={() => handleSizeChange("40")}
                >
                  {"40'"}
                </CcheckBox>
              </Col>
              <Col span={4}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["40HC"]}
                  onChange={() => handleSizeChange("40HC")}
                >
                  {"40'HC"}
                </CcheckBox>
              </Col>
              <Col style={{ transform: "translateX(18px)" }} span={4}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["45"]}
                  onChange={() => handleSizeChange("45")}
                >
                  {"45'"}
                </CcheckBox>
              </Col>
              <Col style={{ transform: "translateX(12px)" }} span={4}>
                <CcheckBox
                  className="custom-checkbox"
                  checked={sizeCheckboxes["48"]}
                  onChange={() => handleSizeChange("48")}
                >
                  {"48'"}
                </CcheckBox>
              </Col>
            </Row>
          </Col>

          <Col span={8}>
            <Cselect className="full" label={"F/E"} />
          </Col>
        </Row>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={11}
            columnFlex={1}
            gridRef={React.createRef()}
          />
        </>
      }
      content3={
        <>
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
        </>
      }
    />
  );
}

export default DamagedContainerHandoverRecord;
