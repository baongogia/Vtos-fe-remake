"use client";
import React from "react";
import "./bay.scss";
import { Card, Col, Row, Typography } from "antd";

const { Text } = Typography;

interface BayLayoutProps {
  bayTitle: string;
  highlightedSlot?: Array<{
    row: number;
    column: number;
    content: {
      top: string;
      bottom: string;
      number: string;
    };
    color: string;
  }>;
  hiddenSlots?: Array<{ row: number; column: number }>;
  fadedSlots?: Array<{ row: number; column: number }>;
}

const BayLayout: React.FC<BayLayoutProps> = ({
  bayTitle,
  highlightedSlot,
  hiddenSlots = [],
  fadedSlots = [],
}) => {
  const rows = [86, 84, 82];
  const columns = [4, 2, 0, 1, 3];
  const bottomRows = [3, 0, 1];
  const bottomColumns = [3, 0, 1];
  // Check if a slot is hidden
  const isHidden = (row: number, column: number) => {
    return hiddenSlots.some(
      (slot) => slot.row === row && slot.column === column
    );
  };
  const isFaded = (row: number, column: number) => {
    return fadedSlots.some(
      (slot) => slot.row === row && slot.column === column
    );
  };
  const getHighlightedSlot = (row: number, column: number) => {
    return highlightedSlot?.find(
      (slot) => slot.row === row && slot.column === column
    );
  };

  // Render each slot with conditional highlighting and hiding
  const renderSlot = (row: number, column: number) => {
    if (isHidden(row, column))
      return <div style={{ width: "80px", height: "40px" }} />;

    const highlight = getHighlightedSlot(row, column);

    return (
      <div
        style={{
          width: "80px",
          height: "40px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: highlight ? highlight.color : "#fff",
          border: isFaded(row, column) ? "1px solid #000" : "1.4px solid #000",
          textAlign: "center",
          fontSize: "14px",
          fontWeight: highlight ? "bold" : "normal",
        }}
      >
        {highlight ? (
          <>
            <div
              style={{
                display: "flex",
                justifyItems: "center",
                justifyContent: "space-between",
                width: "100%",
              }}
              className=""
            >
              <div className="">
                <div style={{ fontSize: "10px", textAlign: "left" }}>
                  {highlight.content.top}
                </div>
                <div style={{ fontSize: "10px" }}>
                  {highlight.content.bottom}
                </div>
              </div>
              <div style={{ fontSize: "16px", fontWeight: "bold" }}>
                {highlight.content.number}
              </div>
            </div>
          </>
        ) : (
          ""
        )}
      </div>
    );
  };

  return (
    <Card
      style={{
        padding: 0,
        borderColor: "#000",
        overflow: "hidden",
        width: "700px",
        height: "420px",
      }}
    >
      <Text
        strong
        style={{
          display: "block",
          textAlign: "center",
          fontSize: "18px",
          marginBottom: "8px",
        }}
      >
        {bayTitle}
      </Text>
      {/* Column Header */}
      <Row
        justify="center"
        gutter={[0, 8]}
        style={{
          display: "flex",
          width: "95%",
          justifyContent: "center",
          textAlign: "center",
          fontWeight: "700",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "64%",
            marginBottom: "12px",
            justifyContent: "space-between",
            textAlign: "center",
            fontWeight: "700",
          }}
          className=""
        >
          {columns.map((col) => (
            <Row key={""} justify="center" gutter={[8, 12]}>
              <Col key={col} style={{ textAlign: "center", width: "80px" }}>
                <Text>{col.toString().padStart(2, "0")}</Text>
              </Col>
            </Row>
          ))}
        </div>
      </Row>

      {/* Column Row */}
      {rows.map((row) => (
        <Row key={row} justify="center" gutter={[8, 8]}>
          {columns.map((col) => (
            <Col
              key={col}
              style={{ textAlign: "center", marginBottom: "12px" }}
            >
              {renderSlot(row, col)}
            </Col>
          ))}
          <Col
            style={{
              marginLeft: "8px",
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              fontWeight: "700",
            }}
          >
            <Text>{row}</Text>
          </Col>
        </Row>
      ))}

      {/* Additional 3x3 Grid at the Bottom */}
      <Row
        justify="center"
        gutter={[0, 8]}
        style={{
          marginTop: "12px",
          display: "flex",
          width: "92%",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <div className="">
          {bottomRows.map((row) => (
            <Row key={row} justify="center" gutter={[8, 12]}>
              {bottomColumns.map((col) => (
                <Col
                  style={{ textAlign: "center", marginBottom: "12px" }}
                  key={col}
                >
                  {renderSlot(row, col)}
                </Col>
              ))}
            </Row>
          ))}
        </div>
      </Row>
      {/* Bottom Row for Column Header */}
      <Row
        justify="center"
        gutter={[8, 8]}
        style={{
          display: "flex",
          width: "92%",
          justifyContent: "center",
          textAlign: "center",
          fontWeight: "700",
        }}
      >
        {bottomRows.map((col) => (
          <Col key={col} style={{ width: "88px", textAlign: "center" }}>
            <Text>{col.toString().padStart(2, "0")}</Text>
          </Col>
        ))}
      </Row>
    </Card>
  );
};

const BayContainer: React.FC = () => {
  return (
    <Row
      gutter={[16, 16]}
      style={{
        padding: "12px",
        overflow: "auto",
        borderRadius: "8px",
      }}
    >
      <Col span={9.5}>
        <BayLayout bayTitle="BAY 01" hiddenSlots={[{ row: 84, column: 0 }]} />
      </Col>

      <Col span={9.5}>
        <BayLayout
          bayTitle="BAY 05"
          highlightedSlot={[
            {
              row: 82,
              column: 3,
              content: { top: "FX", bottom: "HK-HKG", number: "1" },
              color: "#FF8000",
            },
          ]}
        />
      </Col>
      <Col span={1}>
        <BayLayout
          bayTitle="BAY 09"
          highlightedSlot={[
            {
              row: 86,
              column: 4,
              content: { top: "FX", bottom: "HK-HKG", number: "1" },
              color: "#FF8000",
            },
            {
              row: 84,
              column: 4,
              content: { top: "FX", bottom: "HK-HKG", number: "2" },
              color: "#FF8000",
            },
            {
              row: 82,
              column: 4,
              content: { top: "FX", bottom: "HK-HKG", number: "3" },
              color: "#FF8000",
            },
            {
              row: 82,
              column: 2,
              content: { top: "FX", bottom: "HK-HKG", number: "" },
              color: "#FF8000",
            },
            {
              row: 86,
              column: 2,
              content: { top: "FX", bottom: "HK-HKG", number: "" },
              color: "#FF8000",
            },
            {
              row: 84,
              column: 2,
              content: { top: "FX", bottom: "HK-HKG", number: "" },
              color: "#FF8000",
            },
            {
              row: 1,
              column: 3,
              content: { top: "", bottom: "", number: "" },
              color: "#FF80FF",
            },
            {
              row: 3,
              column: 3,
              content: { top: "FX", bottom: "", number: "" },
              color: "#FF80FF",
            },
            {
              row: 0,
              column: 3,
              content: { top: "", bottom: "", number: "" },
              color: "#FF80FF",
            },
          ]}
        />
      </Col>

      <Col span={9.5}>
        <BayLayout
          bayTitle="BAY 03 (O2)"
          highlightedSlot={[
            {
              row: 86,
              column: 1,
              content: { top: "FX", bottom: "HK-HKG", number: "1" },
              color: "#FF8000",
            },
          ]}
          fadedSlots={[
            { row: 86, column: 3 },
            { row: 86, column: 0 },
          ]}
        />
      </Col>

      <Col span={9.5}>
        <BayLayout
          bayTitle="BAY 07 (O6)"
          hiddenSlots={[
            { row: 86, column: 1 },
            { row: 86, column: 0 },
            { row: 86, column: 3 },
          ]}
        />
      </Col>

      <Col span={1}>
        <BayLayout bayTitle="BAY 11 (10)" />
      </Col>
    </Row>
  );
};

export default BayContainer;
