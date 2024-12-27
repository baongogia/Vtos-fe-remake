"use client";
import LayoutContent from "@/components/layoutContent";
import React, { useEffect, useState } from "react";
import { Button, Col, Row } from "antd";
import "./vessel.scss";
import { GrNext } from "react-icons/gr";
import AgGridComponent from "@/components/basicUI/cTableAG";
import ActionButtons from "@/components/action-button";
import InputSearch from "@/components/basicUI/InputSearch";
import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
import Cselect from "@/components/basicUI/Cselect";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { IoMdSave } from "react-icons/io";
import { BiTrash } from "react-icons/bi";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { getLane, getOpr } from "@/services/berth/api";
interface Lane {
  laneCD: string;
  laneName: string;
}
// http://localhost:3000/berth/dinh_nghia/lich_trinh_tau
function TrainSchedule() {
  // Block
  const VesselBlock = ({
    name = "",
    title = "",
    background = "",
    isLongBorder = false,
    style = "",
  }) => (
    <div style={{ marginTop: style }} className="vessel_block">
      <div
        style={{ backgroundColor: background }}
        className="vessel_block-name flex-center"
      >
        {name}
      </div>
      <div className="flex-center">
        <div className={`vessel_block-border`}></div>
      </div>
      <div className="vessel_block-title flex-center">{title}</div>
      <div className="flex-center">
        <div
          className={`vessel_block-border${isLongBorder ? "" : "-back"}`}
        ></div>
      </div>
    </div>
  );

  const LeftBlock = ({ isLeftBorder = false }) => (
    <div style={{ marginTop: 19 }} className="vessel_block">
      <div className="vessel_block-name"></div>
      <div className="flex-center">
        <div className="vessel_block-border"></div>
      </div>
      <div className="vessel_block-title"></div>
      <div className="flex-center">
        <div
          className={`vessel_block-border${isLeftBorder ? "-left" : "-back"}`}
        ></div>
        <div
          className={`vessel_block-border${isLeftBorder ? "-back" : "-bottom"}`}
        ></div>
      </div>
    </div>
  );
  // Data
  const [oprData, setOprData] = useState([]);
  console.log("oprData", oprData);
  const [laneData, setLaneData] = useState<Lane[]>([]);
  const [selectedLaneName, setSelectedLaneName] = useState("");

  const fetchData = async (serviceCD?: string) => {
    try {
      const res = await getOpr(serviceCD);
      const lane = await getLane();
      setOprData(res?.data.data);
      setLaneData(lane?.data.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Dữ liệu cho các VesselBlock
  const vesselData = [
    { name: "DAWD", title: "T", background: "#8080FF" },
    { name: "MYPKG", title: "P", background: "#80FFFF" },
    { name: "VNCLN", title: "C", background: "#FFFF00" },
    { name: "VNHPH", title: "H", background: "#00FF40" },
    { name: "LUMUT", title: "L", background: "" },
  ];
  // Table data
  const columnDefs = [
    {
      headerName: "Chọn",
      field: "select",
      sortable: true,
      filter: true,
    },
    {
      headerName: "Code",
      field: "code",
      sortable: true,
      filter: true,
    },
    {
      headerName: "Name",
      field: "name",
      sortable: true,
      filter: true,
    },
  ];

  const rowData = [
    { select: false, code: "YML", name: "YANGMING LINES" },
    { select: false, code: "MEL", name: "MEL" },
    { select: false, code: "HAP", name: "HARDSEA AGENCIES PTE LTD" },
    { select: false, code: "128AEL", name: "AEL FOR 128" },
    { select: false, code: "128ESL", name: "ESL FOR 128" },
    { select: false, code: "128GMD", name: "GMD FOR TC128" },
    { select: false, code: "128HAL", name: "HAL FOR 128" },
    { select: false, code: "128YCL", name: "YCL FOR 128" },
    { select: false, code: "128NYK", name: "NYK FOR 128" },
    { select: false, code: "128OOCL", name: "OOCL FOR 128" },
  ];
  // Ports
  const ports = [
    "BH : MAN : MANAMA",
    "BH : SIT : SITRAN",
    "BJ : COO : COTONOW",
    "BM : BDA : HAMILTON.BEF",
    "BN : LUM : LUMUT",
    "DN : MUA : MUARA, BRUNEY",
    "BN : SER : SERIA",
    "BN : TSA : TANJONG",
    "BR : BLM : BELEM",
    "BR : BRA : PANARAGUA",
    "BR : FOR : FORTALEZA",
    "BR : GBD : GUAIBA ISLAND",
    "BR : IBB : IMBITUBA...",
  ];

  return (
    <>
      <div
        style={{
          width: "100%",
          height: 60,
          backgroundColor: "white",
          borderRadius: 12,
          marginBottom: 12,
          border: "1px solid #ccc",
          padding: 12,
          display: "flex",
          alignItems: "center",
        }}
        className=""
      >
        <Row
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
          }}
          gutter={12}
        >
          <Col span={6}>
            <Cselect
              style={{ width: "100%", height: 36 }}
              label="Service Code"
              options={laneData.map((lane) => ({
                value: lane.laneCD,
                label: lane.laneCD,
              }))}
              onChange={(value) => {
                const selectedLane = laneData.find(
                  (lane) => lane.laneCD === value
                );
                setSelectedLaneName(selectedLane?.laneName || "");
              }}
            />
          </Col>
          <Col span={15}>
            <CInputLabel
              style={{ width: "37%", height: 36 }}
              label="Service Name"
              value={selectedLaneName}
            />
          </Col>
          <Col
            style={{ display: "flex", gap: 12, transform: "translateX(30px)" }}
            span={3}
          >
            <Button
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: 16,
                height: 36,
                color: "white",
                backgroundColor: "#5DC9EF",
              }}
            >
              <IoMdSave size={20} />
              Lưu
            </Button>
            <Button
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: 16,
                height: 36,
                color: "white",
                backgroundColor: "#D83232",
              }}
            >
              <BiTrash size={20} />
              CLear
            </Button>
          </Col>
        </Row>
      </div>

      <LayoutContent
        layoutType={2}
        content1={
          <>
            {/* Vessel schedule */}
            <div style={{ height: 395, position: "relative" }}>
              <Row>
                {vesselData.map((vessel, index) => (
                  <VesselBlock isLongBorder={true} key={index} {...vessel} />
                ))}
                <div className="vessel_block">
                  <div className="vessel_block-name"></div>
                  <div className="flex-center">
                    <div className="vessel_block-border"></div>
                  </div>
                  <div className="vessel_block-title"></div>
                  <div className="flex-center">
                    <div
                      style={{ marginLeft: 12 }}
                      className="vessel_block-border-bottom"
                    ></div>
                  </div>
                </div>
              </Row>

              <Col
                style={{
                  float: "right",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                {Array(5)
                  .fill(0)
                  .map((_, index) => (
                    <LeftBlock key={index} />
                  ))}
                <LeftBlock isLeftBorder={true} />
              </Col>

              <Row className="row-end">
                {Array(3)
                  .fill(0)
                  .map((_, index) => (
                    <VesselBlock key={index} isLongBorder={true} />
                  ))}
                <div className="vessel_block">
                  <div className="vessel_block-name"></div>
                  <div className="flex-center">
                    <div className="vessel_block-border"></div>
                  </div>
                  <div className="vessel_block-title"></div>
                  <div className="flex-center">
                    <div className="vessel_block-border-back"></div>
                  </div>
                </div>
              </Row>

              <Col
                style={{
                  float: "left",
                  display: "flex",
                  justifyContent: "flex-end",
                  flexDirection: "column",
                  height: "90%",
                }}
              >
                {Array(3)
                  .fill(0)
                  .map((_, index) => (
                    <LeftBlock key={index} />
                  ))}
                <div style={{ marginTop: 19 }} className="vessel_block">
                  <div className="vessel_block-name flex-center"></div>
                  <div className="flex-center">
                    <div className={`vessel_block-border`}></div>
                  </div>
                  <div className="vessel_block-title flex-center"></div>
                  <div className="flex-center">
                    <div className={`vessel_block-border-long`}></div>
                  </div>
                </div>
              </Col>

              {/* VESSEL */}
              <div
                style={{
                  width: "55%",
                  height: 210,
                  position: "absolute",
                  top: "25%",
                  left: "22.5%",
                  border: "1px dashed black",
                }}
                className=""
              >
                <div className="container">
                  <div className="ship">
                    <svg
                      width="145"
                      height="47"
                      viewBox="0 0 145 47"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      xmlnsXlink="http://www.w3.org/1999/xlink"
                    >
                      <rect
                        x="0.046875"
                        width="144.254"
                        height="47"
                        fill="url(#pattern0_1465_59929)"
                      />
                      <defs>
                        <pattern
                          id="pattern0_1465_59929"
                          patternContentUnits="objectBoundingBox"
                          width="1"
                          height="1"
                        >
                          <use
                            xlinkHref="#image0_1465_59929"
                            transform="matrix(0.012987 0 0 0.0398602 0 -0.0381123)"
                          />
                        </pattern>
                        <image
                          id="image0_1465_59929"
                          width="77"
                          height="27"
                          xlinkHref="data:image/png;base64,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"
                        />
                      </defs>
                    </svg>
                  </div>
                  {/* Border */}
                  <div className="hide-border"></div>
                  <div className="arrow-top">
                    <GrNext />
                    <GrNext />
                  </div>
                  <div className="arrow-top-2">
                    <GrNext />
                    <GrNext />
                  </div>
                  <div className="arrow-bottom">
                    <GrNext />
                    <GrNext />
                  </div>
                </div>
              </div>
            </div>
            {/* Table */}
            <div style={{ marginTop: 20 }} className="">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <InputSearch placeholder={"Tìm kiếm..."} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "12px",
                  }}
                  className=""
                >
                  <ActionButtons
                    onAdd={() => console.log("Add")}
                    onDelete={() => console.log("Delete")}
                    onSave={() => console.log("Save")}
                    rowSelected={0}
                  />
                </div>
              </div>
              <AgGridComponent
                rowData={rowData}
                columnDefs={columnDefs}
                maxRowsVisible={9}
                columnFlex={1}
                gridRef={React.createRef()}
              />
            </div>
          </>
        }
        content2={
          <div
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
            className=""
          >
            <CportFpodSelect
              style={{ width: "100%", height: 36 }}
              label="Cảng đích"
            />
            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "10px",
                height: 400,
                overflowY: "scroll",
                fontFamily: "Arial, sans-serif",
                lineHeight: "1.8",
              }}
            >
              {ports.map((port, index) => (
                <div key={index} style={{ whiteSpace: "nowrap" }}>
                  {port}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "center",
              }}
            >
              <Button
                type="primary"
                icon={<FaChevronDown size={20} />}
                style={{
                  width: "60px",
                  height: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
              <Button
                type="primary"
                icon={<FaChevronUp size={20} />}
                style={{
                  width: "60px",
                  height: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
            </div>

            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "10px",
                height: 500,
                overflowY: "scroll",
                fontFamily: "Arial, sans-serif",
                lineHeight: "1.8",
              }}
            >
              VNHAP
            </div>
          </div>
        }
      />
    </>
  );
}

export default TrainSchedule;
