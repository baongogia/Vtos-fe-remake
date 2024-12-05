"use client";
import InputShip from "@/components/chooseShip";
import { DatePickerProps } from "antd/lib";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, DatePicker, Button } from "antd";
import React from "react";
import { GetProps } from "react-redux";
import Cselect from "@/components/basicUI/Cselect";
import { useTranslations } from "next-intl";
import AgGridComponent from "@/components/basicUI/cTableAG";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function ContainerThroughputReportOwnerVessel() {
  const t = useTranslations("ContainerThroughputReportOwnerVessel");
  type RangePickerProps = GetProps<typeof DatePicker.RangePicker>;
  const { RangePicker } = DatePicker;
  const onOk = (
    value: DatePickerProps["value"] | RangePickerProps["value"]
  ) => {
    console.log("onOk: ", value);
  };

  const columnDefs = [
    { headerName: t("vslVoy"), field: "vslVoy" },
    { headerName: t("vesselOpr"), field: "vesselOpr" },
    { headerName: t("grt"), field: "grt" },
    { headerName: t("berthDate"), field: "berthDate" },
    { headerName: t("departDate"), field: "departDate" },
    { headerName: t("hrs"), field: "hrs" },
    {
      headerName: t("discharge"),
      children: [
        {
          headerName: "20",
          children: [
            { headerName: "GP", field: "discharge20Gp" },
            { headerName: "RF", field: "discharge20Rf" },
            { headerName: "DG", field: "discharge20Dg" },
            { headerName: "SP", field: "discharge20Sp" },
          ],
        },
        {
          headerName: "40",
          children: [
            { headerName: "GP", field: "discharge40Gp" },
            { headerName: "RF", field: "discharge40Rf" },
            { headerName: "DG", field: "discharge40Dg" },
            { headerName: "SP", field: "discharge40Sp" },
          ],
        },
        {
          headerName: "20MT",
          children: [
            { headerName: "GP", field: "discharge20MtGp" },
            { headerName: "RF", field: "discharge20MtRf" },
            { headerName: "DG", field: "discharge20MtDg" },
            { headerName: "SP", field: "discharge20MtSp" },
          ],
        },
        {
          headerName: "40MT",
          children: [
            { headerName: "GP", field: "discharge40MtGp" },
            { headerName: "RF", field: "discharge40MtRf" },
            { headerName: "DG", field: "discharge40MtDg" },
            { headerName: "SP", field: "discharge40MtSp" },
          ],
        },
      ],
    },
    {
      headerName: t("loading"),
      children: [
        {
          headerName: "20",
          children: [
            { headerName: "GP", field: "loading20Gp" },
            { headerName: "RF", field: "loading20Rf" },
            { headerName: "DG", field: "loading20Dg" },
            { headerName: "SP", field: "loading20Sp" },
          ],
        },
        {
          headerName: "40",
          children: [
            { headerName: "GP", field: "loading40Gp" },
            { headerName: "RF", field: "loading40Rf" },
            { headerName: "DG", field: "loading40Dg" },
            { headerName: "SP", field: "loading40Sp" },
          ],
        },
        {
          headerName: "20MT",
          children: [
            { headerName: "GP", field: "loading20MtGp" },
            { headerName: "RF", field: "loading20MtRf" },
            { headerName: "DG", field: "loading20MtDg" },
            { headerName: "SP", field: "loading20MtSp" },
          ],
        },
        {
          headerName: "40MT",
          children: [
            { headerName: "GP", field: "loading40MtGp" },
            { headerName: "RF", field: "loading40MtRf" },
            { headerName: "DG", field: "loading40MtDg" },
            { headerName: "SP", field: "loading40MtSp" },
          ],
        },
      ],
    },
    {
      headerName: t("restow"),
      children: [
        { headerName: "20", field: "restow20" },
        { headerName: "40", field: "restow40" },
      ],
    },
    { headerName: t("box"), field: "box" },
    { headerName: t("teu"), field: "teu" },
  ];

  const rowData = [
    {
      vslVoy: "TANCANG VICTORY",
      vesselOpr: "GMD",
      grt: 6029,
      berthDate: "11/11/2023 7:42:47",
      departDate: "",
      hrs: 24,
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TOTAL",
      vesselOpr: "",
      grt: "",
      berthDate: "",
      departDate: "",
      hrs: "",
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TANCANG VICTORY",
      vesselOpr: "GMD",
      grt: 6029,
      berthDate: "11/11/2023 7:42:47",
      departDate: "",
      hrs: 24,
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TOTAL",
      vesselOpr: "",
      grt: "",
      berthDate: "",
      departDate: "",
      hrs: "",
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TANCANG VICTORY",
      vesselOpr: "GMD",
      grt: 6029,
      berthDate: "11/11/2023 7:42:47",
      departDate: "",
      hrs: 24,
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TOTAL",
      vesselOpr: "",
      grt: "",
      berthDate: "",
      departDate: "",
      hrs: "",
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TANCANG VICTORY",
      vesselOpr: "GMD",
      grt: 6029,
      berthDate: "11/11/2023 7:42:47",
      departDate: "",
      hrs: 24,
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TOTAL",
      vesselOpr: "",
      grt: "",
      berthDate: "",
      departDate: "",
      hrs: "",
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TANCANG VICTORY",
      vesselOpr: "GMD",
      grt: 6029,
      berthDate: "11/11/2023 7:42:47",
      departDate: "",
      hrs: 24,
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
    {
      vslVoy: "TOTAL",
      vesselOpr: "",
      grt: "",
      berthDate: "",
      departDate: "",
      hrs: "",
      discharge20Gp: 10,
      discharge20Rf: 5,
      discharge20Dg: 2,
      discharge20Sp: 1,
      discharge40Gp: 20,
      discharge40Rf: 10,
      discharge40Dg: 4,
      discharge40Sp: 2,
      discharge20MtGp: 5,
      discharge20MtRf: 3,
      discharge20MtDg: 1,
      discharge20MtSp: 0,
      discharge40MtGp: 8,
      discharge40MtRf: 4,
      discharge40MtDg: 2,
      discharge40MtSp: 1,
      loading20Gp: 23,
      loading40Gp: 23,
      restow20: 0,
      restow40: 0,
      box: 23,
      teu: 23,
    },
  ];

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <Row gutter={12}>
          <Col span={5}>
            <InputShip />
          </Col>
          <Col span={5}>
            <RangePicker
              showTime={{ format: "HH:mm" }}
              format="YYYY-MM-DD HH:mm"
              onChange={(dateString) => {
                console.log("Formatted Selected Time: ", dateString);
              }}
              onOk={onOk}
              style={{ width: "100%", height: "36px" }}
            />
          </Col>
          <Col span={6}>
            <Cselect style={{ width: "100%", height: 36 }} label={t("Owner")} />
          </Col>
          <Col style={{ position: "relative" }} span={6}>
            <textarea
              style={{
                position: "absolute",
                width: "98%",
                top: 0,
                padding: 1,
                textIndent: 4,
                fontWeight: 600,
                minHeight: 30,
                zIndex: 1,
              }}
              placeholder={t("remark")}
            />
          </Col>
          <Col span={2}>
            <Button
              className="btn-query"
              type="default"
              style={{
                padding: "17px",
                border: "1px solid #EFB008",
                borderRadius: "4px",
                marginLeft: 25,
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
        <>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={12}
            columnFlex={0}
            gridRef={React.createRef()}
          />
        </>
      }
    />
  );
}

export default ContainerThroughputReportOwnerVessel;
