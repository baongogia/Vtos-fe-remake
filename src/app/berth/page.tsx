import React from "react";
import { GiAnchor } from "react-icons/gi";

export default function page() {
  return (
    <>
      <div
        style={{
          position: "relative",
          height: "94vh",
          width: "100vw",
          background:
            "linear-gradient( 135deg,  rgba(255, 255, 255, 0.2), rgba(0, 212, 254, 0.1)",
        }}
      >
        {/* Wave */}
        <div className="wave-container">
          <div className="inner-header wave-flex"></div>
          <div>
            <svg
              className="waves"
              xmlns="http://www.w3.org/2000/svg"
              xmlnsXlink="http://www.w3.org/1999/xlink"
              viewBox="0 24 150 28"
              preserveAspectRatio="none"
              shape-rendering="auto"
            >
              <defs>
                <path
                  id="gentle-wave"
                  d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
                />
              </defs>
              <g className="parallax">
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="0"
                  fill="rgba(140, 216, 255, 0.7)"
                />
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="3"
                  fill="rgba(120, 216, 255, 0.5)"
                />
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="5"
                  fill="rgba(160, 216, 255, 0.3)"
                />
                <use
                  xlinkHref="#gentle-wave"
                  x="48"
                  y="7"
                  fill="rgba(255, 255, 255, 0.7)"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Title */}
        <div className="wrapper">
          <div data-heading=" Berth Planning" className="berth_title">
            Berth Planning
          </div>
        </div>
        {/* Anchor */}
        <div
          style={{ position: "absolute", top: "38%", left: "25%", zIndex: 1 }}
          className="berth_icon"
        >
          <GiAnchor size={240} />
        </div>
      </div>
    </>
  );
}
