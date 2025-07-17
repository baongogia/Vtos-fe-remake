import React from "react";
import "./LockViewFloatButton.scss";
import { MdOutlineKeyboardDoubleArrowLeft } from "react-icons/md";

interface LockViewFloatButtonProps {
  currentState: "VIEW" | "LOCK";
  onExpand: () => void;
  onChangeMode: (mode: "VIEW" | "LOCK") => void;
}

export const LockViewFloatButton: React.FC<LockViewFloatButtonProps> = ({
  currentState,
  onExpand,
  onChangeMode,
}) => {
  const nextState = currentState === "VIEW" ? "LOCK" : "VIEW";
  return (
    <div className="lock-view-float-button">
      <div className="lock-view-float-button__bar">
        <MdOutlineKeyboardDoubleArrowLeft
          onClick={onExpand}
          className="lock-view-float-button__icon"
        />
        <div className="lock-view-float-button__current">
          <div className="lock-view-float-button__slider" />
          <button
            className="lock-view-float-button__btn"
            onClick={() => onChangeMode(nextState)}
          >
            {currentState}
          </button>
        </div>
      </div>
    </div>
  );
};
