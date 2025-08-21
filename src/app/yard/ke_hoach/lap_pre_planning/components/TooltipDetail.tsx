/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";

interface TooltipProps {
  visible: boolean;
  tooltipData: any | null;
  tooltipPosition: { x: number; y: number };
  onClick?: (e: React.MouseEvent) => void;
}

const mappingCntrClass: Record<number, string> = {
  1: "Import",
  2: "Storage",
  3: "Export",
  4: "Import Storage",
};

const TooltipDetail: React.FC<TooltipProps> = ({
  visible,
  tooltipData,
  tooltipPosition,
  onClick,
}) => {
  if (!visible || !tooltipData) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: tooltipPosition.y + 10,
        left: tooltipPosition.x + 10,
        background: "#fff",
        border: "1px solid #ccc",
        padding: "10px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
        zIndex: 1000,
        fontSize: 12,
        minWidth: 200,
      }}
      onClick={onClick}
    >
      <div>
        <strong>VESSEL CODE:</strong> {tooltipData.shipCD}
      </div>
      <div>
        <strong>OPR:</strong> {tooltipData.oprCD}
      </div>
      <div>
        <strong>BL NO:</strong> {tooltipData.blNo}
      </div>
      <div>
        <strong>TYPE:</strong> {tooltipData.tp}
      </div>
      <div>
        <strong>CARGO:</strong> {tooltipData.cargoType}
      </div>
      <div>
        <strong>CLASS:</strong>{" "}
        {mappingCntrClass[Number(tooltipData.cntrClass)] ||
          tooltipData.cntrClass}
      </div>
      <div>
        <strong>F/E:</strong> {tooltipData.fe === "F" ? "Full" : "Empty"}
      </div>
      <div>
        <strong>POD:</strong> {tooltipData.pod}
      </div>
      <div>
        <strong>FPOD:</strong> {tooltipData.fpod}
      </div>
      <div>
        <strong>WGT_GRP:</strong> {tooltipData.wgtGroup}
      </div>
      <div>
        <strong>C.COND:</strong> {tooltipData.cntrCond}
      </div>
      <div>
        <strong>LANE:</strong> {tooltipData.laneCD}
      </div>
      <div>
        <strong>SIZE:</strong> {tooltipData.sz}
      </div>
      <div style={{ display: "flex" }}>
        <strong>HC:</strong>{" "}
        <input
          type="checkbox"
          checked={tooltipData.hcCheck === "HC"}
          readOnly 
          style={{ marginLeft: "5px" }}
        />
      </div>
    </div>
  );
};

export default TooltipDetail;
