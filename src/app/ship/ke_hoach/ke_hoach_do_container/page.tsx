"use client";
import CInputLabel from "@/components/basicUI/CInputLabel";
import { Col, Modal, Row } from "antd";
import { PiBookOpenTextLight } from "react-icons/pi";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import Cbutton from "@/components/basicUI/Cbutton";
import { CiMenuKebab } from "react-icons/ci";
// import VesselModal from "./VesselModal";

interface Inbound {
  name: string;
  color: string;
}

interface BaySlotProps {
  id: string | number;
  color?: string;
  content?: {
    top?: string;
    bottom?: string;
    number?: string;
  };
  isHidden?: boolean;
  inbound?: Inbound;
}

// const { Text } = Typography;

const BaySlot: React.FC<BaySlotProps> = ({ color = "#fff", content }) => (
  <div
    style={{
      width: "80px",
      height: "40px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: color,
      border: "1.4px solid #000",
      textAlign: "center",
      fontSize: "14px",
      fontWeight: content ? "bold" : "normal",
    }}
  >
    {content ? (
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
        <div>
          <div style={{ fontSize: "10px", textAlign: "left" }}>{content.top}</div>
          <div style={{ fontSize: "10px" }}>{content.bottom}</div>
        </div>
        <div style={{ fontSize: "16px", fontWeight: "bold" }}>{content.number}</div>
      </div>
    ) : null}
  </div>
);

export default function ContainerDischargePlan() {
  const t = useTranslations("ContainerLoadingPlan");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [selectedInbound, setSelectedInbound] = useState<Inbound | null>(null);

  const inbounds: Inbound[] = [
    { name: "VNDAD", color: "#FF80FF" },
    { name: "VNHAP", color: "#00FF00" },
    { name: "VNSGN", color: "#FF8080" },
    { name: "VNVUT", color: "#FFFF00" },
    { name: "VNCMY", color: "#7EFDFF" },
    { name: "INKAT", color: "#00FF80" },
    { name: "MYPKL", color: "#8080FF" },
    { name: "KRINC", color: "#408080" },
    { name: "HKHKG", color: "#FF8000" },
  ];

  const bays = 7;
  const rows = 7;
  const columns = 7;

  // Define hidden cells for each bay
  interface HiddenCellsByBay {
    [bayIndex: number]: {
      [rowIndex: number]: number[];
    };
  }

  const hiddenCellsByBay: HiddenCellsByBay = {
    0: { 4: [0, 1, 5, 6], 5: [0, 1, 5, 6], 6: [0, 1, 5, 6] },
    1: { 4: [2, 3], 5: [0, 1, 4], 6: [1, 2, 3] },
    2: { 0: [1], 1: [0, 2], 2: [], 3: [1, 2] }, // Example layout for Bay 3
    // Add other bays and their layouts as needed
  };

  const [gridData, setGridData] = useState<BaySlotProps[][][]>(() =>
    Array.from({ length: bays }, (_, bayIndex) =>
      Array.from({ length: rows }, (_, rowIndex) =>
        Array.from({ length: columns }, (_, colIndex) => ({
          id: `${bayIndex}-${rowIndex}-${colIndex}`,
          color: "#fff",
          content: undefined,
          inbound: undefined,
          isHidden: hiddenCellsByBay[bayIndex]?.[rowIndex]?.includes(colIndex) || false,
        }))
      )
    )
  );

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      switch (event.key.toUpperCase()) {
        case "A":
          setSelectedAction((prev) => (prev === "Add" ? null : "Add"));
          break;
        case "S":
          setSelectedAction((prev) => (prev === "Select" ? null : "Select"));
          break;
        case "F":
          setSelectedAction((prev) => (prev === "Finish" ? null : "Finish"));
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  const handleInboundSelect = (inbound: Inbound) => {
    setSelectedInbound(inbound);
  };

  const handleCellClick = (bayIndex: number, rowIndex: number, colIndex: number) => {
    if (!selectedInbound || selectedAction !== "Add") return;

    updateGridData(bayIndex, rowIndex, colIndex, {
      color: selectedInbound.color,
      content: {
        top: "",
        bottom: "",
        number: selectedInbound.name,
      },
    });
  };

  const updateGridData = (
    bay: number,
    row: number,
    col: number,
    data: Partial<BaySlotProps>
  ) => {
    setGridData((prev) =>
      prev.map((bayData, bayIndex) =>
        bayIndex === bay
          ? bayData.map((rowData, rowIndex) =>
              rowData.map((slot, colIndex) =>
                rowIndex === row && colIndex === col ? { ...slot, ...data } : slot
              )
            )
          : bayData
      )
    );
  };

  const bayTitles = ["BAY 01", "BAY 02", "BAY 03", "BAY 04", "BAY 05", "BAY 06", "BAY 07"];

  return (
    <>
      <Row style={{ backgroundColor: "white", padding: "12px", borderRadius: "8px", border: "1px solid #BBBBBB" }} gutter={12}>
        <Col span={9}>
          <div style={{ width: "50%", display: "flex", alignItems: "center" }}>
            <CiMenuKebab size={30} />
            <CInputLabel label={t("weight")} />
          </div>
        </Col>
        <Col span={9} style={{ fontSize: "20px" }}>
          <p>HKHKG: 33/34 | VNDAD: 21/0</p>
        </Col>
        <Col>
          <h3>Current Action: {selectedAction || "None"}</h3>
        </Col>
        <Col span={1}>
          <PiBookOpenTextLight size={25} />
        </Col>
        <Col span={2}>
          <Cbutton onClick={() => setIsModalOpen(true)}>{t("openVesselList")}</Cbutton>
        </Col>
      </Row>

      <Row style={{ marginTop: 12 }}>
        {inbounds.map((inbound) => (
          <Col
            key={inbound.name}
            style={{ backgroundColor: inbound.color }}
            onClick={() => handleInboundSelect(inbound)}
          >
            {inbound.name}
          </Col>
        ))}
      </Row>

      <div style={{ backgroundColor: "white", overflow: "auto", borderRadius: 8, marginTop: 12 }}>
        <Row gutter={[16, 16]} style={{ padding: "12px", overflow: "auto" }}>
          {bayTitles.map((title, bayIndex) => (
            <Col key={title} span={6.5}>
              <h3>{title}</h3>
              {gridData[bayIndex]?.map((row, rowIndex) => (
                <div key={rowIndex} style={{ display: "flex" }}>
                  {row.map((slot, colIndex) => (
                    !slot.isHidden && (
                      <div key={slot.id} onClick={() => handleCellClick(bayIndex, rowIndex, colIndex)}>
                        <BaySlot {...slot} />
                      </div>
                    )
                  ))}
                </div>
              ))}
            </Col>
          ))}
        </Row>
      </div>

      <Modal
        title="Vessel List"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={800}
      >
        {/* <VesselModal /> */}
      </Modal>
    </>
  );
}
