"use client";
import React from "react";

function Page() {
  React.useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);
  return (
    <>
      <div
        style={{
          background: `linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.2),
          rgba(0, 212, 254, 0.01)
        )`,
          width: "100%",
          height: "100%",
        }}
        className="container-om"
      >
        <div
          className="scene"
          style={
            {
              "--total": 25,
              transform: "scale(2.5)",
            } as React.CSSProperties
          }
        >
          <div className="move">
            {Array.from({ length: 26 }).map((_, i) => (
              <i key={i} style={{ "--i": i } as React.CSSProperties}></i>
            ))}
          </div>
        </div>
        <div className="text">Operation Management</div>
      </div>
    </>
  );
}

export default Page;
