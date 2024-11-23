"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import Cselect from "@/components/basicUI/Cselect";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useRef } from "react";
import { RiLock2Line } from "react-icons/ri";

export default function LiftOnOffOrder() {
  const t = useTranslations("LiftOnOffOrder");
  const gridRef = useRef<AgGridReact>(null);

  const rowData = [{ typecd: "RS", block: "A1", detail: "" }];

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
  return (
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
              }}
              span={4}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "50%",
                  height: 37,
                  backgroundColor: "#5DC9EF",
                  borderTopLeftRadius: 8,
                  borderBottomLeftRadius: 8,
                  display: "flex",
                  fontWeight: 600,
                  justifyContent: "center",
                  alignItems: "center",
                }}
                className=""
              >
                {"20'"}
              </div>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: "0",
                  width: "50%",
                  height: 36,
                  borderTopRightRadius: 8,
                  borderBottomRightRadius: 8,
                  display: "flex",
                  justifyContent: "center",
                  color: "#ccc",
                  fontWeight: 600,
                  alignItems: "center",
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
  );
}
