"use client";
import { useState } from "react";
import { MdOutlineKeyboardDoubleArrowRight } from "react-icons/md";
import { LockViewFloatButton } from "./components/LockViewFloatButton";
import "./index.scss";
import { useTranslations } from "next-intl";

interface LockViewProps {
  mode: "VIEW" | "LOCK";
  onChangeMode: (mode: "VIEW" | "LOCK") => void;
}

export default function LockView({ mode, onChangeMode }: LockViewProps) {
  const t = useTranslations("CraneAssignment");
  const stateMode = mode.toUpperCase() as "VIEW" | "LOCK";
  const [isHidden, setIsHidden] = useState(false);
  const [isHiding, setIsHiding] = useState(false);

  if (isHidden) {
    return (
      <LockViewFloatButton
        currentState={stateMode}
        onExpand={() => {
          setIsHidden(false);
          setIsHiding(false);
        }}
        onChangeMode={onChangeMode}
      />
    );
  }

  const handleHide = () => {
    setIsHiding(true);
    setTimeout(() => {
      setIsHidden(true);
    }, 500);
  };

  return (
    <>
      <div className={`lock-view ${isHiding ? "lock-view--hiding" : ""}`}>
        <div className="lock-view__bar">
          <div className="lock-view__info">
            <MdOutlineKeyboardDoubleArrowRight
              className="lock-view__icon"
              onClick={handleHide}
            />
            <span className="lock-view__text">
              {mode === "VIEW" ? t("viewMode") : t("lockMode")}
            </span>
          </div>
          <div className="lock-view__toggle">
            <div
              className={`lock-view__slider ${
                stateMode === "LOCK" ? "lock-view__slider--right" : ""
              }`}
            />
            {["VIEW", "LOCK"].map((m) => (
              <button
                key={m}
                onClick={() => onChangeMode(m as "VIEW" | "LOCK")}
                className={`lock-view__btn ${
                  stateMode === m ? "lock-view__btn--active" : ""
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
