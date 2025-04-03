"use client";

import { Tooltip } from "antd";
import "./style.scss";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaAnglesLeft,FaAnglesRight  } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { MdSettingsSuggest } from "react-icons/md";
import { FaTimes } from "react-icons/fa";

interface IFloatButtonProps{
  layoutType: number;
  fullScreen?: boolean;
  pushPanel?: boolean;
  isOpen?: boolean;
  fullScreenEnabled: boolean;
  handleToggle: () => void;
  handleFullScreenToggle: () => void;
}

export default function FloatButton ({pushPanel, layoutType, fullScreen,isOpen = true, fullScreenEnabled, handleToggle, handleFullScreenToggle}: IFloatButtonProps) {
  const [title, setTitle] = useState("Right Panel");
  const [openMenu, setOpenMenu] = useState(false);

  const displayIconType = (layoutType: number, isOpen: boolean) => {
    if (layoutType !== 5 && layoutType !== 10 && layoutType !== 13) {
      return isOpen ? <FaAnglesRight fontSize={32} color="white"/> : <FaAnglesLeft fontSize={32} color="white"/>;
    } else {
      return isOpen ? <FaAnglesLeft fontSize={32} color="white"/> : <FaAnglesRight fontSize={32} color="white"/>;
  }
  };

  const toggleMenu = () => {
    setOpenMenu(!openMenu);
  }

  useEffect(() => {
  if (layoutType === 5 || layoutType === 10 || layoutType === 13) {
    setTitle("Left Panel");
  }
}, [layoutType]);

  return (
    <div className="floatButton">
      <input onClick={toggleMenu} id="triggerButton" className="triggerButton" type="checkbox"/>
        <label htmlFor="triggerButton" style={{display: 'flex', justifyContent: 'center', alignItems: "center"}}>{openMenu === false ? <MdSettingsSuggest className="settings-icon" size={32} color="white" /> : <FaTimes className="settings-icon" size={32} color="white" />}</label>
        {fullScreenEnabled && (
          <Tooltip placement="right" color="#0e4ca6" title={<span style={{fontWeight: "bold", color:"white"}}>{fullScreen ? "Exit Fullscreen mode" : "Fullscreen mode"}</span>} getPopupContainer={(triggerNode) => triggerNode.parentElement || document.body}>
          <div onClick={handleFullScreenToggle} className="one" style={{display: 'flex', justifyContent: 'center', alignItems: "center"}}><AiOutlineFullscreen fontSize={32} color="white"/></div>
          </Tooltip>
        )}
        {pushPanel && (
          <Tooltip placement="right" color="#0e4ca6" title={<span style={{fontWeight: "bold", color:"white"}}>{isOpen ? `Close ${title}` : `Open ${title}`}</span>} getPopupContainer={(triggerNode) => triggerNode.parentElement || document.body}>
          <div onClick={handleToggle} className="two" style={{display: 'flex', justifyContent: 'center', alignItems: "center"}}>{displayIconType(layoutType, isOpen ?? false)}</div>
        </Tooltip>
        )}
    </div>
  );
}
