"use client";
import { Image } from "antd";
import React from "react";

export default function Page() {
  React.useEffect(() => {
    // Hàm để chặn cuộn
    const preventScroll = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    // Thêm các sự kiện để chặn cuộn
    document.body.style.overflow = "hidden";
    window.addEventListener("scroll", preventScroll, { passive: false });
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    // Dọn dẹp khi component bị unmount
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("scroll", preventScroll);
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
    };
  }, []);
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
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 0,
            position: "absolute",
            width: "100%",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
          }}
        >
          {/* Title */}
          <svg
            style={{
              scale: 2.5,
              transform: "translateX(-12px)",
            }}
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
              fontSize="17"
              fill="url(#wave1)"
              fontWeight={600}
              style={{
                textTransform: "uppercase",
                // textShadow:
                //   "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
              }}
            >
              Berth Planning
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
              fontSize="17"
              fill="url(#gradient2)"
              fillOpacity="0.9"
              fontWeight={600}
            >
              Berth Planning
            </text>
          </svg>
          {/* Wave title*/}
          <svg
            style={{
              scale: 2.5,
              transform: "rotateX(-110deg) translate(-12px, 3.4px)",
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
            {/* <text
              textAnchor="middle"
              x="250"
              y="15"
              fontSize="17"
              fill="url(#wave2)"
              fillOpacity="0.2"
              fontWeight={600}
              style={{ textTransform: "uppercase" }}
            >
              Berth Planning
            </text>
            <text
              textAnchor="middle"
              x="250"
              y="15"
              fontSize="17"
              style={{ textTransform: "uppercase" }}
              fill="url(#gradient3)"
              fillOpacity="0.2"
              fontWeight={600}
            >
              Berth Planning
            </text> */}
          </svg>
        </div>

        {/* Anchor */}
        <div
          style={{
            position: "absolute",
            top: "82%",
            right: "-35%",
            transform: "translate(-50%,-50%)",
            zIndex: 0,
            scale: 0.8,
            opacity: 0.2,
          }}
          className="berth_icon"
        >
          <Image
            alt=""
            className="wheel"
            preview={false}
            src="https://png.pngtree.com/png-clipart/20230816/original/pngtree-ship-wheel-steering-symbol-vector-icon-wheel-nautical-shipping-vector-picture-image_10845427.png"
          />
        </div>
      </div>
    </>
  );
}
