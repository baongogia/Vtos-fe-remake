"use client";
import React, { useEffect } from "react";

function Page() {
  useEffect(() => {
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
    <div className="container-edi">
      {/* <div className="hex center">
        <div className="hex odd first one"></div>
        <div className="hex odd first three"></div>
        <div className="hex odd first five"></div>
        <div className="hex odd first seven"></div>
        <div className="hex odd first nine"></div>
        <div className="hex odd first eleven"></div>
        <div className="hex odd second one"></div>
        <div className="hex odd second three"></div>
        <div className="hex odd second five"></div>
        <div className="hex odd second seven"></div>
        <div className="hex odd second nine"></div>
        <div className="hex odd second eleven"></div>
        <div className="hex odd third one"></div>
        <div className="hex odd third three"></div>
        <div className="hex odd third five"></div>
        <div className="hex odd third seven"></div>
        <div className="hex odd third nine"></div>
        <div className="hex odd third eleven"></div>
        <div className="hex even first two"></div>
        <div className="hex even first four"></div>
        <div className="hex even first six"></div>
        <div className="hex even first eight"></div>
        <div className="hex even first ten"></div>
        <div className="hex even first twelve"></div>
        <div className="hex even second two"></div>
        <div className="hex even second four"></div>
        <div className="hex even second six"></div>
        <div className="hex even second eight"></div>
        <div className="hex even second ten"></div>
        <div className="hex even second twelve"></div>
      </div> */}

      {/* Title */}
      <svg
        style={{ scale: 1.5, top: "50%", position: "absolute" }}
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
            // textShadow: "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
          }}
        >
          Electronic Data Interchange
        </text>
        <text
          textAnchor="middle"
          x="250"
          y="15"
          style={{
            // textShadow: "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
            textTransform: "uppercase",
          }}
          fontSize="17"
          fill="url(#gradient2)"
          fillOpacity="0.9"
          fontWeight={600}
        >
          Electronic Data Interchange
        </text>
      </svg>
      {/* Wave */}
      <svg
        style={{
          scale: 1.5,
          position: "absolute",
          transform: "rotateX(-110deg)",
          top: "53.8%",
          left: 13,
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
          Electronic Data Interchange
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
          Electronic Data Interchange
        </text> */}
      </svg>
    </div>
  );
}

export default Page;
