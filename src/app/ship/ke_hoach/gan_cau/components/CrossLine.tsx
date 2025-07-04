import React from "react";

export const CrossLines = () => {
  return (
    <div style={{ width: "100px", height: "30px" }}>
      <div
        style={{
          width: "102px",
          height: "1px",
          backgroundColor: "black",
          transform: "rotate(15deg)",
          transformOrigin: "-5px 6px",
        }}
      ></div>
      <div
        style={{
          width: "102px",
          height: "1px",
          backgroundColor: "black",
          transform: "rotate(-16deg)",
          transformOrigin: "97% 10px",
        }}
      ></div>
    </div>
  );
};
