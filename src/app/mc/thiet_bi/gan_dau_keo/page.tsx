"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl"; // Assuming you're using next-intl for translations
import { useEffect, useMemo, useRef, useState } from "react";
import "./index.scss";
import {
  getTableGanDauKeoTab1,
  getTableGanDauKeoTab2,
} from "@/services/mc/api";
interface TractorTruck {
  id: string;
  equNo: string;
}
interface Jetty {
  id: string;
  equNo: string;
  assign: boolean;
}

function TruckAllocation() {
  const t = useTranslations("TruckAllocation");
  const tractorTruckGridRef = useRef<AgGridReact>(null);
  const jettyGridRef = useRef<AgGridReact>(null);

  const [tractorTruckData, setTractorTruckData] = useState<TractorTruck[]>([]);
  const [jettyData, setJettyData] = useState<Jetty[]>([]);

  const fetchData = async () => {
    try {
      const response = await getTableGanDauKeoTab1();
      setTractorTruckData(response.data.data);
      const response2 = await getTableGanDauKeoTab2();
      setJettyData(response2.data.data);
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Define column definitions for each table
  // Define column definitions for each table using useMemo
  const tractorTruckColumnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t("tractorTruckID"),
        field: "id",
        editable: false,
      },
      {
        headerName: t("tractorTruckIDName"),
        field: "equNo",
        editable: false,
      },
    ],
    [t]
  );

  const jettyColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("jettyID"), field: "id", editable: false },
      {
        headerName: t("jettyName"),
        field: "equNo",
        editable: false,
      },
      { headerName: t("status"), field: "assign" },
    ],
    [t]
  );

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
                showExportExcel={true}
                exportFileName="Mẫu-Phân-bổ-xe-đầu-kéo.xlsx"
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
                showExportExcel={true}
                exportFileName="Mẫu-Phân-bổ-cầu-bờ.xlsx"
              />
            </Col>
          </Row>
        </>
      }
    />
  );
}

export default TruckAllocation;
