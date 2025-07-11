/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { useTranslations } from "next-intl";
import { Button, Col, Form, Row } from "antd";
import React, { useCallback, useRef, useState } from "react";
import AgGridComponent from "@/components/basicUI/cTableAG";
import CcheckBox from "@/components/basicUI/CcheckBox";
import "./style.scss";
import Cselect from "@/components/basicUI/Cselect";
import { getHandoverRecordDamagedContainer } from "@/services/rp/api";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { AgGridReact } from "@ag-grid-community/react";
import { showError, showSuccess, showWarning } from "@/hooks/useNotification";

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
  const [form] = Form.useForm();
  const t = useTranslations("DamagedContainerHandoverRecord");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  const [sizeCheckboxes, setSizeCheckboxes] = useState<SizeCheckboxes>({
    all: false,
    "20": false,
    "20HC": false,
    "45": false,
    "40": false,
    "40HC": false,
    "48": false,
  });
  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };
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
  const [rowData, setRowData] = useState([]);
  const fetchData = async (
    shipKey: string,
    fe?: string,
    cntrClass?: string
  ) => {
    try {
      const res = await getHandoverRecordDamagedContainer(
        shipKey,
        fe,
        cntrClass
      );
      const data = res.data.data;
      setRowData(data);
      if (data.length === 0) {
        showWarning(mes("nofind"));
      } else {
        showSuccess(mes("successs"));
      }
    } catch (error: any) {
      showError(mes("error.serverInfor"));
      console.log(error);
      
    }
  };

  const onFinish = (values: any) => {
    if (!values.shipKey) {
      showWarning(mes("warning.selectShipFirst"));
      return;
    }
    const { shipKey, fe, cntrClass } = values;
    fetchData(shipKey, fe, cntrClass);
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  return (
    <LayoutContent
      layoutType={9}
      content1={
        <Form onFinish={onFinish} form={form}>
          <Row gutter={[12, 12]}>
            <Col span={8}>
              <Form.Item name={"shipKey"} style={{ margin: 0 }}>
                <InputShip onSelectShip={handleSelectedShip} />
              </Form.Item>
            </Col>

            <Col span={6}>
              <Form.Item name="cntrClass" style={{ margin: 0 }}>
                <Cselect className="full" label={t("Direction")} />
              </Form.Item>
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

            <Col className="gutter-row" span={2}>
              <Button
                className="btn-query"
                type="default"
                htmlType="submit"
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
              </Button>
            </Col>

            <Col style={{ marginTop: 8 }} span={2}>
              <Row
                style={{ display: "flex", alignItems: "center" }}
                gutter={12}
              >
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

            <Col span={6}>
              <Form.Item name="fe" style={{ margin: 0 }}>
                <Cselect className="full" label={"F/E"} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      }
      content2={
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={11}
            columnFlex={1}
            gridRef={React.createRef()}
            showSearch={false}
            inputSearchProps={{
              id: "filter-text-box",
              placeholder: ("Tìm kiếm..."),
              onInput: onFilterTextBoxChanged,
            }}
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
