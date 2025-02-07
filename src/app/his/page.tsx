"use client";
import React from "react";
import { useEffect } from "react";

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
    <>
      <div className="container-his">
        {/* Book */}
        {/* <div className="container-book">
          <div className="book">
            <div className="gap"></div>
            <div className="pages">
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
              <div className="page"></div>
            </div>

            <div className="flips">
              <div className="flip flip1">
                <div className="flip flip2">
                  <div className="flip flip3">
                    <div className="flip flip4">
                      <div className="flip flip5">
                        <div className="flip flip6">
                          <div className="flip flip7"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div> */}

        <svg
          style={{ scale: 1.5, top: "46.5%", position: "absolute" }}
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
            }}
          >
            His Viewer
          </text>
          <text
            textAnchor="middle"
            x="250"
            y="15"
            style={{
              textTransform: "uppercase",
            }}
            fontSize="17"
            fill="url(#gradient2)"
            fillOpacity="0.9"
            fontWeight={600}
          >
            His Viewer
          </text>
        </svg>
      </div>
    </>
  );
}

export default Page;
