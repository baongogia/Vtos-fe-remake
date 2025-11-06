"use client";
import React, { useState } from "react";
import { Radio, Button, DatePicker, Row, Col } from "antd";
import {
  ReloadOutlined,
  EyeOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import "./index.scss";
import { Content } from "antd/es/layout/layout";
import ShipBlock from "./ship";

const BerthingHeader = () => {
  const [status, setStatus] = useState("all");
  const [timeView, setTimeView] = useState("week");
  // Date
  const weekData = [
    { day: "Monday", date: "03-03-2025" },
    { day: "Tuesday", date: "04-03-2025" },
    { day: "Wednesday", date: "05-03-2025" },
    { day: "Thursday", date: "06-03-2025" },
    { day: "Friday", date: "07-03-2025" },
    { day: "Saturday", date: "08-03-2025" },
    { day: "Sunday", date: "09-03-2025" },
  ];
  // Grid
  const timeSlots = Array.from({ length: 60 }, (_, i) => i + 10 * 23);
  const rows = timeSlots.length;
  // Dot
  const timeGroups = [
    { label: "B01", dots: 20 },
    { label: "B02", dots: 20 },
    { label: "B03", dots: 18 },
  ];
  // Ship data
  const ships = [
    {
      name: "YML-FP2",
      vessel: "YM TRANQUILITY",
      code: "015E",
      time: "ICDs COT 10:30 Mar 04",
      side: "STARBOARD",
      size: { width: 280, height: 90 },
      position: { left: 300, top: 80 },
      rotate: true,
    },
    {
      name: "ONE-MS2",
      vessel: "ONE FRUITION",
      code: "007E",
      time: "ICDs COT 23:59 Mar 03",
      side: "PORT",
      size: { width: 340, height: 90 },
      position: { left: 500, top: 300 },
    },
    {
      name: "ZIM-ZSL",
      vessel: "ZIM HONG KONG",
      code: "30E",
      time: "ICDs COT 12:00 Mar 07",
      side: "STARBOARD",
      size: { width: 430, height: 90 },
      rotate: true,
      position: { left: 800, top: 150 },
    },
  ];

  return (
    <>
      {/* Header */}
      <div className="berthing-header">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div
              style={{ borderBottom: "1.2px solid black" }}
              className="header-left"
            >
              <CalendarOutlined className="icon" />
              <div className="week-picker">
                <DatePicker
                  picker="week"
                  style={{
                    borderRadius: 0,
                    outline: "none",
                    width: 200,
                  }}
                  suffixIcon={null}
                  className="week-picker-input"
                />
              </div>
            </div>
            <span className="filter-label">Status:</span>
            <Radio.Group
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <Radio value="all">All</Radio>
              <Radio value="planning">Planning</Radio>
              <Radio value="berthing">Berthing</Radio>
              <Radio value="departed">Departed</Radio>
            </Radio.Group>
          </div>

          <div className="header-filters">
            <span className="filter-label">Time:</span>
            <Radio.Group
              value={timeView}
              onChange={(e) => setTimeView(e.target.value)}
            >
              <Radio value="day">Day</Radio>
              <Radio value="week">Week</Radio>
              <Radio value="month">Month</Radio>
              <Radio value="quarter">Quarter</Radio>
            </Radio.Group>
          </div>
        </div>

        <div className="header-actions">
          <Button icon={<EyeOutlined />} className="action-btn">
            Show Vessel Operator Color
          </Button>
          <Button icon={<EyeOutlined />} className="action-btn">
            Show Quay Bridge
          </Button>
          <Button icon={<ReloadOutlined />} className="action-btn">
            Reload
          </Button>
        </div>
      </div>
      {/* Title */}
      <div className="berthing-title">
        <div className="berthing-title_title">BERTHING SCHEDULE IN WEEK 10</div>
      </div>
      {/* Schedule */}
      <Content className="berthing-content">
        <Row gutter={12} className="week-row">
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              flex: "0 0 7%",
              borderRight: "1px solid #d9d9d9",
              width: 8,
            }}
          >
            <div style={{ fontWeight: 700 }} className="day-name">
              WEEK
            </div>
            <div className="day-date">10 of 2025</div>
          </div>
          {weekData.map((day, index) => (
            <Col key={index} className="day-column">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  justifyContent: "center",
                }}
              >
                <div className="day-name">{day.day}</div>
                <div className="day-date">{day.date}</div>
              </div>
              <div className="hour-grid">
                {[...Array(12)].map((_, i) => (
                  <span key={i} className="hour">
                    {i * 2}
                  </span>
                ))}
              </div>
            </Col>
          ))}
        </Row>
      </Content>
      {/* Grid */}
      <Content className="berthing-grid">
        <Row className="grid-container">
          <Col span={2} className="time-column">
            <div style={{ flexDirection: "column" }} className="">
              {timeGroups.map((group, index) => (
                <div key={index} className="time-group">
                  <div>
                    {Array.from({ length: group.dots }).map((_, i) => (
                      <div key={i} className="dot"></div>
                    ))}
                  </div>
                  <div className="time-text">
                    {group.label.split("").map((char, index) => (
                      <span key={index}>{char}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {/* Number */}
            <div style={{ flexDirection: "column" }} className="">
              {timeSlots.map((time, index) => (
                <div key={index} className="time-slot">
                  <div className="dot"></div>
                  <div style={{ fontSize: 10 }} className="time-text">
                    {time}
                  </div>
                </div>
              ))}
            </div>
          </Col>
          {/* Grid */}
          <Col span={22} flex="auto" className="grid">
            {Array.from({ length: rows * 1000 }).map((_, index) => (
              <div key={index} className="grid-cell" />
            ))}
          </Col>
        </Row>
        {/* Ship */}
        {ships.map((ship, index) => (
          <ShipBlock
            key={index}
            name={ship.name}
            vessel={ship.vessel}
            code={ship.code}
            time={ship.time}
            side={ship.side}
            size={ship.size}
            rotate={ship.rotate}
            position={ship.position}
          />
        ))}
      </Content>
    </>
  );
};

export default BerthingHeader;
