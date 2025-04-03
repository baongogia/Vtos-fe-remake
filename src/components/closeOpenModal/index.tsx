"use client";

import React, { useState, ReactNode, useEffect } from "react";
import "./style.scss";
import FloatButton from "../floatButton";

interface CloseOpenModalProps {
  children?: ReactNode;
  defaultOpen?: boolean;
  layoutType: number;
  fullScreen?: boolean;
}

export default function CloseOpenModal({
  layoutType,
  children,
  fullScreen = false,
  defaultOpen = true,
}: CloseOpenModalProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [fullScreenMode, setFullScreenMode] = useState(!fullScreen);
  const [pushPanel, setPushPanel] = useState(false);

  useEffect(() => {
    if(layoutType === 2 || layoutType === 5 || layoutType === 6 || layoutType === 7 || layoutType === 8 || layoutType === 10 || layoutType === 13) {
      setPushPanel(true);
    }
  }, [layoutType]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleFullScreenToggle = () => {
    setFullScreenMode(!fullScreenMode);
  };

  return (
    <div className={`layoutType${layoutType}`}>
      <div
        className={`close-open-modal ${isOpen ? "open" : "close"} ${
          fullScreenMode ? "full-screen" : "normal"
        }`}
      >
        <div className="close-open-modal__content">{children}</div>
        <FloatButton pushPanel={pushPanel} fullScreenEnabled={fullScreen} handleFullScreenToggle={handleFullScreenToggle} handleToggle={handleToggle} layoutType={layoutType} isOpen={isOpen} key={1} fullScreen={fullScreenMode}/>
      </div>
    </div>
  );
}