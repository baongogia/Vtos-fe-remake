"use client";
import React from "react";
import "./index.scss";
export default function Page() {
  return (
    <>
      <div className="big-circles">
        <div className="big-circle"></div>
        <div className="big-circle"></div>
        <div className="big-circle"></div>
      </div>
      <section id="home">
        <div className="slide-wrapper">
          <div className="smallcircles">
            <div className="small-circle"></div>
            <div className="small-circle"></div>
            <div className="small-circle"></div>
            <div className="small-circle"></div>
            <div className="small-circle"></div>
            <div className="small-circle"></div>
          </div>
          <div className="cover-wrapper text-center" id="home-content">
            <div className="cover-wrapper__inner">
              <div className="cover-wrapper__container">
                <h1 className="title">CATEGORY</h1>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
