/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import ActionButtons from "@/components/action-button";
import CInputLabel from "@/components/basicUI/CInputLabel";
import Cselect from "@/components/basicUI/Cselect";
import LayoutContent from "@/components/layoutContent";
import { Col, Row } from "antd";
import { ColorPicker } from "antd/lib";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import type { ColorPickerProps, GetProp } from "antd";
import YBayDetail from "./YBayDetail";
import "./index.scss";
type Color = Extract<
  GetProp<ColorPickerProps, "value">,
  string | { cleared: any }
>;
// const sizeMedium = {
//   nameDisplay: "block",
//   nameFontSize: "25px",
//   gridTiersGap: "10px",
//   gridTiersMarginBottom: "10px",
//   gridCellBorder: "1px solid black",
//   gridCellsWidth: "60px",
//   gridCellHeight: "60px",
//   rowLabelWidth: "60px",
//   gridTiersDisplay: "flex",
//   gridRowDisplay: "flex",
// };

// const sizeLarge = {
//   nameDisplay: "block",
//   nameFontSize: "35px",
//   gridTiersGap: "50px",
//   gridTiersMarginBottom: "25px",
//   gridCellBorder: "1px solid black",
//   gridCellsWidth: "100px",
//   gridCellHeight: "100px",
//   rowLabelWidth: "100px",
//   gridTiersDisplay: "flex",
//   gridRowDisplay: "flex",
// };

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
};
export default function DisplayEntireBlock() {
  const [color, setColor] = useState<Color>(); // Màu mặc định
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

  const dataAllBlock = [
    {
      id: "1",
      BLOCK: "A2",
      MXBAY: 8,
      MXROW: 5,
      MXTIER: 5,
    },
    {
      id: "2",
      BLOCK: "A1",
      MXBAY: 5,
      MXROW: 3,
      MXTIER: 3,
    },
    {
      id: "3",
      BLOCK: "A3",
      MXBAY: 9,
      MXROW: 6,
      MXTIER: 7,
    },
  ];
  return (
    <>
      <LayoutContent
        layoutType={10}
        content1={
          <>
            <Row gutter={16}>
              <Col span={20}>
                <Row gutter={16}>
                  <Col span={1}>
                    <Image
                      width={30}
                      height={30}
                      alt="ruler"
                      src="/assets/image/tsRuler1.png"
                    />
                  </Col>
                  <Col span={1}>
                    <Image
                      width={30}
                      height={30}
                      alt="ruler"
                      src="/assets/image/contexthelp.png"
                    />
                  </Col>
                  <Col span={1}>
                    <Image
                      width={30}
                      height={30}
                      alt="ruler"
                      src="/assets/image/ListCont.png"
                    />
                  </Col>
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
              <Col span={4}>
                <ActionButtons onSave={() => {}} />
              </Col>
            </Row>
          </>
        }
        content2={<div>Content 2</div>}
        content3={
          <>
            {dataAllBlock.map((block) => (
              <div
                key={block.id}
                className="main-container"
                style={{
                  display: "flex",
                  alignItems: "center",
                  // width: "fit-content",
                  width: `${
                    block.MXBAY * (block.MXROW * 10) +
                    50 +
                    (block.MXROW * 2 + 3)
                  }px`,
                }}
              >
                <div
                  style={{ width: "50px" }}
                  className="main-container__blockName"
                >
                  {block.BLOCK}
                </div>
                <div
                  style={{
                    display: "flex",
                    width: `${block.MXBAY * (block.MXROW * 10)}px`,
                    borderLeft: "1px solid black",
                  }}
                >
                  {[...Array(block.MXBAY)].map((_, index) => (
                    <div key={index} style={{ borderRight: "1px solid black" }}>
                      <YBayDetail
                        MXBAY={block.MXBAY}
                        MXROW={block.MXROW}
                        MXTIER={block.MXTIER}
                        SIZE={sizeSmall}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        }
      />
    </>
  );
}
