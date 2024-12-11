"use client";
import { Image } from "antd";
import React from "react";

function Page() {
  return (
    <>
      <div className="container-edi">
        <div className="top">
          <div className="boat">
            <Image
              src="https://i.imgur.com/Km3FO09.png"
              alt=""
              preview={false}
            />
          </div>
          <div className="waves"></div>
        </div>
        <div className="bottom">
          <div className="float"></div>
        </div>

        <div className="title">
          <div className="waves-title" data-word="Electronic Data Interchange">
            Electronic Data Interchange
          </div>
        </div>
      </div>
    </>
  );
}

export default Page;
