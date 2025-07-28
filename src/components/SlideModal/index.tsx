/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Draggable from "react-draggable";
import { IoIosCloseCircleOutline } from "react-icons/io";
import { useSlideAnimation } from "@/hooks/useSlideAnimation";
import "@/styles/slideAnimations.scss";
import "./index.scss";

interface SlideModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  speed?: 'fast' | 'normal' | 'slow';
  isDraggable?: boolean;
}

const SlideModal: React.FC<SlideModalProps> = ({
  isOpen,
  onClose,
  title = "Modal Title",
  children,
  direction = 'left',
  speed = 'normal',
  isDraggable = true
}) => {
  const { isVisible, isAnimating, hide } = useSlideAnimation({
    duration: speed === 'fast' ? 200 : speed === 'slow' ? 500 : 300,
    direction
  });

  // Sync với prop isOpen
  React.useEffect(() => {
    if (!isOpen && (isVisible || isAnimating)) {
      hide();
    }
  }, [isOpen, isVisible, isAnimating, hide]);

  const handleClose = () => {
    hide();
    setTimeout(() => {
      onClose();
    }, speed === 'fast' ? 200 : speed === 'slow' ? 500 : 300);
  };

  if (!isOpen && !isAnimating) {
    return null;
  }

  const speedClass = speed === 'fast' ? 'slide-container-fast' : 
                    speed === 'slow' ? 'slide-container-slow' : 
                    'slide-container';

  const content = (
    <div 
      className="slide-modal-content"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Close Button */}
      <div
        onClick={handleClose}
        className="slide-modal-close"
      >
        <IoIosCloseCircleOutline size={22} />
      </div>
      
      {/* Title */}
      <div className="slide-modal-title">
        <h2>{title}</h2>
      </div>
      
      {/* Content */}
      <div className="slide-modal-body">
        {children}
      </div>
    </div>
  );

  return (
    <div
      className={`slide-modal-background ${speedClass} slide-${direction} ${
        isAnimating ? "hidden" : ""
      }`}
    >
      {isDraggable ? (
        <Draggable handle=".slide-modal-title">
          {content}
        </Draggable>
      ) : (
        content
      )}
    </div>
  );
};

export default SlideModal; 