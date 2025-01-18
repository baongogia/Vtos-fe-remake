import React from "react";
import { Spin } from "antd";
import "./Loading.scss";

interface LoadingProps {
  message?: string; // Optional message
  fullscreen?: boolean; // If true, it will display as a fullscreen overlay
}

const Loading: React.FC<LoadingProps> = ({ message = "Loading...", fullscreen = false }) => {
  return (
    <div className={`loading-container ${fullscreen ? "fullscreen" : ""}`}>
      <Spin size="large" tip={message} />
    </div>
  );
};

export default Loading;
