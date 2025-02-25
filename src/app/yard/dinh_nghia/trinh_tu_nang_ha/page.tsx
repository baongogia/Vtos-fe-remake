/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cbutton from "@/components/basicUI/Cbutton";
import AgGridComponent from "@/components/basicUI/cTableAG";
import LayoutContent from "@/components/layoutContent";
import { AgGridReact } from "@ag-grid-community/react";
import { Col, Row } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { RiLock2Line } from "react-icons/ri";
import RowView from "./Row";
import BayView from "./Bay";
import CblockSelect from "@/components/basicUI/CapiSelect/BlockSelect";
import { getBlockData } from "@/services/yard/api";

export default function LiftOnOffOrder() {
  const t = useTranslations("LiftOnOffOrder");
  const gridRef = useRef<AgGridReact>(null);
  // Disable scroll x
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // State
  const [viewMode, setViewMode] = useState<"Bay" | "Row">("Bay");
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  // Select view
  const selectView = () => {
    return (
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
          onClick={() => setViewMode("Bay")}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "50%",
            height: 37,
            backgroundColor: viewMode === "Bay" ? "#5DC9EF" : "#fff",
            borderTopLeftRadius: 8,
            borderBottomLeftRadius: 8,
            display: "flex",
            fontWeight: 600,
            justifyContent: "center",
            alignItems: "center",
            color: viewMode === "Bay" ? "#fff" : "#ccc",
          }}
        >
          {"Bay View"}
        </div>
        <div
          onClick={() => setViewMode("Row")}
          style={{
            position: "absolute",
            top: 0,
            right: "0",
            width: "50%",
            height: 36,
            backgroundColor: viewMode === "Row" ? "#5DC9EF" : "#fff",
            borderTopRightRadius: 8,
            borderBottomRightRadius: 8,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontWeight: 600,
            color: viewMode === "Row" ? "#fff" : "#ccc",
          }}
        >
          {"Row View"}
        </div>
      </Col>
    );
  };
  // Data
  const [blockData, setBlockData] = useState([]);
  const fetchBlockData = async (selectedBlock: string) => {
    try {
      const res = await getBlockData(selectedBlock);
      setBlockData(res.data);
    } catch (e) {
      console.log(e);
    }
  };

  const columnDefs = [
    {
      headerName: t("typecd"),
      field: "typeCd",
    },
    {
      headerName: "Block",
      field: "block",
      editable: true,
    },
    {
      headerName: t("detail"),
      field: "detail",
      editable: true,
    },
  ];

  return (
    <LayoutContent
      layoutType={13}
      content1={
        <>
          <Row>
            {/* Select block */}
            <Col span={11}>
              <CblockSelect
                style={{ width: "70%", height: 36 }}
                label={"Block"}
                onChange={(value) => {
                  setSelectedBlock(value);
                  fetchBlockData(value);
                }}
              />
            </Col>
            {/* Select view */}
            {selectView()}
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
                >
                  <RiLock2Line size={20} />
                  {t("lockBlock")}
                </div>
              </Cbutton>
            </Col>
            {/* Table */}
          </Row>
        </>
      }
      content2={
        <AgGridComponent
          rowData={blockData}
          columnDefs={columnDefs}
          gridRef={gridRef}
          columnFlex={0}
        />
      }
      content3={
        viewMode === "Bay" ? (
          <BayView BLOCK={selectedBlock} />
        ) : (
          <RowView BLOCK={selectedBlock} />
        )
      }
    />
  );
}
