"use client";
import { Image } from "antd";
import React from "react";

export default function Page() {
  React.useEffect(() => {
    // Lưu trữ giá trị overflow ban đầu
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    // Áp dụng CSS để chặn scroll hoàn toàn
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    // Chặn scroll bằng cách đặt position fixed cho body
    document.body.style.position = "fixed";
    document.body.style.top = "0";
    document.body.style.left = "0";
    document.body.style.width = "100%";
    document.body.style.height = "100%";

    // Hàm để chặn cuộn với xử lý tốt hơn
    const preventScroll = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      return false;
    };

    // Thêm các sự kiện để chặn cuộn
    document.addEventListener("scroll", preventScroll, {
      passive: false,
      capture: true,
    });
    document.addEventListener("wheel", preventScroll, {
      passive: false,
      capture: true,
    });
    document.addEventListener("touchmove", preventScroll, {
      passive: false,
      capture: true,
    });
    document.addEventListener("keydown", (e) => {
      // Chặn các phím điều hướng
      if ([32, 33, 34, 35, 36, 37, 38, 39, 40].includes(e.keyCode)) {
        e.preventDefault();
        return false;
      }
    });

    // Dọn dẹp khi component bị unmount
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.width = "";
      document.body.style.height = "";

      document.removeEventListener("scroll", preventScroll, { capture: true });
      document.removeEventListener("wheel", preventScroll, { capture: true });
      document.removeEventListener("touchmove", preventScroll, {
        capture: true,
      });
    };
  }, []);
  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "100vh",
          width: "100vw",
          background:
            "linear-gradient( 135deg,  rgba(255, 255, 255, 0.2), rgba(0, 212, 254, 0.1)",
          overflow: "hidden",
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
