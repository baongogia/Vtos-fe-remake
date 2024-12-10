"use client";
import React from "react";

function Page() {
  return (
    <>
      <div className="container-his">
        <div className="timeline-wrap">
          <span className="timeline">
            <span className="item-1"></span>
            <span className="item-2 right"></span>
            <span className="item-3"></span>
            <span className="item-4 right"></span>
          </span>
        </div>
        <h1
          style={{ textWrap: "nowrap" }}
          className="title"
          data-heading="His Viewer"
        >
          His Viewer
        </h1>
      </div>
    </>
  );
}

export default Page;
