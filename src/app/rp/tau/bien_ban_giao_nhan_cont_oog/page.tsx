/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import TotalComponent from "@/components/basicUI/Ctotal";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface OogContainer {
  cntrNo: string;
  oprCD: string;
  localSize: string;
  isoSize: string;
  status: string;
  class: string;
  cargoType: string;
  weight: string;
  sealNo: string;
  oogTop: string;
  oogLeft: string;
  oogRight: string;
  oogFront: string;
  oogBack: string;
  pod: string;
  shipPosition: string;
  fDate: Date;
  bookNo: string;
  cargo: string;
  note: string;
}

function OOGContainerHandoverRecord() {
  const t = useTranslations("OOGContainerHandoverRecord");
  const [isClient, setIsClient] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const [rowData] = useState<OogContainer[]>([
    {
      cntrNo: "CNTR001",
      oprCD: "OP001",
      localSize: "40",
      isoSize: "40",
      status: "F",
      class: "A",
      cargoType: "General",
      weight: "25T",
      sealNo: "SN001",
      oogTop: "0.5",
      oogLeft: "0.3",
      oogRight: "0.2",
      oogFront: "0.4",
      oogBack: "0.3",
      pod: "POD001",
      shipPosition: "SP001",
      fDate: new Date("2024-01-01"),
      bookNo: "B001",
      cargo: "Furniture",
      note: "Handle with care",
    },
    {
      cntrNo: "CNTR002",
      oprCD: "OP002",
      localSize: "20",
      isoSize: "20",
      status: "E",
      class: "B",
      cargoType: "Hazardous",
      weight: "10T",
      sealNo: "SN002",
      oogTop: "0.1",
      oogLeft: "0.2",
      oogRight: "0.3",
      oogFront: "0.0",
      oogBack: "0.0",
      pod: "POD002",
      shipPosition: "SP002",
      fDate: new Date("2024-01-02"),
      bookNo: "B002",
      cargo: "Chemicals",
      note: "Flammable",
    },
    {
      cntrNo: "CNTR003",
      oprCD: "OP003",
      localSize: "45",
      isoSize: "45",
      status: "F",
      class: "C",
      cargoType: "Refrigerated",
      weight: "15T",
      sealNo: "SN003",
      oogTop: "0.0",
      oogLeft: "0.0",
      oogRight: "0.0",
      oogFront: "0.1",
      oogBack: "0.1",
      pod: "POD003",
      shipPosition: "SP003",
      fDate: new Date("2024-01-03"),
      bookNo: "B003",
      cargo: "Seafood",
      note: "Keep chilled",
    },
    {
      cntrNo: "CNTR004",
      oprCD: "OP004",
      localSize: "40",
      isoSize: "40",
      status: "E",
      class: "D",
      cargoType: "General",
      weight: "30T",
      sealNo: "SN004",
      oogTop: "0.2",
      oogLeft: "0.3",
      oogRight: "0.3",
      oogFront: "0.0",
      oogBack: "0.0",
      pod: "POD004",
      shipPosition: "SP004",
      fDate: new Date("2024-01-04"),
      bookNo: "B004",
      cargo: "Machinery",
      note: "Heavy equipment",
    },
    {
      cntrNo: "CNTR005",
      oprCD: "OP005",
      localSize: "20",
      isoSize: "20",
      status: "F",
      class: "A",
      cargoType: "Perishable",
      weight: "8T",
      sealNo: "SN005",
      oogTop: "0.0",
      oogLeft: "0.0",
      oogRight: "0.0",
      oogFront: "0.0",
      oogBack: "0.0",
      pod: "POD005",
      shipPosition: "SP005",
      fDate: new Date("2024-01-05"),
      bookNo: "B005",
      cargo: "Vegetables",
      note: "Store in shade",
    },
    {
      cntrNo: "CNTR006",
      oprCD: "OP006",
      localSize: "40",
      isoSize: "40",
      status: "E",
      class: "B",
      cargoType: "Hazardous",
      weight: "20T",
      sealNo: "SN006",
      oogTop: "1.5",
      oogLeft: "0.0",
      oogRight: "1.0",
      oogFront: "0.0",
      oogBack: "0.5",
      pod: "POD006",
      shipPosition: "SP006",
      fDate: new Date("2024-02-10"),
      bookNo: "B006",
      cargo: "Chemicals",
      note: "Handle with care",
    },
    {
      cntrNo: "CNTR007",
      oprCD: "OP007",
      localSize: "20",
      isoSize: "20",
      status: "F",
      class: "C",
      cargoType: "Frozen",
      weight: "12T",
      sealNo: "SN007",
      oogTop: "0.0",
      oogLeft: "0.0",
      oogRight: "0.0",
      oogFront: "0.0",
      oogBack: "0.0",
      pod: "POD007",
      shipPosition: "SP007",
      fDate: new Date("2024-03-15"),
      bookNo: "B007",
      cargo: "Seafood",
      note: "Keep refrigerated",
    },
    {
      cntrNo: "CNTR008",
      oprCD: "OP008",
      localSize: "45",
      isoSize: "45",
      status: "E",
      class: "D",
      cargoType: "Electronics",
      weight: "18T",
      sealNo: "SN008",
      oogTop: "0.0",
      oogLeft: "0.0",
      oogRight: "0.0",
      oogFront: "0.0",
      oogBack: "0.0",
      pod: "POD008",
      shipPosition: "SP008",
      fDate: new Date("2024-04-20"),
      bookNo: "B008",
      cargo: "Smartphones",
      note: "Fragile",
    },
    {
      cntrNo: "CNTR009",
      oprCD: "OP009",
      localSize: "40",
      isoSize: "40",
      status: "F",
      class: "E",
      cargoType: "Dry",
      weight: "22T",
      sealNo: "SN009",
      oogTop: "0.5",
      oogLeft: "0.2",
      oogRight: "0.2",
      oogFront: "0.5",
      oogBack: "0.3",
      pod: "POD009",
      shipPosition: "SP009",
      fDate: new Date("2024-05-25"),
      bookNo: "B009",
      cargo: "Clothing",
      note: "No special handling required",
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "cntrNo", headerName: t("containerNumber") },
      { field: "oprCD", headerName: t("operatorCode") },
      { field: "localSize", headerName: t("localSize") },
      { field: "isoSize", headerName: t("isoSize") },
      { field: "status", headerName: t("status") },
      { field: "class", headerName: t("class") },
      { field: "cargoType", headerName: t("cargoType") },
      { field: "weight", headerName: t("weight") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "oogTop", headerName: t("oogTop") },
      { field: "oogLeft", headerName: t("oogLeft") },
      { field: "oogRight", headerName: t("oogRight") },
      { field: "oogFront", headerName: t("oogFront") },
      { field: "oogBack", headerName: t("oogBack") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "shipPosition", headerName: t("shipPosition") },
      { field: "fDate", headerName: t("finishDate") },
      { field: "bookNo", headerName: t("bookingNumber") },
      { field: "cargo", headerName: t("cargo") },
      { field: "note", headerName: t("note") },
    ],
    [t]
  );
  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.api.refreshHeader(); // Refresh the grid header to reflect the language change
    }
  }, [t]);

  useEffect(() => {
    setIsClient(true); // Xác định client-side rendering
  }, []);

  if (!isClient) {
    return null; // Tránh render trên server
  }
  return (
    <LayoutContent
      layoutType={9}
      content1={
        <>
          <Form>
            <Row gutter={12} style={{ display: "flex", alignItems: "center" }}>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ marginBottom: 0 }}>
                  <InputShip />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ marginBottom: 0 }}>
                  <Cselect
                    label={t("isoSize")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ marginBottom: 0 }}>
                  <Cselect
                    label={t("class")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item style={{ marginBottom: 0 }}>
                  <Cselect
                    label={t("operatorCode")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={2}>
                <Button
                  className="btn-query"
                  type="default"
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
            </Row>
          </Form>
        </>
      }
      content2={
        <>
          <div style={{ marginBottom: "12px" }}>
            <InputSearch placeholder={t("search")} />
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            maxRowsVisible={10}
            columnFlex={0}
            gridRef={gridRef}
          />
        </>
      }
      content3={<TotalComponent />}
    />
  );
}

export default OOGContainerHandoverRecord;
