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

type Color = Extract<
  GetProp<ColorPickerProps, "value">,
  string | { cleared: any }
>;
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
        content3={<div>Content 3</div>}
      />
    </>
  );
}
