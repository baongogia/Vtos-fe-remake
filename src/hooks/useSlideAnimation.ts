/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useCallback } from "react";

interface UseSlideAnimationOptions {
  duration?: number; // milliseconds
  direction?: "left" | "right" | "up" | "down";
}

interface UseSlideAnimationReturn {
  isVisible: boolean;
  isAnimating: boolean;
  show: () => void;
  hide: () => void;
  toggle: () => void;
}

export const useSlideAnimation = ({
  duration = 300,
  direction = "left",
}: UseSlideAnimationOptions = {}): UseSlideAnimationReturn => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const show = useCallback(() => {
    setIsVisible(true);
    setIsAnimating(false);
  }, []);

  const hide = useCallback(() => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      setIsVisible(false);
    }, duration);
  }, [duration]);

  const toggle = useCallback(() => {
    if (isVisible || isAnimating) {
      hide();
    } else {
      show();
    }
  }, [isVisible, isAnimating, show, hide]);

  return {
    isVisible,
    isAnimating,
    show,
    hide,
    toggle,
  };
};
