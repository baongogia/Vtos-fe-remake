"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl"; // Assuming you're using next-intl for translations
import { useMemo, useRef } from "react";
import "./index.scss";
interface TractorTruck {
  tractorTruckID: string;
  tractorTruckIDName: string;
  status: boolean;
}
interface Jetty {
  jettyID: string;
  jettyName: string;
  status: boolean;
}

function TruckAllocation() {
  const t = useTranslations("TruckAllocation");
  const tractorTruckGridRef = useRef<AgGridReact>(null);
  const jettyGridRef = useRef<AgGridReact>(null);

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
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T2", tractorTruckIDName: "Truck B", status: false },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
    { tractorTruckID: "T2", tractorTruckIDName: "Truck B", status: false },
    { tractorTruckID: "T1", tractorTruckIDName: "Truck A", status: true },
  ];

  const jettyData: Jetty[] = [
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
    { jettyID: "J2", jettyName: "Jetty B", status: false },
    { jettyID: "J1", jettyName: "Jetty A", status: true },
  ];

  return (
    <LayoutContent
      layoutType={1}
      content1={
        <>
          <Row gutter={24}>
            <Col span={12}>
              <h2 className="titleD">{t("tractorTruckTitle")}</h2>
              <AgGridComponent
                rowData={tractorTruckData}
                columnDefs={tractorTruckColumnDefs}
                gridRef={tractorTruckGridRef}
                maxRowsVisible={14}
                columnFlex={1}
              />
            </Col>
            <Col span={12}>
              <h2 className="titleD">{t("jettyTitle")}</h2>
              <AgGridComponent
                rowData={jettyData}
                columnDefs={jettyColumnDefs}
                gridRef={jettyGridRef}
                maxRowsVisible={14}
                columnFlex={1}
              />
            </Col>
          </Row>
        </>
      }
    />
  );
}

export default TruckAllocation;
