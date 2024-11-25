"use client";
import React from "react";
import { Typography } from "antd";
import { AiOutlineUnlock } from "react-icons/ai";

const { Text } = Typography;

const Bay: React.FC = () => {
  const rows = 6;
  const columns = 6;

  // Data
  const gridData = [
    [32, 31, 22, 21, 12, 11],
    [33, 30, 23, 20, 13, 10],
    [34, 29, 24, 19, 14, 9],
    [35, 28, 25, 18, 15, 8],
    [36, 27, 26, 17, 16, 7],
    [1, 2, 3, 4, 5, 6],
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
        className=""
      >
        {/* Tiêu đề */}
        <div style={{ marginBottom: 20, textAlign: "center" }}>
          <Text strong style={{ fontSize: 20, color: "#8c1c1c" }}>
            {title}
          </Text>
          <br />
          <AiOutlineUnlock size={20} />
        </div>

        <div className="">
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

export default Bay;
