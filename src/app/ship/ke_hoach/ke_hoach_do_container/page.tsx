/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Cselect from "@/components/basicUI/Cselect";
import { useState, useEffect, useCallback } from "react";
import "./index.scss"
import Image from "next/image";
import { Modal } from "antd";
// import { useTranslations } from "next-intl";
// Define types for inbounds and bays
interface Inbound {
  name: string;
  color: string;
}

interface BayCell {
  id: number;
  inbound?: Inbound;
}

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

const bayGrid = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: 4 }, (_, col) => ({
    id: row * 4 + col,
  }))
);

function ContainerDischargePlan() {
  // const t = useTranslations("ContainerDischargePlan");
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [selectedInbound, setSelectedInbound] = useState<Inbound | null>(null);
  const [gridData, setGridData] = useState<BayCell[][]>(bayGrid);
  const [tooltip, setTooltip] = useState<{ id: number; show: boolean } | null>(
    null
  );
  const [isModalVisible, setIsModalVisible] = useState(false); // Hiển thị Modal


  // Add keyboard event listeners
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
        // Add more key bindings here as needed
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  // Handle selecting an inbound option
  const handleInboundSelect = (inbound: Inbound) => {
    setSelectedInbound(inbound);
  };

  // Handle cell click to add or remove inbound data
  const handleCellClick = (cellId: number) => {
    if (!selectedInbound || selectedAction !== "Add") return;

    setGridData((prevGrid) =>
      prevGrid.map((row) =>
        row.map((cell) =>
          cell.id === cellId
            ? { ...cell, inbound: selectedInbound }
            : cell
        )
      )
    );
  };

  // Handle showing tooltip on right-click
  const handleRightClick = (
    event: React.MouseEvent,
    cellId: number,
    inbound?: Inbound
  ) => {
    event.preventDefault();
    setTooltip({ id: cellId, show: !!inbound });
  };

  // Xử lý khi nhấn Cancel trên Modal
  const handleModalCancel = useCallback(() => {
    setIsModalVisible(false); // Đóng modal
  }, []);



  return (
    <div>
      <Modal
        title="Add Rows"
        visible={isModalVisible}
        onCancel={handleModalCancel}
      >
        <label htmlFor="newRowsCount"></label>
        
      </Modal>
      <div className="captionBar">
        <div>
          <Cselect placeholder="Cảng dỡ" />
        </div>
        <div style={{display: "flex"}}>
          {/* Action Indicator */}
          <div>
            <h3>Current Action: {selectedAction || "None"}</h3>
          </div>

          <Image
            src="/assets/image/ReadOutlined.png"
            width={34}
            height={34}
            alt="Key Document"
          />
        </div>
      </div>


      <h2>Container Discharge Plan</h2>

      

      {/* Inbound Selection */}
      <div>
        <h3>Select Inbound</h3>
        {inbounds.map((inbound) => (
          <button
            key={inbound.name}
            style={{ backgroundColor: inbound.color }}
            onClick={() => handleInboundSelect(inbound)}
          >
            {inbound.name}
          </button>
        ))}
      </div>

      {/* Bay Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", marginTop: "20px" }}>
        {gridData.flat().map((cell) => (
          <div
            key={cell.id}
            style={{
              width: "50px",
              height: "50px",
              backgroundColor: cell.inbound ? cell.inbound.color : "lightgray",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              position: "relative",
            }}
            onClick={() => handleCellClick(cell.id)}
            onContextMenu={(event) => handleRightClick(event, cell.id, cell.inbound)}
          >
            {cell.inbound ? cell.inbound.name : ""}
            {tooltip && tooltip.id === cell.id && tooltip.show && (
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  backgroundColor: "white",
                  padding: "5px",
                  border: "1px solid black",
                }}
              >
                <p>{cell.inbound?.name}</p>
                <p>Color: {cell.inbound?.color}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ContainerDischargePlan;
