"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl"; // Assuming you're using next-intl for translations
import { AgGridReact } from "@ag-grid-community/react";
import "./index.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { ColDef } from "@ag-grid-community/core";
interface TractorTruck {
  tractorTruckID: string;
  tractorTruckIDName: string;
  status: boolean;
}
interface Wharf {
  wharfID: string;
  wharfName: string;
  status: boolean;
}
interface Jetty {
  jettyID: string;
  jettyName: string;
  status: boolean;
}
interface Gate {
  gateID: string;
  gateName: string;
  status: boolean;
}

function EquipmentAllocation1() {
  const t = useTranslations("EquipmentAllocation1");
  const tractorTruckGridRef = useRef<AgGridReact>(null);
  const wharfGridRef = useRef<AgGridReact>(null);
  const jettyGridRef = useRef<AgGridReact>(null);
  const gateGridRef = useRef<AgGridReact>(null);
  const [selectedDeviceName, setSelectedDeviceName] = useState("***");

  // Hàm thay đổi `selectedDeviceName` khi chọn thiết bị từ bảng
  const onSelectionChanged = (
    ref: React.MutableRefObject<AgGridReact | null>,
    fieldName: string
  ) => {
    const selectedNodes = ref.current?.api.getSelectedNodes();
    const selectedData = selectedNodes?.map((node) => node.data)[0];
    if (selectedData) {
      setSelectedDeviceName(selectedData[fieldName]);
    }
  };

  // Define column definitions for each table
  // Define column definitions for each table using useMemo
  const tractorTruckColumnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("tractorTruckID"),
        field: "tractorTruckID",
        editable: false,
      },
      {
        headerName: t("tractorTruckIDName"),
        field: "tractorTruckIDName",
        editable: false,
      },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const wharfColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("wharfID"), field: "wharfID", editable: false },
      {
        headerName: t("wharfName"),
        field: "wharfName",
        editable: false,
      },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  const jettyColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("jettyID"), field: "jettyID", editable: false },
      {
        headerName: t("jettyName"),
        field: "jettyName",
        editable: false,
      },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  const gateColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("gateID"), field: "gateID", editable: false },
      {
        headerName: t("gateName"),
        field: "gateName",
        editable: false,
      },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  // Example row data (replace with actual data fetching logic if necessary)
  const tractorTruckData: TractorTruck[] = [
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T2", tractorTruckIDName: "Truck B", status: false },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T2", tractorTruckIDName: "Truck B", status: false },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T2", tractorTruckIDName: "Truck B", status: false },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T2", tractorTruckIDName: "Truck B", status: false },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
  ];
  const wharfData: Wharf[] = [
    { wharfID: "W1", wharfName: "Wharf A", status: true },
    { wharfID: "W2", wharfName: "Wharf B", status: false },
    { wharfID: "W1", wharfName: "Wharf A", status: true },
    { wharfID: "W2", wharfName: "Wharf B", status: false },
    { wharfID: "W1", wharfName: "Wharf A", status: true },
    { wharfID: "W2", wharfName: "Wharf B", status: false },
    { wharfID: "W1", wharfName: "Wharf A", status: true },
  ];
  const jettyData: Jetty[] = [
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
  ];
  const gateData: Gate[] = [
    { gateID: "G1", gateName: "Gate A", status: false },
    { gateID: "G2", gateName: "Gate B", status: true },
    { gateID: "G1", gateName: "Gate A", status: false },
    { gateID: "G2", gateName: "Gate B", status: true },
    { gateID: "G1", gateName: "Gate A", status: false },
    { gateID: "G2", gateName: "Gate B", status: true },
  ];

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <Row gutter={24}>
          <Col
            span={24}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontWeight: "bold", fontSize: "20px" }}>
              {t("deviceNameLabel")}:{" "}
              <span style={{ fontSize: "25px", color: "#1A6ADF" }}>
                {selectedDeviceName}
              </span>
            </div>
            <div>
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#e8f7fd",
                  hoverBgColor: "#5DC9EF",
                  border: "1px solid #5DC9EF",
                }}
                style={{ marginRight: "12px" }}
              >
                {t("changeCraneButton")}
              </Cbutton>
              <Cbutton
                origin={{
                  bgcolor: "red",
                  hoverBgColor: "#e05b5b",
                }}
              >
                {t("cancelJobButton")}
              </Cbutton>
            </div>
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("tractorTruckTitle")}</h2>
            <AgGridComponent
              rowData={tractorTruckData}
              columnDefs={tractorTruckColumnDefs}
              gridRef={tractorTruckGridRef}
              maxRowsVisible={7}
              columnFlex={1}
              onSelectionChanged={() =>
                onSelectionChanged(tractorTruckGridRef, "tractorTruckIDName")
              }
            />
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("wharfTitle")}</h2>
            <AgGridComponent
              rowData={wharfData}
              columnDefs={wharfColumnDefs}
              gridRef={wharfGridRef}
              maxRowsVisible={7}
              columnFlex={1}
              onSelectionChanged={() =>
                onSelectionChanged(wharfGridRef, "wharfName")
              }
            />
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("jettyTitle")}</h2>
            <AgGridComponent
              rowData={jettyData}
              columnDefs={jettyColumnDefs}
              gridRef={jettyGridRef}
              maxRowsVisible={6}
              columnFlex={1}
              onSelectionChanged={() =>
                onSelectionChanged(jettyGridRef, "jettyName")
              }
            />
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("gateTitle")}</h2>
            <AgGridComponent
              rowData={gateData}
              columnDefs={gateColumnDefs}
              gridRef={gateGridRef}
              maxRowsVisible={6}
              columnFlex={1}
              onSelectionChanged={() =>
                onSelectionChanged(gateGridRef, "gateName")
              }
            />
          </Col>
        </Row>
      }
    />
  );
}

export default EquipmentAllocation1;
