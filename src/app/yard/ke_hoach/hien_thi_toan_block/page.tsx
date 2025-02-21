/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import { ColorPicker } from "antd";
import { SlSizeActual } from "react-icons/sl";
import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { ColorPickerProps, GetProp } from "antd";
import YBayDetail from "./YBayDetail";
import "./index.scss";
import Draggable, { DraggableData, DraggableEvent } from "react-draggable";
import Cbutton from "@/components/basicUI/Cbutton";
type Color = Extract<
  GetProp<ColorPickerProps, "value">,
  string | { cleared: any }
>;

interface BlockData {
  id: string;
  BLOCK: string;
  MXBAY: number;
  MXROW: number;
  MXTIER: number;
  x: number;
  y: number;
}

const sizeMedium = {
  nameDisplay: "block",
  nameFontSize: "25px",
  gridTiersGap: "10px",
  gridTiersMarginBottom: "10px",
  gridCellBorder: "1px solid black",
  gridCellsWidth: "60px",
  gridCellHeight: "60px",
  rowLabelWidth: "60px",
  gridTiersDisplay: "flex",
  gridRowDisplay: "flex",
  type: "sizeMedium",
};

const sizeLarge = {
  nameDisplay: "block",
  nameFontSize: "35px",
  gridTiersGap: "50px",
  gridTiersMarginBottom: "25px",
  gridCellBorder: "1px solid black",
  gridCellsWidth: "100px",
  gridCellHeight: "100px",
  rowLabelWidth: "100px",
  gridTiersDisplay: "flex",
  gridRowDisplay: "flex",
  type: "sizeLarge",
};

const sizeSmall = {
  nameDisplay: "none",
  nameFontSize: "25px",
  gridTiersGap: "5px",
  gridTiersMarginBottom: "25px",
  gridCellsWidth: "10px",
  gridCellHeight: "10px",
  gridCellBorder: "0px solid black",
  rowLabelWidth: "10px",
  gridTiersDisplay: "none",
  gridRowDisplay: "none",
  type: "sizeSmall",
};

export default function DisplayEntireBlock() {
  const [color, setColor] = useState<Color>();
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [selectedBay, setSelectedBay] = useState<number | null>(null);
  const [isDraggable, setIsDraggable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSelectDetail, setIsSelectDetail] = useState(false);
  const dragStartPosition = useRef({ x: 0, y: 0 });

  const [viewMode, setViewMode] = useState<"blocks" | "bays" | "bayDetail">(
    "blocks"
  );
  useEffect(() => {
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";

    return () => {
      document.body.style.overflowX = "auto";
      document.documentElement.style.overflowX = "auto";
    };
  }, []);
  // Tính toán màu nền từ giá trị của ColorPicker
  const bgColor = useMemo<string>(
    () =>
      typeof color === "string" ? color : color?.toHexString() || "#ffffff",
    [color]
  );
  // CSS cho nút
  const imgStyle: React.CSSProperties = {
    backgroundColor: bgColor,
    borderRadius: "4px",
    padding: "5px",
  };
  // Block Data
  const [dataAllBlock, setDataAllBlock] = useState<BlockData[]>([
    {
      id: "1",
      BLOCK: "A2",
      MXBAY: 8,
      MXROW: 5,
      MXTIER: 5,
      x: 0,
      y: 0,
    },
    {
      id: "2",
      BLOCK: "A1",
      MXBAY: 5,
      MXROW: 3,
      MXTIER: 3,
      x: 0,
      y: 0,
    },
    {
      id: "3",
      BLOCK: "A3",
      MXBAY: 9,
      MXROW: 6,
      MXTIER: 7,
      x: 0,
      y: 0,
    },
  ]);
  // OPR Data
  const oprData = [
    { color: "#FF5733", name: "HAC", quantity: 1200 },
    { color: "lightgray", name: "PQR", quantity: 2050 },
    { color: "lightgray", name: "STU", quantity: 1100 },
    { color: "#27AE60", name: "GHI", quantity: 1450 },
    { color: "lightgray", name: "VWX", quantity: 1340 },
    { color: "#8E44AD", name: "MNO", quantity: 1760 },
    { color: "lightgray", name: "YZA", quantity: 1570 },
    { color: "#F1C40F", name: "JKL", quantity: 980 },
    { color: "lightgray", name: "BCD", quantity: 1880 },
    { color: "#3498DB", name: "DEF", quantity: 2300 },
    { color: "lightgray", name: "HIJ", quantity: 2190 },
    { color: "lightgray", name: "EFG", quantity: 1720 },
    { color: "lightgray", name: "KLM", quantity: 1430 },
  ];
  // Area Data
  const [areaData, setAreaData] = useState([
    {
      id: "1",
      area: "APRON",
      x: 0,
      y: 0,
      capacity: 1000,
    },
    {
      id: "2",
      area: "OOG",
      x: 0,
      y: 60,
      capacity: 100,
    },
    {
      id: "3",
      area: "STOCK",
      x: 0,
      y: 120,
      capacity: 500,
    },
  ]);
  // Handle Drag
  const handleDragStart = (e: DraggableEvent, data: DraggableData) => {
    dragStartPosition.current = { x: data.x, y: data.y };
    setIsDragging(false);
  };
  const handleDragEnd = () => {
    setTimeout(() => setIsDragging(false), 100);
  };
  const handleBlockDrag =
    (blockIndex: number) => (e: DraggableEvent, data: DraggableData) => {
      const deltaX = Math.abs(data.x - dragStartPosition.current.x);
      const deltaY = Math.abs(data.y - dragStartPosition.current.y);

      if (deltaX > 5 || deltaY > 5) {
        setIsDragging(true);
      }
      setDataAllBlock((prevBlocks) =>
        prevBlocks.map((block, index) =>
          index === blockIndex
            ? { ...block, x: Math.max(0, data.x), y: Math.max(0, data.y) }
            : block
        )
      );
    };
  const handleDragArea =
    (areaIndex: number) => (e: DraggableEvent, data: DraggableData) => {
      const deltaX = Math.abs(data.x - dragStartPosition.current.x);
      const deltaY = Math.abs(data.y - dragStartPosition.current.y);

      if (deltaX > 5 || deltaY > 5) {
        setIsDragging(true);
      }
      setAreaData((prevAreas) =>
        prevAreas.map((area, index) =>
          index === areaIndex
            ? {
                ...area,
                x: Math.max(0, data.x),
                y: Math.max(0, data.y),
              }
            : area
        )
      );
    };
  // Operator
  const oprNum = (backgroundColor: string, oprCD: string, number: number) => {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          height: 36,
          boxShadow: "2px 2px 2px 0px rgba(0,0,0,0.2)",
          borderRadius: "4px",
        }}
      >
        <div
          style={{
            width: "30%",
            height: "100%",
            backgroundColor: backgroundColor,
            borderRadius: "4px",
          }}
        ></div>
        <div
          style={{
            width: "35%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: "20px",
            alignItems: "center",
            borderRadius: "4px",
          }}
        >
          {oprCD}
        </div>
        <div
          style={{
            width: "35%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: "20px",
            alignItems: "center",
            borderRadius: "4px",
          }}
        >
          {number}
        </div>
      </div>
    );
  };

  const content3 = () => {
    return (
      <div
        className="drag-container"
        style={{
          height: viewMode === "blocks" ? "80vh" : "88vh",
          overflow: "auto",
          position: "relative",
        }}
      >
        {/* Hiển thị toàn bộ các block - mode = blocks */}
        {viewMode === "blocks" && (
          <>
            {/* Display all block */}
            {dataAllBlock.map((block: any, index: any) => (
              <Draggable
                key={block.id}
                disabled={!isDraggable}
                position={{ x: block.x, y: block.y }}
                onDrag={handleBlockDrag(index)}
                onStart={handleDragStart}
                onStop={handleDragEnd}
              >
                <div
                  key={block.id}
                  className="main-container"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    cursor: isDraggable ? "grab" : "default",
                    width: `${
                      block.MXBAY * (block.MXROW * 10) +
                      50 +
                      (block.MXROW * 2 + 3)
                    }px`,
                  }}
                >
                  {/* Block name */}
                  <div
                    style={{
                      width: "50px",
                      height: "30px",
                    }}
                    className="main-container__blockName"
                    onClick={
                      isDragging === false
                        ? () => {
                            setSelectedBlock(block.BLOCK);
                            setViewMode("bays");
                          }
                        : () => {}
                    }
                  >
                    {block.BLOCK}
                  </div>
                  {/* Block Bay */}
                  <div
                    style={{
                      display: "flex",
                      width: `${block.MXBAY * (block.MXROW * 10)}px`,
                      height: 45,

                      borderLeft: "1px solid black",
                    }}
                  >
                    {[...Array(block.MXBAY)].map((_, index) => {
                      return (
                        <div
                          key={index}
                          style={{
                            borderRight: "1px solid black",
                            cursor: "pointer",
                            display: "flex",
                            justifyContent: "flex-end",
                          }}
                          onClick={
                            !isDragging
                              ? () => {
                                  setSelectedBlock(block.BLOCK);
                                  setSelectedBay(index + 1);
                                  setViewMode("bayDetail");
                                }
                              : () => {}
                          }
                        >
                          <YBayDetail
                            key={index}
                            index={index + 1}
                            MXROW={block.MXROW}
                            MXTIER={block.MXTIER}
                            BLOCK={block.BLOCK}
                            SIZE={sizeSmall}
                            oprData={oprData}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Draggable>
            ))}
            {/* Display all area */}
            {areaData.map((area, index) => (
              <Draggable
                key={area.id}
                disabled={!isDraggable}
                position={{ x: area.x, y: area.y }}
                axis="both"
                onDrag={handleDragArea(index)}
                onStart={handleDragStart}
                onStop={handleDragEnd}
              >
                <div
                  style={{
                    position: "relative",
                    cursor: isDraggable ? "grab" : "default",
                  }}
                >
                  <div
                    key={area.id}
                    style={{
                      position: "absolute",
                      width: 80,
                      height: 45,
                      border: "1px solid black",
                      borderRight: "none",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontWeight: "bold",
                    }}
                  >
                    {area.area}
                  </div>
                  <div
                    key={area.id}
                    style={{
                      height: 45,
                      width: area.capacity,
                      border: "2px dotted black",
                      position: "absolute",
                      left: 80,
                    }}
                  ></div>
                </div>
              </Draggable>
            ))}
          </>
        )}

        {/* Hiển thị các bay của Block đã chọn - mode = bays */}
        {viewMode === "bays" && (
          <div style={{ position: "relative" }}>
            {dataAllBlock
              .filter((block) => block.BLOCK === selectedBlock)
              .map((block) => (
                <div
                  key={block.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "10px",
                    justifyContent: "center",
                    flexWrap: "wrap",
                    alignItems: "center",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  {[...Array(block.MXBAY)].map((_, index) => (
                    <div
                      key={index}
                      style={{
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        setSelectedBay(index + 1);
                        setViewMode("bayDetail");
                      }}
                    >
                      <YBayDetail
                        MXROW={block.MXROW}
                        MXTIER={block.MXTIER}
                        SIZE={sizeMedium}
                        BLOCK={block.BLOCK}
                        index={index + 1}
                        key={index}
                        isSelectDetail={isSelectDetail}
                      />
                    </div>
                  ))}
                </div>
              ))}
            <div
              className="detail"
              onClick={() => setIsSelectDetail(!isSelectDetail)}
              style={{
                backgroundColor: isSelectDetail
                  ? "rgb(23, 121, 40, 0.8)"
                  : "#05cfd6",
              }}
            >
              <Image
                width={30}
                height={30}
                alt="ruler"
                src="/assets/image/contexthelp.png"
              />
            </div>
          </div>
        )}
        {/* Hiển thị chi tiết Bay - mode = bayDetails */}
        {viewMode === "bayDetail" && (
          <>
            {selectedBay !== null && (
              <YBayDetail
                MXROW={
                  dataAllBlock.find((block) => block.BLOCK === selectedBlock)
                    ?.MXROW || 0
                }
                MXTIER={
                  dataAllBlock.find((block) => block.BLOCK === selectedBlock)
                    ?.MXTIER || 0
                }
                BLOCK={
                  dataAllBlock.find((block) => block.BLOCK === selectedBlock)
                    ?.BLOCK || ""
                }
                SIZE={sizeLarge}
                index={selectedBay}
                key={selectedBay}
                isSelectDetail={isSelectDetail}
              />
            )}
            <div
              className="detail"
              onClick={() => setIsSelectDetail(!isSelectDetail)}
              style={{
                backgroundColor: isSelectDetail
                  ? "rgb(23, 121, 40, 0.8)"
                  : "#05cfd6",
              }}
            >
              <Image
                width={30}
                height={30}
                alt="ruler"
                src="/assets/image/contexthelp.png"
              />
            </div>
          </>
        )}
        {/* DownSize */}
        <div
          className="downSize"
          style={{ display: `${viewMode === "blocks" ? "none" : ""}` }}
          onClick={() =>
            viewMode === "bays"
              ? setViewMode("blocks")
              : viewMode === "bayDetail"
              ? setViewMode("bays")
              : ""
          }
        >
          <SlSizeActual size={20} color="#fff" />
        </div>
      </div>
    );
  };

  return (
    <>
      <LayoutContent
        layoutType={viewMode === "bays" || viewMode === "bayDetail" ? 1 : 10}
        content1={
          viewMode === "blocks" ? (
            <>
              <Row gutter={16}>
                <Col span={20}>
                  <Row gutter={16}>
                    {/* Move Position */}
                    <Col span={1}>
                      <div
                        style={{
                          borderBottom: isDraggable ? "5px darkblue solid" : "",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          cursor: "pointer",
                        }}
                      >
                        <Image
                          width={30}
                          height={30}
                          alt="ruler"
                          src="/assets/image/tsRuler1.png"
                          onClick={() => setIsDraggable((prev) => !prev)}
                        />
                      </div>
                    </Col>
                    {/* Help ?? */}
                    <Col span={1}>
                      <Image
                        width={30}
                        height={30}
                        alt="ruler"
                        src="/assets/image/contexthelp.png"
                      />
                    </Col>
                    {/* List Containers */}
                    <Col span={1}>
                      <Image
                        width={30}
                        height={30}
                        alt="ruler"
                        src="/assets/image/ListCont.png"
                      />
                    </Col>
                    {/* Color Picker */}
                    <Col span={1}>
                      <ColorPicker value={color} onChange={setColor}>
                        <Image
                          width={30}
                          height={30}
                          alt="ruler"
                          src="/assets/image/color.png"
                          quality={100}
                          style={imgStyle}
                        />
                      </ColorPicker>
                    </Col>
                    {/* Filters */}
                    <Col span={5}>
                      <CInputLabel
                        label="Số container"
                        style={{ width: "100%", height: 36 }}
                      />
                    </Col>
                    <Col span={5}>
                      <Cselect style={{ width: "100%" }} label="Mode" />
                    </Col>
                  </Row>
                </Col>
                {/* Save */}
                <Col style={{ marginBottom: -12 }} span={4}>
                  <ActionButtons onSave={() => {}} />
                </Col>
              </Row>
            </>
          ) : (
            content3()
          )
        }
        content2={
          viewMode === "blocks" ? (
            <>
              <Row
                style={{ overflow: "auto", height: "80vh" }}
                gutter={[12, 12]}
              >
                <Col span={24}>
                  <Cselect className="fullW" label="Operator"></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect className="fullW" label="Cargo Type"></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect className="fullW" label="SzTp"></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect className="fullW" label="FPOD"></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect className="fullW" label="POD"></Cselect>
                </Col>
                <Col span={24}>
                  <Cselect className="fullW" label="Vessel"></Cselect>
                </Col>
                <Col span={24}>
                  <Cbutton style={{ width: 110 }}>Preview</Cbutton>
                </Col>
                {oprData.map((opr, index) => (
                  <Col span={24} key={index}>
                    {oprNum(opr.color, opr.name, opr.quantity)}
                  </Col>
                ))}
              </Row>
            </>
          ) : null
        }
        content3={viewMode === "blocks" ? content3() : null}
      />
    </>
  );
}
