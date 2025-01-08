"use client";
import React from "react";

import { useEffect } from "react";

function Page() {
  useEffect(() => {
    const blockScroll = () => {
      document.body.style.overflow = "hidden";
    };
    const unblockScroll = () => {
      document.body.style.overflow = "auto";
    };
    blockScroll();

    return () => {
      unblockScroll();
    };
  }, []);
  return (
    <>
      <div className="container-his">
        {/* Book */}
        <div className="container-book">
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
        </div>

        <h1
          style={{ textWrap: "nowrap" }}
          className="title-his"
          data-heading="His Viewer"
        >
          His Viewer
        </h1>
      </div>
    </>
  );
}

export default Page;
