"use client";
import React from "react";

function Page() {
  return (
    <>
      <div
        style={{
          background: `linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.2),
          rgba(0, 212, 254, 0.01)
        )`,
        }}
        className="container-om"
      >
        <div className="scene" style={{ "--total": 25 } as React.CSSProperties}>
          <div className="move">
            <i style={{ "--i": 0 } as React.CSSProperties}></i>
            <i style={{ "--i": 1 } as React.CSSProperties}></i>
            <i style={{ "--i": 2 } as React.CSSProperties}></i>
            <i style={{ "--i": 3 } as React.CSSProperties}></i>
            <i style={{ "--i": 4 } as React.CSSProperties}></i>
            <i style={{ "--i": 5 } as React.CSSProperties}></i>
            <i style={{ "--i": 6 } as React.CSSProperties}></i>
            <i style={{ "--i": 7 } as React.CSSProperties}></i>
            <i style={{ "--i": 8 } as React.CSSProperties}></i>
            <i style={{ "--i": 9 } as React.CSSProperties}></i>
            <i style={{ "--i": 10 } as React.CSSProperties}></i>
            <i style={{ "--i": 11 } as React.CSSProperties}></i>
            <i style={{ "--i": 12 } as React.CSSProperties}></i>
            <i style={{ "--i": 13 } as React.CSSProperties}></i>
            <i style={{ "--i": 14 } as React.CSSProperties}></i>
            <i style={{ "--i": 15 } as React.CSSProperties}></i>
            <i style={{ "--i": 16 } as React.CSSProperties}></i>
            <i style={{ "--i": 17 } as React.CSSProperties}></i>
            <i style={{ "--i": 18 } as React.CSSProperties}></i>
            <i style={{ "--i": 19 } as React.CSSProperties}></i>
            <i style={{ "--i": 20 } as React.CSSProperties}></i>
            <i style={{ "--i": 21 } as React.CSSProperties}></i>
            <i style={{ "--i": 22 } as React.CSSProperties}></i>
            <i style={{ "--i": 23 } as React.CSSProperties}></i>
            <i style={{ "--i": 24 } as React.CSSProperties}></i>
            <i style={{ "--i": 25 } as React.CSSProperties}></i>
          </div>
        </div>
        <div className="text">Operation Management</div>
      </div>
    </>
  );
}

export default Page;
