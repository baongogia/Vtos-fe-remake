/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, ReactNode, useEffect, useRef } from "react";
import "./style.scss";
import FloatButton from "../floatButton";

interface CloseOpenModalProps {
  children?: ReactNode;
  defaultOpen?: boolean;
  layoutType: number;
  fullScreen?: boolean;
  floatButton?: boolean;
}

export default function CloseOpenModal({
  layoutType,
  children,
  floatButton = false,
  defaultOpen = true,
}: CloseOpenModalProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [fullScreenMode, setFullScreenMode] = useState(false);
  const [fullScreenEnabled, setFullScreenEnabled] = useState(false);
  const [pushPanel, setPushPanel] = useState(false);
  const [contentClasses, setContentClasses] = useState<string[]>([]); // Mảng chứa danh sách class hợp lệ
  const [toggleInput, setToggleInput] = useState<boolean[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setToggleInput(new Array(contentClasses.length).fill(false));
  }, [contentClasses]);

  useEffect(() => {
    if (containerRef.current) {
      const elements =
        containerRef.current.querySelectorAll<HTMLElement>(
          "[class*='content']"
        );

      elements.forEach((el, index) => {
        const className = el.className;

        if (/\bcontent\d+\b/.test(className)) {
          const contentIndex =
            parseInt(className.replace("content", ""), 10) - 1;
          console.log(contentIndex);
          if (toggleInput[contentIndex]) {
            console.log("hided");
            el.classList.add("hide");
          } else {
            console.log("changed");
            el.classList.remove("hide");
          }
        }
      });

      console.log("toggleInput", toggleInput); // Debugging the state
    }
  }, [toggleInput]); // Run when toggleInput changes

  useEffect(() => {
    if ([2, 5, 6, 7, 8, 10, 13].includes(layoutType)) {
      setPushPanel(true);
    }
    if ([3, 4, 6, 7, 8, 9, 10, 11, 13].includes(layoutType)) {
      setFullScreenEnabled(true);
    }
  }, [layoutType]);

  // Lấy danh sách class hợp lệ (content + số)
  useEffect(() => {
    if (containerRef.current) {
      const elements =
        containerRef.current.querySelectorAll("[class*='content']");
      const classList: string[] = [];

      elements.forEach((el) => {
        el.classList.forEach((className) => {
          if (
            /^content\d+$/.test(className) &&
            !classList.includes(className)
          ) {
            classList.push(className);
          }
        });
      });

      setContentClasses(classList);
    }
  }, [children]); // Cập nhật khi children thay đổi

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleFullScreenToggle = () => {
    setFullScreenMode(!fullScreenMode);
  };

  return floatButton ? (
    <div className={`layoutType${layoutType}`} ref={containerRef}>
      <div
        className={`close-open-modal ${isOpen ? "open" : "close"} ${
          fullScreenMode ? "full-screen" : "normal"
        }`}
      >
        <div className="close-open-modal__content">{children}</div>
        <FloatButton
          setToggleInput={setToggleInput}
          toggleInput={toggleInput}
          pushPanel={pushPanel}
          fullScreenEnabled={fullScreenEnabled}
          handleFullScreenToggle={handleFullScreenToggle}
          handleToggle={handleToggle}
          layoutType={layoutType}
          isOpen={isOpen}
          key={1}
          fullScreen={fullScreenMode}
        />
      </div>
    </div>
  ) : (
    <div>{children}</div>
  );
}
