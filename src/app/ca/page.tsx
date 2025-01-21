"use client";
import React from "react";
import "./index.scss";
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
      <div className="background-wrap">
        {/* <div className="bubble x1"></div>
        <div className="bubble x2"></div>
        <div className="bubble x3"></div>
        <div className="bubble x4"></div>
        <div className="bubble x6"></div>
        <div className="bubble x7"></div>
        <div className="bubble x10"></div> */}
        <div className="cover-wrapper__container">
          {/* Title */}
          <svg
            style={{ scale: 3, top: "46.5%", position: "absolute" }}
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
              Category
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
              Category
            </text>
          </svg>
          {/* Wave */}
          <svg
            style={{
              scale: 3,
              position: "absolute",
              transform: "rotateX(-110deg)",
              top: "57.5%",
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
              Category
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
              Category
            </text> */}
          </svg>
        </div>
      </div>
    </>
  );
}
