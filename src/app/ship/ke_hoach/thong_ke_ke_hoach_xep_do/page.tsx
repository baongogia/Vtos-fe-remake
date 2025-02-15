/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { selectShipData } from "@/lib/store/slices/shipDataSlice";
import {
  dtoFullContainer,
  dtoTotalContainer,
  GoupFactor,
  Status,
} from "@/model/ship/ke-hoach/TotalExpport";
import { fetTotalPlaning } from "@/services/ship-planning/api";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Radio, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useMediaQuery } from "react-responsive";
import EmptyContainer from "./EmptyContainer";
import FullContainer from "./FullContainer";
import "./index.scss";

// Define the HandlingPlanStatistic type
interface HandlingPlanStatistic {
  ChangeID: number;
  dock: string;
  containerType: string;
  size: string;
  cargoType: string;
  total: number;
  projectedQuantity: number;
  remainingQuantity: number;
}

export default function HandlingPlanStatistic() {
  const t = useTranslations("HandlingPlanStatistic");
  const isTablet = useMediaQuery({ maxWidth: 1024 });
  const gridRef = useRef<AgGridReact>(null);
  const { shipData } = useSelector(selectShipData);
  const [rowDataTotal,setRowDataTotal] = useState<dtoTotalContainer[]>([]);
  const [rowData, setRowData] = useState<dtoFullContainer[]>([]);
  const [status, setStatus] = useState<Status>(Status.Full);

  const [groupFactor, setGroupFactor] = useState<GoupFactor>(
    GoupFactor.Loading
  );
  const handleTabChange = (key: string) => {
    if (key === "1") {
      setStatus(Status.Full); // Khi chuyển sang tab Full Container
    } else if (key === "2") {
      setStatus(Status.Empty); // Khi chuyển sang tab Empty Container
    }
  };
  useEffect(() => {
    const fetData = async () => {
      try {
        if (!shipData?.shipKey) return;
        const res = await fetTotalPlaning(
          shipData?.shipKey,
          status,
          groupFactor
        );
        setRowDataTotal(res.data.total)
        setRowData(res.data.data);
      } catch (error) {
        console.log("Error fetching destination pod:", error);
      }
    };
    fetData();
  }, [status, groupFactor, shipData?.shipKey]);

  const handleRadioChange = (e: any) => {
    setGroupFactor(e.target.value);
  };

  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "POD", headerName: t("dock"), editable: true },
      {
        field: "ContType",
        headerName: t("containerType"),
        editable: true,
      },
      { field: "Size", headerName: t("size"), editable: true },
      { field: "CargoType", headerName: t("cargoType"), editable: true },
      { field: "Total", headerName: t("total"), editable: true },
      {
        field: "PlanQty",
        headerName: t("projectedQuantity"),
        editable: true,
      },
      {
        field: "remainQty",
        headerName: t("remainingQuantity"),
        editable: true,
      },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("FullContainer"),
      children: (
        <>
          <Row style={{ marginBottom: 10 }}>
            <Col span={2}>{t("groupFactor")}</Col>
            <Col span={6}>
              <Radio.Group onChange={handleRadioChange} value={groupFactor}>
                <Radio value={GoupFactor.Loading}>{t("loading")}</Radio>
                <Radio value={GoupFactor.InYard}>{t("inYard")}</Radio>
                <Radio value={GoupFactor.Compared}>{t("compare")}</Radio>
              </Radio.Group>
            </Col>
          </Row>
          <FullContainer
            rowData={rowData}
            columnDefs={columnDefs}
            setStatus={setStatus}
          />
        </>
      ),
    },
    {
      key: "2",
      label: t("EmptyContainer"),
      children: (
        <>
          <Row style={{ marginBottom: 10 }}>
            <Col span={2}>{t("groupFactor")}</Col>
            <Col span={6}>
              <Radio.Group onChange={handleRadioChange} value={groupFactor}>
                <Radio value={GoupFactor.Loading}>{t("loading")}</Radio>
                <Radio value={GoupFactor.InYard}>{t("inYard")}</Radio>
                <Radio value={GoupFactor.Compared}>{t("compare")}</Radio>
              </Radio.Group>
            </Col>
          </Row>
          <EmptyContainer
            rowData={rowData}
            columnDefs={columnDefs}
            setStatus={setStatus}
          />
        </>
      ),
    },
  ];
  const columnDefsTotal: ColDef[] = useMemo(
    () => [
      { field: "vPOD", headerName: t("dock"), editable: true },
      {
        field: "tp",
        headerName: t("containerType"),
        editable: true,
      },
      { field: "SZ", headerName: t("size"), editable: true },
      { field: "vCargoType", headerName: t("cargoType"), editable: true },
      {
        field: "PlanQtyTotal",
        headerName: t("projectedQuantity"),
        editable: true,
      },
      {
        field: "RemainQtyTotal",
        headerName: t("remainingQuantity"),
        editable: true,
      },
      { field: "shipKey", headerName: "ShipKey", editable: true },
    ],
    [t] // Thêm hook t vào dependencies để cập nhật khi ngôn ngữ thay đổi
  );

  return (
    <LayoutContent
      layoutType={3}
      content1={
        <Tabs defaultActiveKey="1" onChange={handleTabChange} items={items} />
      }
      content2={
        <div className="">
          {/* <ChooseShip /> */}
          <Tabs
            defaultActiveKey="1"
            items={[{ key: "3", label: t("total") }]}
          />
          <AgGridComponent
            rowData={rowDataTotal}
            columnDefs={columnDefsTotal}
            gridRef={gridRef}
            maxRowsVisible={7.25}
            columnFlex={isTablet ? 0 : 1}
          />
        </div>
      }
    />
  );
}
