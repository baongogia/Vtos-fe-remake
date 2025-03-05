/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl"; // Assuming you're using next-intl for translations
import { AgGridReact } from "@ag-grid-community/react";
import "./index.scss";
import Cbutton from "@/components/basicUI/Cbutton";
import { ColDef } from "@ag-grid-community/core";
import { getEquQuay, getEquYard, getTruck } from "@/services/mc/api";
import { toast } from "react-toastify";

function EquipmentAllocation1() {
  const t = useTranslations("EquipmentAllocation1");
  const tractorTruckGridRef = useRef<AgGridReact>(null);
  const wharfGridRef = useRef<AgGridReact>(null);
  const jettyGridRef = useRef<AgGridReact>(null);
  const gateGridRef = useRef<AgGridReact>(null);
  const [selectedDeviceName, setSelectedDeviceName] = useState("***");
  const [rowDataTruck, setRowDataTruck] = useState<any[]>([]);
  const [rowDataEquYard, setRowDataEquYard] = useState<any[]>([]);
  const [rowDataEquQuay, setRowDataEquQuay] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const truckData = await getTruck();
      setRowDataTruck(truckData.data);
      const equYardData = await getEquYard();
      setRowDataEquYard(equYardData.data);
      const equQuayData = await getEquQuay();
      setRowDataEquQuay(equQuayData.data);
    } catch (error: any) {
      toast.error(error.response.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  const tractorTruckColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("equName"), field: "equNo", editable: false, },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  const wharfColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("equName"), field: "equNo", editable: false },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  const jettyColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("equName"), field: "equNo", editable: false },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  const gateColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t("equName"), field: "equNo", editable: false },
      { headerName: t("status"), field: "status" },
    ],
    [t]
  );

  // Disable horizontal scrolling
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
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
              rowData={rowDataTruck}
              columnDefs={tractorTruckColumnDefs}
              gridRef={tractorTruckGridRef}
              maxRowsVisible={3}
              columnFlex={1}
              rowSelection="single"
              onSelectionChanged={() =>
                onSelectionChanged(tractorTruckGridRef, "equNo")
              }
            />
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("wharfTitle")}</h2>
            <AgGridComponent
              rowData={rowDataEquYard}
              columnDefs={wharfColumnDefs}
              gridRef={wharfGridRef}
              maxRowsVisible={3}
              columnFlex={1}
              rowSelection="single"
              onSelectionChanged={() =>
                onSelectionChanged(wharfGridRef, "equNo")
              }
            />
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("jettyTitle")}</h2>
            <AgGridComponent
              rowData={rowDataEquQuay}
              columnDefs={jettyColumnDefs}
              gridRef={jettyGridRef}
              maxRowsVisible={3}
              columnFlex={1}
              rowSelection="single"
              onSelectionChanged={() =>
                onSelectionChanged(jettyGridRef, "equNo")
              }
            />
          </Col>
          <Col span={12}>
            <h2 className="titleD">{t("gateTitle")}</h2>
            <AgGridComponent
              rowData={rowDataEquQuay}
              columnDefs={gateColumnDefs}
              gridRef={gateGridRef}
              maxRowsVisible={3}
              columnFlex={1}
              rowSelection="single"
              onSelectionChanged={() =>
                onSelectionChanged(gateGridRef, "gateNo")
              }
            />
          </Col>
        </Row>
      }
    />
  );
}

export default EquipmentAllocation1;
