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
import { getBlockData, getBlockOtp, updateBayRef } from "@/services/yard/api";
import { toast } from "react-toastify";
import Cselect from "@/components/basicUI/Cselect";

export default function LiftOnOffOrder() {
  const t = useTranslations("LiftOnOffOrder");
  const mes = useTranslations("HandleNotion");
  const gridRef = useRef<AgGridReact>(null);
  // State
  const [viewMode, setViewMode] = useState<"Bay" | "Row">("Bay");
  const [selectedBlock, setSelectedBlock] = useState<string>("");
  const [blockOptions, setBlockOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [typeCd, setTypeCd] = useState([]);
  const [detail, setDetail] = useState([]);
  const [blockData, setBlockData] = useState([]);
  const [bays, setBays] = useState<
  {
    block: string;
    bay: string;
    row: string;
    tier: string;
    bayIdx: string;
    rowIdx: string;
    seq: string;
  }[]
>([]);
  // Fetch data
  const fetchBlockOptions = async () => {
    try {
      const res = await getBlockOtp();
      setBlockOptions(
        res.data.map((item: any) => ({ label: item.block, value: item.block }))
      );
    } catch (e) {
      console.error(e);
    }
  };
  const fetchBlockData = async (selectedBlock: string) => {
    try {
      const res = await getBlockData(selectedBlock);
      setBlockData(res.data);
      setTypeCd(res.data.typeCd);
      setDetail(res.data.detail);
      if (res.data.length > 0) {
        toast.success(mes("success.successLoaded"));
      } else {
        toast.warning(mes("nofind"));
      }
    } catch (e) {
      console.error(e);
      toast.error(mes("error.saveFailed"));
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
    },
    {
      headerName: t("detail"),
      field: "detail",
    },
  ];
  // Select view
  const selectView = () => {
    return (
      <Col
        style={{
          position: "relative",
          borderRadius: 8,
          boxShadow: "1px 1px 6px rgba(0, 0, 0, 0.3)",
          cursor: "pointer",
          overflow: "hidden",
          width: 200,
          height: 40,
          backgroundColor: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
        span={4}
      >
        {/* Thanh hiệu ứng chuyển động */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: viewMode === "Bay" ? "0%" : "50%",
            width: "50%",
            height: "100%",
            backgroundColor: "#5DC9EF",
            borderRadius: 8,
            transition: "left 0.3s ease-in-out",
          }}
        />

        {/* Bay View */}
        <div
          onClick={() => setViewMode("Bay")}
          style={{
            position: "relative",
            width: "50%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontWeight: 600,
            color: viewMode === "Bay" ? "#fff" : "#555",
            zIndex: 1,
            transition: "color 0.3s ease-in-out",
          }}
        >
          Bay View
        </div>

        {/* Row View */}
        <div
          onClick={() => setViewMode("Row")}
          style={{
            position: "relative",
            width: "50%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontWeight: 600,
            color: viewMode === "Row" ? "#fff" : "#555",
            zIndex: 1,
            transition: "color 0.3s ease-in-out",
          }}
        >
          Row View
        </div>
      </Col>
    );
  };
  // Block options
  useEffect(() => {
    fetchBlockOptions();
  }, []);
  // Disable scroll x
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);

  const saveSequence = async () => {
    const payload = {
      seqmodels: [{ typeCd: typeCd, detail: detail }],
      bays: bays,
    };
  
    await updateBayRef(payload);
    toast.success("Đã lưu!");
  };

  
  return (
    <LayoutContent
      layoutType={13}
      content1={
        <Row style={{ display: "flex", alignItems: "center" }}>
          {/* Select block */}
          <Col span={11}>
            <Cselect
              style={{ width: "70%", height: 36 }}
              label={"Block"}
              options={blockOptions}
              showSearch
              allowClear
              onChange={(value) => {
                setSelectedBlock(value);
                fetchBlockData(value);
              }}
            />
          </Col>
          {/* Select view mode */}
          {selectView()}
          {/* Button */}
          <Col style={{ display: "flex", justifyContent: "flex-end" }} span={9}>
          <Cbutton onClick={saveSequence}>Lưu thứ tự</Cbutton>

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
        </Row>
      }
      content2={
        <AgGridComponent
          rowData={blockData}
          columnDefs={columnDefs}
          gridRef={gridRef}
        />
      }
      content3={
        <div style={{ height: "75vh" }}>
          {viewMode === "Bay" ? (
            <BayView BLOCK={selectedBlock} setBays={setBays}/>
          ) : (
            <RowView BLOCK={selectedBlock} />
          )}
        </div>
      }
    />
  );
}
