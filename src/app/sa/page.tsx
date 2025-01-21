"use client";
import React from "react";
import "./index.scss";
export default function Page() {
  React.useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);
  return (
    <>
      <div className="background-wrap">
        <div className="cover-wrapper__container">
          {/* Title */}
          <svg
            style={{ scale: 3, top: "40.5%", position: "absolute" }}
            viewBox="0 0 500 20"
          >
            <defs>
              <linearGradient id="gradient1" x1="0" x2="0" y1="0" y2="1">
                <stop offset="15%" stopColor="#264d90" />
                <stop offset="95%" stopColor="#1ccee5" />
              </linearGradient>
              <linearGradient id="gradient2" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#264d90" />
                <stop offset="95%" stopColor="#1ccee5" />
              </linearGradient>
              <pattern
                id="wave1"
                x="0"
                y="0"
                width="120"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  id="wavePath1"
                  d="M-40 9 Q-30 7 -20 9 T0 9 T20 9 T40 9 T60 9 T80 9 T100 9 T120 9 V20 H-40z"
                  mask="url(#mask1)"
                  fill="url(#gradient1)"
                />
              </pattern>
            </defs>
            <text
              textAnchor="middle"
              x="250"
              y="15"
              fontSize="10"
              fill="url(#wave1)"
              fontWeight={600}
              style={{
                textTransform: "uppercase",
                // textShadow:
                //   "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
              }}
            >
              System Administrator
            </text>
            <text
              textAnchor="middle"
              x="250"
              y="15"
              style={{
                // textShadow:
                //   "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
                textTransform: "uppercase",
              }}
              fontSize="10"
              fill="url(#gradient2)"
              fillOpacity="0.9"
              fontWeight={600}
            >
              System Administrator
            </text>
          </svg>
          {/* Wave */}
          <svg
            style={{
              scale: 3,
              position: "absolute",
              transform: "rotateX(-110deg)",
              top: "54.1%",
              left: 7,
            }}
            viewBox="0 0 500 20"
          >
            <defs>
              <linearGradient id="gradient3" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#264d90" />
                <stop offset="95%" stopColor="#1ccee5" />
              </linearGradient>
              <pattern
                id="wave2"
                x="0"
                y="0"
                width="120"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  id="wavePath2"
                  d="M-40 9 Q-30 7 -20 9 T0 9 T20 9 T40 9 T60 9 T80 9 T100 9 T120 9 V20 H-40z"
                  mask="url(#mask2)"
                  fill="url(#gradient3)"
                >
                  <animateTransform
                    attributeName="transform"
                    begin="0s"
                    dur="1.5s"
                    type="translate"
                    from="0,0"
                    to="40,0"
                    repeatCount="indefinite"
                  />
                </path>
              </pattern>
            </defs>
          </svg>
        </div>
      </div>
    </>
  );
}
