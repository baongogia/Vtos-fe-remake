"use client";

import { Card } from "antd";
import LayoutContent from "../layoutContent";
import "./style.scss";
import { useState } from "react";

export interface IPanelTemplatesPopoverProps {
  layoutType: number;
  toggleInput: boolean[];
  setToggleInput: React.Dispatch<React.SetStateAction<boolean[]>>;
  closePopover: () => void;
}

export default function PanelTemplatesPopover({
  layoutType,
  toggleInput,
  setToggleInput,
  closePopover
}: IPanelTemplatesPopoverProps) {
  const [checkAll, setCheckAll] = useState(false);
  const handleToggleInput = (index: number) => {
    setToggleInput((prev) => {
      const newToggle = [...prev];
      newToggle[index] = !newToggle[index];
      return newToggle;
    });
    // closePopover();
  };


  const handleSwitch = () => {
    let toggle = true;
    if(checkAll){
      toggle = false;
    }
    toggleInput.forEach((_, index) => {
      setToggleInput((prev) => {
        const newToggle = [...prev];
        newToggle[index] = toggle;
        return newToggle;
      });
    });
    setCheckAll(toggle);
    closePopover();
  }

  const heightSetting = [7,8,9,10,6,13].includes(layoutType) ? 200 : [3,4,14,11,12].includes(layoutType) ? 150 : 80;

  return (
    <div className="template-card" style={{ width: 240, height: heightSetting }}>
      <LayoutContent
        layoutType={layoutType}
        content1={
          <div onClick={() => handleToggleInput(0)} className="content conten1">
            <input className="checkbox" type="checkbox" checked={toggleInput[0]} readOnly />
          </div>
        }
        content2={
          <div onClick={() => handleToggleInput(1)} className="content conten2">
            <input className="checkbox" type="checkbox" checked={toggleInput[1]} readOnly />
          </div>
        }
        content3={
          <div onClick={() => handleToggleInput(2)} className="content conten3">
            <input className="checkbox" type="checkbox" checked={toggleInput[2]} readOnly />
          </div>
        }
        content4={
          <div onClick={() => handleToggleInput(3)} className="content conten4">
            <input className="checkbox" type="checkbox" checked={toggleInput[3]} readOnly />
          </div>
        }
      />
      <div className="checkbox-wrapper-14">
        <input id="s1-14" type="checkbox" className="switch" onChange={handleSwitch}/>
        <label htmlFor="s1-14">Chọn tất cả</label>
      </div>

    </div>
  );
}
