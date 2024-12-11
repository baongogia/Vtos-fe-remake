"use client";
import React from "react";

function Page() {
  return (
    <div className="container-cd">
      <svg className="cd-svg" viewBox="0 0 960 300">
        <symbol id="s-text">
          {/* Border */}
          {/* <rect
            x="2.3%"
            y="10%"
            width="95%"
            height="73%"
            fill="rgba(0, 0, 0, 0.0)"
          /> */}
          <text className="text-title" text-anchor="middle" x="50%" y="60%">
            Change Data
          </text>
        </symbol>
        <g className="g-ants">
          <use xlinkHref="#s-text" className="text-cd"></use>
          <use xlinkHref="#s-text" className="text-cd"></use>
          <use xlinkHref="#s-text" className="text-cd"></use>
          <use xlinkHref="#s-text" className="text-cd"></use>
          <use xlinkHref="#s-text" className="text-cd"></use>
        </g>
      </svg>
    </div>
  );
}

export default Page;
