import React from "react";
import "./index.scss";
import { AiOutlineSend } from "react-icons/ai";

interface ShipBlockProps {
  name: string;
  vessel: string;
  code: string;
  time: string;
  side: string;
  size: { width: number; height: number };
  position: { left: number; top: number };
  rotate?: boolean;
  altColor?: boolean;
  reloading?: boolean;
  onVesselClick?: (e: React.MouseEvent) => void;
  onCodeClick?: (e: React.MouseEvent) => void;
}

const ShipBlock: React.FC<ShipBlockProps> = ({
  name,
  vessel,
  code,
  time,
  side,
  size,
  position,
  rotate,
  altColor,
  reloading,
  onVesselClick,
  onCodeClick,
}) => {
  return (
    <div
      className={`ship-block ${side.toLowerCase()} ${altColor ? "alt" : ""} ${
        reloading ? "reloading" : ""
      }`}
      style={{
        width: size.width,
        height: size.height,
        left: position.left,
        top: position.top,
        transform: rotate ? "rotate(180deg)" : "none",
      }}
    >
      {/* Drag handles - chỉ ở vùng cạnh */}
      <div className="ship-drag-handle ship-drag-handle-top" />
      <div className="ship-drag-handle ship-drag-handle-bottom" />
      <div className="ship-drag-handle ship-drag-handle-left" />
      <div className="ship-drag-handle ship-drag-handle-right" />
      <div
        style={
          {
            "--block-width": `${size.width}px`,
            "--block-height": `${size.height}px`,
            "--triangle-height": `${size.height / 3}px`,
          } as React.CSSProperties
        }
        className="block-full"
      >
        <div
          style={{
            transform: rotate ? "rotate(180deg) " : "none",
          }}
          className="ship-name"
        >
          {name}
        </div>
        <div
          style={{
            transform: rotate ? "rotate(180deg) " : "none",
            cursor: onVesselClick ? "pointer" : "default",
          }}
          className="ship-vessel"
          onClick={onVesselClick}
        >
          {vessel}
        </div>
        <div
          style={{
            transform: rotate ? "rotate(180deg) " : "none",
            cursor: onCodeClick ? "pointer" : "default",
          }}
          className="ship-code"
          onClick={onCodeClick}
        >
          {code}
        </div>
        <div
          style={{
            transform: rotate ? "rotate(180deg) " : "none",
          }}
          className="ship-time"
        >
          {time}
        </div>
        <div
          style={{
            transform: rotate
              ? "rotate(180deg) translate(8px, -2px)"
              : "translate(-8px, 2px)",
          }}
          className="ship-side"
        >
          <div>{side} SIDE</div>
          <AiOutlineSend size={14} />
        </div>
      </div>
    </div>
  );
};

export default ShipBlock;
