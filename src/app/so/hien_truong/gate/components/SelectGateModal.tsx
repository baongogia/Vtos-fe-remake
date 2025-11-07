/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { Modal } from "antd";
import { useTranslations } from "next-intl";

type Props = {
  gateList: string[];
  onSelectGate: (gate: string) => void;
};

const SelectGateModal: React.FC<Props> = ({ gateList, onSelectGate }) => {
  const t = useTranslations("Gate");
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="select-gate-button"
        style={{
          fontWeight: 600,
          fontSize: "0.9rem",
          color: "#fff",
          background: "linear-gradient(135deg, #e74c3c, #c0392b)",
          marginRight: 12,
          letterSpacing: 0.5,
          padding: "0 16px 0 12px",
          opacity: 0.95,
          userSelect: "none",
          display: "flex",
          alignItems: "center",
          height: 32,
          position: "relative",
          borderTopLeftRadius: 8,
          borderBottomLeftRadius: 8,
          clipPath:
            "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)",
          zIndex: 3,
          boxShadow: "0 2px 8px rgba(231, 76, 60, 0.25)",
          cursor: "pointer",
        }}
        onClick={() => setOpen(true)}
      >
        {t("selectGate")}
      </div>
      <Modal
        title={
          <div
            style={{
              textAlign: "center",
              fontSize: "1.5rem",
              fontWeight: "bold",
              color: "#015c92",
              padding: "16px 0",
              borderBottom: "2px solid #e8f4fd",
              background: "linear-gradient(135deg, #f8fbff, #e3f2fd)",
              borderRadius: "8px 8px 0 0",
            }}
          >
            {t("selectGate")}
          </div>
        }
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={900}
        style={{ top: 20 }}
        bodyStyle={{ padding: "24px", background: "#fafbfc" }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #e3f2fd, #f8fbff)",
            borderRadius: "8px",
            padding: "20px",
            marginBottom: "20px",
            border: "1px solid #e8f4fd",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "16px",
              paddingBottom: "12px",
              borderBottom: "2px solid #015c92",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                // background: "linear-gradient(135deg, #015c92, #00c4ff)",
                background: "#015c92",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: "16px",
                color: "white",
                fontSize: "16px",
                fontWeight: "bold",
              }}
            >
              IN
            </div>
            <h3
              style={{
                margin: 0,
                color: "#015c92",
                fontSize: "1.4rem",
                fontWeight: "bold",
              }}
            >
              Cổng Nhập (Gate IN)
            </h3>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
              justifyContent: "center",
            }}
          >
            {gateList
              .filter((g) => g.includes("IN"))
              .map((gate) => (
                <div
                  key={gate}
                  className="gate-item gate-item-in"
                  style={{
                    // background: "linear-gradient(135deg, #015c92, #00c4ff)",
                    background: "#015c92",
                    color: "#fff",
                    padding: "16px 20px",
                    borderRadius: "8px",
                    fontWeight: "600",
                    fontSize: "1rem",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.2)",
                    transition: "all 0.3s ease",
                    textAlign: "center",
                    border: "2px solid transparent",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onClick={() => {
                    onSelectGate(gate);
                    setOpen(false);
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      // background: "linear-gradient(90deg, #fff, #e3f2fd)",
                    }}
                  />
                  {gate}
                </div>
              ))}
          </div>
        </div>
        <div
          style={{
            background: "linear-gradient(135deg, #fff3e0, #fff8e1)",
            borderRadius: "8px",
            padding: "20px",
            border: "1px solid #ffe0b2",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "16px",
              paddingBottom: "12px",
              borderBottom: "2px solid #ff9800",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                //background: "linear-gradient(135deg, #ff9800, #ffb74d)",
                background: "#ff9800",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: "16px",
                color: "white",
                fontSize: "16px",
                fontWeight: "bold",
              }}
            >
              OUT
            </div>
            <h3
              style={{
                margin: 0,
                color: "#ff9800",
                fontSize: "1.4rem",
                fontWeight: "bold",
              }}
            >
              Cổng Xuất (Gate OUT)
            </h3>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
              justifyContent: "center",
            }}
          >
            {gateList
              .filter((g) => g.includes("OUT"))
              .map((gate) => (
                <div
                  key={gate}
                  className="gate-item gate-item-out"
                  style={{
                    background: "linear-gradient(135deg, #ff9800, #ffb74d)",
                    color: "#fff",
                    padding: "16px 20px",
                    borderRadius: "8px",
                    fontWeight: "600",
                    fontSize: "1rem",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(255, 152, 0, 0.2)",
                    transition: "all 0.3s ease",
                    textAlign: "center",
                    border: "2px solid transparent",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onClick={() => {
                    onSelectGate(gate);
                    setOpen(false);
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      // background: "linear-gradient(90deg, #fff, #fff3e0)",
                    }}
                  />
                  {gate}
                </div>
              ))}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default SelectGateModal;
