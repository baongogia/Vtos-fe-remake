/* eslint-disable @typescript-eslint/no-explicit-any */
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

  // --- FULLSCREEN API HANDLING ---
  useEffect(() => {
    const handleFullscreenChange = () => {
      // Check for fullscreen element with browser prefix support
      const isFullScreen = !!(document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement);
      
      setFullScreenMode(isFullScreen);
      if (isFullScreen) {
        document.body.classList.add("fullscreen-app");
      } else {
        document.body.classList.remove("fullscreen-app");
      }
    };
    
    // Add event listeners for all browser prefixes
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);
    
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
      document.body.classList.remove("fullscreen-app");
    };
  }, []);

  useEffect(() => {
    setToggleInput((prev) => {
      if (prev.length !== contentClasses.length) {
        return new Array(contentClasses.length).fill(false);
      }
      return prev;
    });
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
          if (toggleInput[contentIndex]) {
            el.classList.add("hide");
          } else {
            el.classList.remove("hide");
          }
        }
      });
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
    const elem = containerRef.current?.parentElement || document.documentElement;
    
    if (!fullScreenMode) {
      // Request fullscreen with browser prefix support
      if (elem.requestFullscreen) {
        elem.requestFullscreen();
      } else if ((elem as any).mozRequestFullscreen) { // Firefox
        (elem as any).mozRequestFullscreen();
      } else if ((elem as any).webkitRequestFullscreen) { // Chrome, Safari
        (elem as any).webkitRequestFullscreen();
      } else if ((elem as any).msRequestFullscreen) { // IE/Edge
        (elem as any).msRequestFullscreen();
      }
    } else {
      // Exit fullscreen with browser prefix support
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).mozCancelFullScreen) { // Firefox
        (document as any).mozCancelFullScreen();
      } else if ((document as any).webkitExitFullscreen) { // Chrome, Safari
        (document as any).webkitExitFullscreen();
      } else if ((document as any).msExitFullscreen) { // IE/Edge
        (document as any).msExitFullscreen();
      }
    }
  };

  return floatButton ? (
    <div className={`layoutType${layoutType}`} ref={containerRef}>
      <div
        className={`close-open-modal ${isOpen ? "open" : "close"} ${
          fullScreenMode ? "full-screen" : "normal"
        }`}
      >
        <div className="close-open-modal__content">{children}</div>
        {!fullScreenMode && (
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
        )}
      </div>
    </div>
  ) : (
    <div>{children}</div>
  );
}
