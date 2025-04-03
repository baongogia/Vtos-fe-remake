/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import InputShip from "@/components/chooseShip";
import LayoutContent from "@/components/layoutContent";
import { getHandoverRecordDangerousContainer } from "@/services/rp/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Form, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";

interface DangerousContainer {
  oprCD: string;
  cntrNo: string;
  localSize: string;
  isoSize: string;
  status: string;
  cargoType: string;
  weight: string;
  sealNo: string;
  sealNo1: string;
  sealNo2: string;
  class: string;
  unno: string;
  pod: string;
  yardPosition: string;
  shipPosition: string;
  fDate: Date;
  cargo: string;
  note: string;
}

function DangerousGoodsContainerHandoverRecord() {
  const t = useTranslations("DangerousGoodsContainerHandoverRecord");
  const [isClient, setIsClient] = useState(false);
  const [form] = Form.useForm();
  const gridRef = useRef<AgGridReact>(null);
  const [rowData, setRowData] = useState<DangerousContainer[]>([
    {
      oprCD: "OP001",
      cntrNo: "CNTR001",
      localSize: "20FT",
      isoSize: "22G1",
      status: "Full",
      cargoType: "Explosives",
      weight: "20 Tons",
      sealNo: "S001",
      sealNo1: "S001A",
      sealNo2: "S001B",
      class: "1",
      unno: "UN0012",
      pod: "SGN",
      yardPosition: "A01",
      shipPosition: "Deck 3",
      fDate: new Date("2024-12-01"),
      cargo: "Dynamite",
      note: "Handle with care",
    },
    {
      oprCD: "OP002",
      cntrNo: "CNTR002",
      localSize: "40FT",
      isoSize: "42G1",
      status: "Empty",
      cargoType: "Flammable Liquid",
      weight: "15 Tons",
      sealNo: "S002",
      sealNo1: "S002A",
      sealNo2: "S002B",
      class: "3",
      unno: "UN1203",
      pod: "HPH",
      yardPosition: "B12",
      shipPosition: "Deck 5",
      fDate: new Date("2024-12-02"),
      cargo: "Petrol",
      note: "Ventilation required",
    },
    {
      oprCD: "OP003",
      cntrNo: "CNTR003",
      localSize: "20FT",
      isoSize: "22R1",
      status: "Full",
      cargoType: "Toxic Gas",
      weight: "18 Tons",
      sealNo: "S003",
      sealNo1: "S003A",
      sealNo2: "S003B",
      class: "2.3",
      unno: "UN1005",
      pod: "DAD",
      yardPosition: "C03",
      shipPosition: "Deck 2",
      fDate: new Date("2024-12-03"),
      cargo: "Ammonia",
      note: "Keep away from water",
    },
    {
      oprCD: "OP004",
      cntrNo: "CNTR004",
      localSize: "40FT",
      isoSize: "42R1",
      status: "Full",
      cargoType: "Corrosive",
      weight: "22 Tons",
      sealNo: "S004",
      sealNo1: "S004A",
      sealNo2: "S004B",
      class: "8",
      unno: "UN1789",
      pod: "VUT",
      yardPosition: "D15",
      shipPosition: "Deck 1",
      fDate: new Date("2024-12-04"),
      cargo: "Hydrochloric Acid",
      note: "Avoid metal surfaces",
    },
    {
      oprCD: "OP005",
      cntrNo: "CNTR005",
      localSize: "20FT",
      isoSize: "22T1",
      status: "Full",
      cargoType: "Radioactive Material",
      weight: "10 Tons",
      sealNo: "S005",
      sealNo1: "S005A",
      sealNo2: "S005B",
      class: "7",
      unno: "UN2910",
      pod: "SGN",
      yardPosition: "E02",
      shipPosition: "Deck 4",
      fDate: new Date("2024-12-05"),
      cargo: "Uranium Ore",
      note: "Radiation shielding required",
    },
    {
      oprCD: "OP006",
      cntrNo: "CNTR006",
      localSize: "40FT",
      isoSize: "45G1",
      status: "Empty",
      cargoType: "Machinery Parts",
      weight: "5 Tons",
      sealNo: "S006",
      sealNo1: "S006A",
      sealNo2: "S006B",
      class: "2",
      unno: "UN1001",
      pod: "NYC",
      yardPosition: "A12",
      shipPosition: "Deck 1",
      fDate: new Date("2024-12-06"),
      cargo: "Hydraulic Components",
      note: "Handle with care",
    },
    {
      oprCD: "OP007",
      cntrNo: "CNTR007",
      localSize: "20FT",
      isoSize: "22P3",
      status: "Full",
      cargoType: "Chemicals",
      weight: "15 Tons",
      sealNo: "S007",
      sealNo1: "S007A",
      sealNo2: "S007B",
      class: "3",
      unno: "UN1263",
      pod: "LON",
      yardPosition: "B07",
      shipPosition: "Deck 5",
      fDate: new Date("2024-12-07"),
      cargo: "Paint Thinner",
      note: "Keep away from heat sources",
    },
    {
      oprCD: "OP008",
      cntrNo: "CNTR008",
      localSize: "45FT",
      isoSize: "45R1",
      status: "Full",
      cargoType: "Refrigerated Goods",
      weight: "20 Tons",
      sealNo: "S008",
      sealNo1: "S008A",
      sealNo2: "S008B",
      class: "9",
      unno: "UN1845",
      pod: "TKY",
      yardPosition: "C14",
      shipPosition: "Deck 3",
      fDate: new Date("2024-12-08"),
      cargo: "Frozen Fish",
      note: "Maintain temperature at -18°C",
    },
    {
      oprCD: "OP009",
      cntrNo: "CNTR009",
      localSize: "40FT",
      isoSize: "42G1",
      status: "Empty",
      cargoType: "General Cargo",
      weight: "8 Tons",
      sealNo: "S009",
      sealNo1: "S009A",
      sealNo2: "S009B",
      class: "N/A",
      unno: "N/A",
      pod: "HKG",
      yardPosition: "D21",
      shipPosition: "Deck 2",
      fDate: new Date("2024-12-09"),
      cargo: "Assorted Goods",
      note: "Ready for next loading",
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "oprCD", headerName: t("operatorCode") },
      { field: "cntrNo", headerName: t("containerNumber") },
      { field: "localSize", headerName: t("localSize") },
      { field: "isoSize", headerName: t("isoSize") },
      { field: "status", headerName: t("status") },
      { field: "cargoType", headerName: t("cargoType") },
      { field: "weight", headerName: t("weight") },
      { field: "sealNo", headerName: t("sealNumber") },
      { field: "sealNo1", headerName: t("sealNumber1") },
      { field: "sealNo2", headerName: t("sealNumber2") },
      { field: "class", headerName: t("class") },
      { field: "unno", headerName: t("unno") },
      { field: "pod", headerName: t("portOfDestination") },
      { field: "yardPosition", headerName: t("yardPosition") },
      { field: "shipPosition", headerName: t("shipPosition") },
      { field: "fDate", headerName: t("finishDate") },
      { field: "cargo", headerName: t("cargo") },
      { field: "note", headerName: t("note") },
    ],
    [t]
  );
  const handleSelectedShip = (ship: any) => {
    form.setFieldsValue({
      shipKey: ship.shipKey,
    });
  };

  const fetchData = useCallback(
    async (
      shipKey?: string,
      contClass?: string,
      operationCode?: string,
      status?: string
    ) => {
      try {
        const response = await getHandoverRecordDangerousContainer(
          shipKey,
          contClass,
          operationCode,
          status
        );
        const allData = response.data.data;
        setRowData(allData);
        if (allData.length === 0) {
          toast.warning("Không có dữ liệu");
        } else {
          toast.success("Lấy dữ liệu thành công");
        }
      } catch (error: any) {
        toast.error(error?.message);
      }
    },
    []
  );

  const onFinish = async (values: any) => {
    const { shipKey, contClass, operationCode, status } = values;
    fetchData(shipKey, contClass, operationCode, status);
  };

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
          <Form form={form} onFinish={onFinish}>
            <Row
              gutter={12}
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <Col className="gutter-row" span={6}>
                <Form.Item name={"shipKey"} style={{ marginBottom: 0 }}>
                  <InputShip onSelectShip={handleSelectedShip} />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={6}>
                <Form.Item name={"status"} style={{ marginBottom: 0 }}>
                  <Cselect
                    label={t("status")}
                    style={{
                      width: "100%",
                      height: "36px",
                    }}
                  />
                </Form.Item>
              </Col>
              <Col className="gutter-row" span={5}>
                <Form.Item name={"contClass"} style={{ marginBottom: 0 }}>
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
                <Form.Item name={"operationCode"} style={{ marginBottom: 0 }}>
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
                  htmlType="submit"
                  style={{
                    padding: "18px",
                    border: "1px solid #EFB008",
                    borderRadius: "4px",
                    width: "100%",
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
      // content3={<TotalComponent />}
    />
  );
}

export default DangerousGoodsContainerHandoverRecord;
