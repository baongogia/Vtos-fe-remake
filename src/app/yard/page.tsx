import React from "react";
import "./index.scss";
export default function page() {
  const containerBlock = () => {
    return (
      <div className="wrapper">
        <div className="face front">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face back">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face left">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face right">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face top">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face bottom">
          <div className="groove groove-1"></div>
          <div className="groove groove-2"></div>
          <div className="groove groove-3"></div>
          <div className="groove groove-4"></div>
          <div className="groove groove-5"></div>
          <div className="groove groove-6"></div>
          <div className="groove groove-7"></div>
          <div className="groove groove-8"></div>
          <div className="groove groove-9"></div>
          <div className="groove groove-10"></div>
        </div>
        <div className="face front"></div>
        <div className="face back"></div>
        <div className="face left"></div>
        <div className="face right"></div>
        <div className="face top"></div>
        <div className="face bottom"></div>
      </div>
    );
  };

  return (
    <>
      <div className="container-yard">
        <div id="background-wrap">
          <div className="bubble x1">{containerBlock()}</div>
          <div className="bubble x2">{containerBlock()}</div>
          <div className="bubble x3">{containerBlock()}</div>
          <div className="bubble x4">{containerBlock()}</div>
          <div className="bubble x5">{containerBlock()}</div>
          <div className="bubble x6">{containerBlock()}</div>
          <div className="bubble x7">{containerBlock()}</div>
          <div className="bubble x8">{containerBlock()}</div>
          <div className="bubble x9">{containerBlock()}</div>
          <div className="bubble x10">{containerBlock()}</div>
        </div>
        <div className="title">YARD PLANNING</div>
      </div>
    </>
  );
}
