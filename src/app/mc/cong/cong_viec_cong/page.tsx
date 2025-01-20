/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import AgGridComponent from "@/components/basicUI/cTableAG";
import InputSearch from "@/components/basicUI/InputSearch";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Button, Col, Row } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineDelete, AiOutlineLoading3Quarters } from "react-icons/ai";

interface gate {
  commandNo: string;
  containerNo: string;
  typeOfGateJob: string;
  vessel: string;
  yardPosition: string;
  vehicleNumber: string;
  direction: string;
  isoSize: string;
  fe: string;
  incomingVehicle: string;
  gtt: string;
  entranceGate: string;
}

function GateJob() {
  const t = useTranslations("GateJob");
  const [isClient, setIsClient] = useState(false);
  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);
  const [rowData] = useState<gate[]>([
    {
      commandNo: "CMD001",
      containerNo: "CONT001",
      typeOfGateJob: "Entry",
      vessel: "Vessel A",
      yardPosition: "Position 1",
      vehicleNumber: "VN001",
      direction: "Inbound",
      isoSize: "20",
      fe: "Yes",
      incomingVehicle: "Vehicle A",
      entranceGate: "Gate 1",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD002",
      containerNo: "CONT002",
      typeOfGateJob: "Entry",
      vessel: "Vessel B",
      yardPosition: "Position 2",
      vehicleNumber: "VN002",
      direction: "Inbound",
      isoSize: "40",
      fe: "No",
      incomingVehicle: "Vehicle B",
      entranceGate: "Gate 2",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD003",
      containerNo: "CONT003",
      typeOfGateJob: "Exit",
      vessel: "Vessel C",
      yardPosition: "Position 3",
      vehicleNumber: "VN003",
      direction: "Outbound",
      isoSize: "20",
      fe: "Yes",
      incomingVehicle: "Vehicle C",
      entranceGate: "Gate 3",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD004",
      containerNo: "CONT004",
      typeOfGateJob: "Entry",
      vessel: "Vessel D",
      yardPosition: "Position 4",
      vehicleNumber: "VN004",
      direction: "Inbound",
      isoSize: "40",
      fe: "No",
      incomingVehicle: "Vehicle D",
      entranceGate: "Gate 4",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD005",
      containerNo: "CONT005",
      typeOfGateJob: "Exit",
      vessel: "Vessel E",
      yardPosition: "Position 5",
      vehicleNumber: "VN005",
      direction: "Outbound",
      isoSize: "20",
      fe: "Yes",
      incomingVehicle: "Vehicle E",
      entranceGate: "Gate 5",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD006",
      containerNo: "CONT006",
      typeOfGateJob: "Entry",
      vessel: "Vessel F",
      yardPosition: "Position 6",
      vehicleNumber: "VN006",
      direction: "Inbound",
      isoSize: "40",
      fe: "No",
      incomingVehicle: "Vehicle F",
      entranceGate: "Gate 6",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD007",
      containerNo: "CONT007",
      typeOfGateJob: "Exit",
      vessel: "Vessel G",
      yardPosition: "Position 7",
      vehicleNumber: "VN007",
      direction: "Outbound",
      isoSize: "20",
      fe: "Yes",
      incomingVehicle: "Vehicle G",
      entranceGate: "Gate 7",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD008",
      containerNo: "CONT008",
      typeOfGateJob: "Entry",
      vessel: "Vessel H",
      yardPosition: "Position 8",
      vehicleNumber: "VN008",
      direction: "Inbound",
      isoSize: "40",
      fe: "No",
      incomingVehicle: "Vehicle H",
      entranceGate: "Gate 8",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD009",
      containerNo: "CONT009",
      typeOfGateJob: "Exit",
      vessel: "Vessel I",
      yardPosition: "Position 9",
      vehicleNumber: "VN009",
      direction: "Outbound",
      isoSize: "20",
      fe: "Yes",
      incomingVehicle: "Vehicle I",
      entranceGate: "Gate 9",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD010",
      containerNo: "CONT010",
      typeOfGateJob: "Entry",
      vessel: "Vessel J",
      yardPosition: "Position 10",
      vehicleNumber: "VN010",
      direction: "Inbound",
      isoSize: "40",
      fe: "No",
      incomingVehicle: "Vehicle J",
      entranceGate: "Gate 10",
      gtt: "04:00:12",
    },
    {
      commandNo: "CMD011",
      containerNo: "CONT010",
      typeOfGateJob: "Entry",
      vessel: "Vessel J",
      yardPosition: "Position 10",
      vehicleNumber: "VN010",
      direction: "Inbound",
      isoSize: "40",
      fe: "No",
      incomingVehicle: "Vehicle J",
      entranceGate: "Gate 10",
      gtt: "19:30:12",
    },
  ]);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "commandNo", headerName: t("commandNo"), editable: true },
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      {
        field: "typeOfGateJob",
        headerName: t("typeOfGateJob"),
        editable: true,
      },
      { field: "vessel", headerName: t("vessel"), editable: true },
      { field: "yardPosition", headerName: t("yardPosition"), editable: true },
      {
        field: "vehicleNumber",
        headerName: t("vehicleNumber"),
        editable: true,
      },
      { field: "direction", headerName: t("direction"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: t("fe"), editable: true },
      {
        field: "incomingVehicle",
        headerName: t("incomingVehicle"),
        editable: true,
      },
      {
        field: "gtt",
        headerName: "GTT",
        editable: true,
      },
      { field: "entranceGate", headerName: t("entranceGate"), editable: true },
    ],
    [t]
  );
  const gridRef = useRef<AgGridReact>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  if (!isClient) {
    return null;
  }
  return (
    <LayoutContent
      layoutType={3}
      content1={
        <div
          className="cargo-container"
          style={{ width: "100%", height: "100%" }}
        >
          <Row gutter={12}>
            <Col className="gutter-row" span={7}>
              <CInputLabel label={t("commandNo")} />
            </Col>
            <Col className="gutter-row" span={6}>
              <CInputLabel label={t("containerNo")} />
            </Col>
            <Col className="gutter-row" span={6}>
              <CInputLabel label={t("typeOfGateJob")} />
            </Col>
            <Col
              style={{ display: "flex", gap: 12 }}
              className="gutter-row"
              span={5}
            >
              <Button
                className="query-button"
                icon={<AiOutlineLoading3Quarters />}
                style={{
                  padding: "18px",
                  border: "1px solid #EFB008",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#EFB008",
                }}
              >
                {t("query")}
              </Button>
              <Button
                className="cancel-button"
                icon={<AiOutlineDelete />}
                style={{
                  padding: "18px",
                  border: "1px solid #D83232",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  backgroundColor: "white",
                  color: "#D83232",
                }}
              >
                {t("cancelJob")}
              </Button>
            </Col>
          </Row>
        </div>
      }
      content2={
        <>
          <div style={{ marginBottom: "12px" }}>
            <InputSearch
              placeholder={t("search")}
              id="filter-text-box"
              onInput={onFilterTextBoxChanged}
            />
          </div>
          <AgGridComponent
            rowData={rowData}
            columnDefs={columnDefs}
            gridRef={gridRef}
            maxRowsVisible={12}
          />
        </>
      }
    />
  );
}

export default GateJob;
