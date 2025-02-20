"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { RiLock2Line } from "react-icons/ri";
import Bay from "./Bay";

export default function LiftOnOffOrder() {
  const t = useTranslations("LiftOnOffOrder");
  const gridRef = useRef<AgGridReact>(null);

  // State để kiểm soát lựa chọn
  const [selectedSize, setSelectedSize] = useState<"20" | "40">("20");

  const rowData = [
    { typecd: "RS", block: "A1", detail: "" },
    { typecd: "RS", block: "A2", detail: "" },
    { typecd: "RS", block: "B1", detail: "" },
  ];

  const columnDefs = [
    {
      headerName: t("typecd"),
      field: "typecd",
      sortable: true,
    },
    {
      headerName: "Block",
      field: "block",
      editable: true,
      sortable: true,
    },
    {
      headerName: t("detail"),
      field: "detail",
      editable: true,
      sortable: true,
    },
  ];
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  return (
    <div className="">
      <LayoutContent
        layoutType={1}
        content1={
          <>
            <Row>
              {/* Select block */}
              <Col span={11}>
                <Cselect style={{ width: "80%", height: 36 }} label={"Block"} />
              </Col>
              {/* Select cont */}
              <Col
                style={{
                  position: "relative",
                  borderRadius: 8,
                  boxShadow: "1px 1px 6px rgba(0, 0, 0, 0.3)",
                  cursor: "pointer",
                }}
                span={4}
              >
                <div
                  onClick={() => setSelectedSize("20")}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "50%",
                    height: 37,
                    backgroundColor: selectedSize === "20" ? "#5DC9EF" : "#fff",
                    borderTopLeftRadius: 8,
                    borderBottomLeftRadius: 8,
                    display: "flex",
                    fontWeight: 600,
                    justifyContent: "center",
                    alignItems: "center",
                    color: selectedSize === "20" ? "#fff" : "#ccc",
                  }}
                  className=""
                >
                  {"20'"}
                </div>
                <div
                  onClick={() => setSelectedSize("40")}
                  style={{
                    position: "absolute",
                    top: 0,
                    right: "0",
                    width: "50%",
                    height: 36,
                    backgroundColor: selectedSize === "40" ? "#5DC9EF" : "#fff",
                    borderTopRightRadius: 8,
                    borderBottomRightRadius: 8,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontWeight: 600,
                    color: selectedSize === "40" ? "#fff" : "#ccc",
                  }}
                >
                  {"40'"}
                </div>
              </Col>
              {/* Button */}
              <Col
                style={{ display: "flex", justifyContent: "flex-end" }}
                span={9}
              >
                <Cbutton
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 12,
                    gap: 8,
                  }}
                  origin={{
                    bgcolor: "#D83232",
                    color: "white",
                    hoverBgColor: "#D83232",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      color: "white",
                    }}
                    className=""
                  >
                    <RiLock2Line size={20} />
                    {t("lockBlock")}
                  </div>
                </Cbutton>
              </Col>
              {/* Table */}
            </Row>
            <div style={{ marginTop: 12 }} className="">
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                gridRef={gridRef}
                columnFlex={1}
                maxRowsVisible={10}
              />
            </div>
          </>
        }
      />
      <div className="">
        <Bay />
      </div>
    </div>
  );
}
