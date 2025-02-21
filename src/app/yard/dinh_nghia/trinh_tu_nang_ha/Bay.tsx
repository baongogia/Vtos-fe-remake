"use client";
import React from "react";
import { Typography } from "antd";
import { AiOutlineUnlock } from "react-icons/ai";

const { Text } = Typography;

const BayView: React.FC = () => {
  const rows = 6;
  const columns = 6;

  // Data
  const gridData = [
    [6, 12, 18, 24, 30, 36],
    [5, 11, 17, 23, 29, 35],
    [4, 10, 16, 22, 28, 34],
    [3, 9, 15, 21, 27, 33],
    [2, 8, 14, 20, 26, 32],
    [1, 7, 13, 19, 25, 31],
  ];

  // Render bay component
  const renderBay = ({ title }: { title: string }) => {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Tiêu đề */}
        <div style={{ marginBottom: 20, textAlign: "center" }}>
          <Text strong style={{ fontSize: 20, color: "#8c1c1c" }}>
            {title}
          </Text>
          <br />
          <AiOutlineUnlock size={20} />
        </div>

        <div>
          {/* Col left */}
          <div style={{ display: "flex" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginRight: 12,
              }}
            >
              {Array.from({ length: rows }, (_, i) => (
                <div
                  key={`row-number-${i}`}
                  style={{
                    height: 57,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  0{rows - i}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${columns}, 1fr)`,
                  gap: "8px",
                }}
              >
                {gridData.flat().map((cell, index) => (
                  <div
                    key={index}
                    style={{
                      width: 50,
                      height: 50,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#128DBA",
                      color: "#fff",
                      borderRadius: "4px",
                      fontSize: 20,
                      fontWeight: "bold",
                    }}
                  >
                    {cell}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Col bottom*/}
          <div
            style={{
              marginTop: 8,
              display: "flex",
              justifyContent: "flex-end",
              gap: "0px",
            }}
          >
            {Array.from({ length: columns }, (_, i) => (
              <div
                key={`col-number-${i}`}
                style={{
                  width: 57,
                  textAlign: "center",
                  fontSize: 16,
                  fontWeight: "bold",
                }}
              >
                0{i + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        rowGap: "120px",
        columnGap: "12px",
        alignItems: "center",
        width: "auto",
        height: "auto",
        backgroundColor: "#fff",
        padding: "12px",
        marginTop: "12px",
        borderRadius: "10px",
      }}
    >
      {renderBay({ title: "Bay 01 (02)" })}
      {renderBay({ title: "Bay 03 (04)" })}
      {renderBay({ title: "Bay 05 (06)" })}
      {renderBay({ title: "Bay 07 (08)" })}
    </div>
  );
};

export default BayView;
