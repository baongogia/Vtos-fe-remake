/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { ColDef } from "@ag-grid-community/core";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface groupContainer {
  containerNo: string;
  vesselPosition: string;
  operator: string;
  isoSize: string;
  fe: string;
  loadUnloadGuide: string;
  productWeight: string;
  groupWeight: string;
  loadPort: string;
  unloadPort: string;
  arrivalPort: string;
  productType: string;
  tem: string;
  sealNumber: string;
  sealNumber1: string;
  sealNumber2: string;
}

function GroupContainerExportShip() {
  const t = useTranslations("GroupContainerExportShip");
  const [isClient, setIsClient] = useState(false);
  function generateRandomGroupContainerData(count: number): groupContainer[] {
    const operators = ["HAP", "ONE", "HAC"];
    const ports = ["HAP", "ONE", "HAC"];
    const productTypes = ["Product Type A", "Product Type B", "Product Type C"];
    const loadGuides = ["Guide A", "Guide B", "Guide C"];

    return Array.from({ length: count }, (_, index) => ({
      containerNo: `C${index + 1}`,
      vesselPosition: `A1-B1-C1`,
      operator: operators[Math.floor(Math.random() * operators.length)],
      isoSize: `${Math.floor(Math.random() * 10) + 20}`,
      fe: Math.random() > 0.5 ? "Full" : "Empty",
      loadUnloadGuide:
        loadGuides[Math.floor(Math.random() * loadGuides.length)],
      productWeight: `${Math.floor(Math.random() * 2000) + 500}`,
      groupWeight: `${Math.floor(Math.random() * 800) + 200}`,
      loadPort: ports[Math.floor(Math.random() * ports.length)],
      unloadPort: ports[Math.floor(Math.random() * ports.length)],
      arrivalPort: ports[Math.floor(Math.random() * ports.length)],
      productType:
        productTypes[Math.floor(Math.random() * productTypes.length)],
      tem: Math.random() > 0.5 ? "Yes" : "No",
      sealNumber: `SN${Math.floor(Math.random() * 10000)}`,
      sealNumber1: `SN${Math.floor(Math.random() * 10000)}-1`,
      sealNumber2: `SN${Math.floor(Math.random() * 10000)}-2`,
    }));
  }
  const [rowData] = useState<groupContainer[]>(
    generateRandomGroupContainerData(20)
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  const columnDefs: ColDef[] = useMemo(
    () => [
      { field: "containerNo", headerName: t("containerNo"), editable: true },
      {
        field: "vesselPosition",
        headerName: t("vesselPosition"),
        editable: true,
      },
      { field: "operator", headerName: t("operator"), editable: true },
      { field: "isoSize", headerName: t("isoSize"), editable: true },
      { field: "fe", headerName: t("fe"), editable: true },
      {
        field: "loadUnloadGuide",
        headerName: t("loadUnloadGuide"),
        editable: true,
      },
      {
        field: "productWeight",
        headerName: t("productWeight"),
        editable: true,
      },
      { field: "groupWeight", headerName: t("groupWeight"), editable: true },
      { field: "loadPort", headerName: t("loadPort"), editable: true },
      { field: "unloadPort", headerName: t("unloadPort"), editable: true },
      { field: "arrivalPort", headerName: t("arrivalPort"), editable: true },
      { field: "productType", headerName: t("productType"), editable: true },
      { field: "tem", headerName: t("tem"), editable: true },
      { field: "sealNumber", headerName: t("sealNumber"), editable: true },
      { field: "sealNumber1", headerName: t("sealNumber1"), editable: true },
      { field: "sealNumber2", headerName: t("sealNumber2"), editable: true },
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
          className="group-container"
          style={{ width: "100%", height: "100%" }}
        >
          <Row gutter={12}>
            <Col
              className="gutter-row"
              style={{ display: "flex", gap: 2.5 }}
              span={5}
            >
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#E8F7FD",
                  border: "1px solid #5DC9EF",
                }}
                className="button-gap"
              >
                {t("all")}
              </Cbutton>
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#E8F7FD",
                  border: "1px solid #5DC9EF",
                }}
                className="button-gap"
              >
                20
              </Cbutton>
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#E8F7FD",
                  border: "1px solid #5DC9EF",
                }}
                className="button-gap"
              >
                20H
              </Cbutton>
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#E8F7FD",
                  border: "1px solid #5DC9EF",
                }}
                className="button-gap"
              >
                40
              </Cbutton>
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#E8F7FD",
                  border: "1px solid #5DC9EF",
                }}
                className="button-gap"
              >
                40H
              </Cbutton>
              <Cbutton
                origin={{
                  color: "#5DC9EF",
                  bgcolor: "#E8F7FD",
                  border: "1px solid #5DC9EF",
                }}
              >
                45
              </Cbutton>
            </Col>
            <Col className="gutter-row" span={5}>
              <Cselect
                placeholder={t("chooseBlock")}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
            <Col className="gutter-row" span={4}>
              <Cselect
                placeholder={t("chooseBay")}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
            <Col className="gutter-row" span={4}>
              <Cselect
                placeholder={t("chooseArea")}
                style={{ width: "100%", height: "36px" }}
              />
            </Col>
            <Col className="gutter-row" span={4}>
              <CInputLabel label={t("salanPosition")} />
            </Col>
            <Col className="gutter-row" span={2}>
              <Cbutton
                icon={<AiOutlineLoading3Quarters />}
                style={{ width: "100%" }}
                origin={{
                  color: "#efb008",
                  bgcolor: "white",
                  hoverBgColor: "#efb008",
                  hoverColor: "white",
                  border: "1px solid #efb008",
                }}
              >
                {t("query")}
              </Cbutton>
            </Col>
          </Row>
        </div>
      }
      content2={
        <>
          <div style={{ marginBottom: "12px" }}>
            <Cselect
              placeholder={t("portArrival")}
              style={{ width: "365px", height: "36px" }}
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

export default GroupContainerExportShip;
