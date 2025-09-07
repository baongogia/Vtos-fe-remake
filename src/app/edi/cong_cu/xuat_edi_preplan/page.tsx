/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import "./index.scss";

function ExportEDIPrePlan() {
  const t = useTranslations("ExportEDIPrePlan");
  const handleSelectShip = () => {
    // selectedShip: any
    // form.setFieldsValue({ shipKey: selectedShip.shipKey });
    // setSelectedShipKey(selectedShip.shipKey);
    // setSelectedShipData(selectedShip);
    // setCurrentPage(1);
    // setRowData([]);
  };
  const [rowData] = useState<any[]>([
    {
      id: 1,
      selected: false,
      containerNo: "TGBU1234567",
      direction: "EXP",
      fe: "F",
      operator: "MAEU",
      isoSize: "22G1",
      tlContainer: "DRY",
      bookingNo: "BK001",
      blNo: "BL001",
      gateIn: "2025-09-01 08:30",
      gateOut: "2025-09-01 10:00",
    },
    {
      id: 2,
      selected: false,
      containerNo: "TGBU7654321",
      direction: "IMP",
      fe: "E",
      operator: "HLCU",
      isoSize: "45G1",
      tlContainer: "DRY",
      bookingNo: "BK002",
      blNo: "BL002",
      gateIn: "2025-09-02 09:10",
      gateOut: "2025-09-02 12:40",
    },
  ]);
  const columnDefs: ColDef[] = [
    {
      headerName: t("choose"),
      field: "selected",
      width: 120,
      editable: false,
      pinned: "left",
    },
    { headerName: t("containerNo"), field: "containerNo" },
    { headerName: t("direction"), field: "direction" },
    { headerName: t("fe"), field: "fe" },
    { headerName: t("operator"), field: "operator" },
    { headerName: t("isoSize"), field: "isoSize" },
    { headerName: t("tlContainer"), field: "tlContainer" },
    { headerName: t("bookingNo"), field: "bookingNo" },
    { headerName: t("blNo"), field: "blNo" },
    { headerName: t("gateIn"), field: "gateIn" },
    { headerName: t("gateOut"), field: "gateOut" },
  ];

  const columnDefsSLC: ColDef[] = [
    { headerName: t("containerNo"), field: "containerNo" },
    { headerName: "Found cntr", field: "founcntr" },
  ];

  const [rowDataSLC] = useState<any[]>([
    {
      id: 1,
      containerNo: "TGBU1234567",
      founcntr: "",
    },
    {
      id: 2,
      containerNo: "TGBU7654321",
      founcntr: "",
    },
  ]);

  return (
    <LayoutContent
      layoutType={8}
      option={{
        hideContent: 3,
      }}
      content1={
        <Row gutter={[12, 12]}>
          <Col span={5}>
            <InputShip
              style={{ width: "100%", height: 36 }}
              onSelectShip={handleSelectShip}
            />
          </Col>
          <Col span={5}>
            <Cselect
              label={t("receiver")}
              style={{ width: "100%", height: 36 }}
            />
          </Col>
          <Col span={5}>
            <Cselect
              label={t("containers")}
              style={{ width: "100%", height: 36 }}
            />
          </Col>
          <Col span={5}>
            <Cselect
              label={t("baplie")}
              style={{ width: "100%", height: 36 }}
              options={[
                { value: "1.5", label: `${t("baplie")} 1.5` },
                { value: "2.0", label: `${t("baplie")} 2.0` },
              ]}
            />
          </Col>
          <Col span={4}>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                width: "100%",
                gap: 12,
              }}
            >
              <Cbutton
                style={{
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  padding: "0 24px",
                }}
                origin={{ bgcolor: "#FC9595", hoverBgColor: "#FC9595" }}
              >
                {t("reset")}
              </Cbutton>
              <Cbutton
                style={{
                  display: "flex",
                  textTransform: "uppercase",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  padding: "0 24px",
                }}
                origin={{ bgcolor: "#B9E7F8", hoverBgColor: "#5DC9EF" }}
              >
                {t("createEDI")}
              </Cbutton>
            </div>
          </Col>
        </Row>
      }
      content2={
        <AgGridComponent
          rowData={rowData}
          columnDefs={columnDefs}
          maxRowsVisible={7}
          showSearch={true}
          gridRef={React.createRef()}
        />
      }
      content4={
        <div style={{ position: "relative" }}>
          <div className="btn-searchbylist">{t("searchbylist")}</div>
          <AgGridComponent
            rowData={rowDataSLC}
            columnDefs={columnDefsSLC}
            maxRowsVisible={7}
            columnFlex={1}
            showSearch={true}
            gridRef={React.createRef()}
          />
        </div>
      }
    />
  );
}

export default ExportEDIPrePlan;
