"use client";

import { Popover, Tooltip } from "antd";
import { useEffect, useState } from "react";
import { AiOutlineFullscreen } from "react-icons/ai";
import { FaTimes } from "react-icons/fa";
import { FaAnglesLeft, FaAnglesRight } from "react-icons/fa6";
import { MdSettingsSuggest } from "react-icons/md";
import { PiSelectionPlus } from "react-icons/pi";
import PanelTemplatesPopover from "../panelTemplatesModal";
import "./style.scss";

interface IFloatButtonProps {
  layoutType: number;
  fullScreen?: boolean;
  pushPanel?: boolean;
  isOpen?: boolean;
  fullScreenEnabled: boolean;
  handleToggle: () => void;
  handleFullScreenToggle: () => void;
  setToggleInput: React.Dispatch<React.SetStateAction<boolean[]>>;
  toggleInput: boolean[];
}

export default function FloatButton({
  setToggleInput,
  toggleInput,
  pushPanel,
  layoutType,
  fullScreen,
  isOpen = true,
  fullScreenEnabled,
  handleToggle,
  handleFullScreenToggle,
}: IFloatButtonProps) {
  const [title, setTitle] = useState("Right Panel");
  const [openMenu, setOpenMenu] = useState(false);
  const [openPopover, setOpenPopover] = useState(false);

  const displayIconType = (layoutType: number, isOpen: boolean) => {
    if (layoutType !== 5 && layoutType !== 10 && layoutType !== 13) {
      return isOpen ? (
        <FaAnglesRight fontSize={32} color="white" />
      ) : (
        <FaAnglesLeft fontSize={32} color="white" />
      );
    } else {
      return isOpen ? (
        <FaAnglesLeft fontSize={32} color="white" />
      ) : (
        <FaAnglesRight fontSize={32} color="white" />
      );
    }
  };

  const toggleMenu = () => {
    setOpenMenu(!openMenu);
  };

  useEffect(() => {
    if (layoutType === 5 || layoutType === 10 || layoutType === 13) {
      setTitle("Left Panel");
    }
    console.log(pushPanel, fullScreenEnabled);
  }, [layoutType]);

  return (
    <div className="floatButton">
      <input
        onClick={toggleMenu}
        id="triggerButton"
        className="triggerButton"
        type="checkbox"
      />
      <label
        htmlFor="triggerButton"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {openMenu === false ? (
          <MdSettingsSuggest
            className="settings-icon"
            size={32}
            color="white"
          />
        ) : (
          <FaTimes className="settings-icon" size={32} color="white" />
        )}
      </label>
      {fullScreenEnabled && (
        <Tooltip
          placement="left"
          color="#0e4ca6"
          title={
            <span style={{ fontWeight: "bold", color: "white" }}>
              {fullScreen ? "Exit Fullscreen mode" : "Fullscreen mode"}
            </span>
          }
          getPopupContainer={(triggerNode) =>
            triggerNode.parentElement || document.body
          }
        >
          <div
            onClick={handleFullScreenToggle}
            className="one"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <AiOutlineFullscreen fontSize={32} color="white" />
          </div>
        </Tooltip>
      )}
      {pushPanel && (
        <Tooltip
          placement="left"
          color="#0e4ca6"
          title={
            <span style={{ fontWeight: "bold", color: "white" }}>
              {isOpen ? `Close ${title}` : `Open ${title}`}
            </span>
          }
          getPopupContainer={(triggerNode) =>
            triggerNode.parentElement || document.body
          }
        >
          <div
            onClick={handleToggle}
            className="two"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {displayIconType(layoutType, isOpen ?? false)}
          </div>
        </Tooltip>
      )}
      <Tooltip
        placement="left"
        color="#0e4ca6"
        title={
          <span style={{ fontWeight: "bold", color: "white" }}>
            Choose panel
          </span>
        }
        getPopupContainer={(triggerNode) =>
          triggerNode.parentElement || document.body
        }
      >
        <Popover
          content={
            <PanelTemplatesPopover
              layoutType={layoutType}
              toggleInput={toggleInput}
              setToggleInput={setToggleInput}
              closePopover={() => setOpenPopover(false)}
            />
          }
          title="Chọn những phần nội dung để loại bỏ"
          trigger="click"
          open={openPopover}
          onOpenChange={(visible) => setOpenPopover(visible)}
        >
          <div
            className="three"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <PiSelectionPlus fontSize={32} color="white" />
          </div>
        </Popover>
      </Tooltip>
    </div>
  );
}
