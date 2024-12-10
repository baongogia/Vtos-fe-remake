"use client";
import React from "react";
import {
  AiOutlineCluster,
  AiOutlineInbox,
  AiOutlineLineChart,
  AiOutlineMobile,
  AiOutlinePrinter,
  AiOutlineRedo,
  AiOutlineTool,
  AiOutlineTruck,
  AiOutlineUpload,
  AiOutlineVideoCamera,
} from "react-icons/ai";

function Page() {
  return (
    <>
      <div className="container-mc">
        <div className="title">
          <h2>Monitoring and Control</h2>
          <h2>Monitoring and Control</h2>
        </div>

        <div className="el1 grid-element">
          <AiOutlineTool size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el2 grid-element">
          <AiOutlinePrinter size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el3 grid-element">
          <AiOutlineUpload size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el4 grid-element">
          <AiOutlineCluster size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el5 grid-element">
          <AiOutlineVideoCamera size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el6 grid-element">
          <AiOutlineInbox size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el7 grid-element">
          <AiOutlineLineChart size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el8 grid-element">
          <AiOutlineMobile size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el9 grid-element">
          <AiOutlineTruck size={60} color="#ccc" opacity={0.5} />
        </div>
        <div className="el10 grid-element">
          <AiOutlineRedo size={60} color="#ccc" opacity={0.5} />
        </div>
      </div>
    </>
  );
}

export default Page;
