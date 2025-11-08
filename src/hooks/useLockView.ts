/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { showWarning } from "./useNotification";

interface UseLockViewOptions {
  lockEvent: string;
  unlockEvent: string;
  fetchCurrentActionSilent: () => void;
  getLockMessage: (lockBy: string) => string;
}

export const useLockView = (
  socket: any,
  targetKey: string,
  options: UseLockViewOptions
) => {
  const { lockEvent, unlockEvent, fetchCurrentActionSilent, getLockMessage } =
    options;

  const currentUser = useSelector(selectAuthLogin);
  const currentUserName = currentUser.userProfile.userName;

  const [showModal, setShowModal] = useState(false);
  const [currentAction, setCurrentAction] = useState<"LOCK" | "VIEW">("VIEW");
  const [showLockView, setShowLockView] = useState(false);
  const [lockBy, setLockBy] = useState<string | null>(null);

  const updateViewState = (
    action: "LOCK" | "VIEW",
    modal: boolean,
    view: boolean
  ) => {
    setCurrentAction(action);
    setShowModal(modal);
    setShowLockView(view);
  };

  useEffect(() => {
    if (!socket || !socket.connected) return;

    const handleLock = (data: string) => {
      const [receiveKey, lockBy] = data.split("-");
      if (receiveKey !== targetKey) return;
      setLockBy(lockBy);
      showWarning(getLockMessage(lockBy));
      fetchCurrentActionSilent();
    };

    const handleUnlock = (data: string) => {
      const [receiveKey] = data.split("-");
      if (receiveKey !== targetKey) return;
      setLockBy(null);
      fetchCurrentActionSilent();
    };

    socket.on(lockEvent, handleLock);
    socket.on(unlockEvent, handleUnlock);

    return () => {
      socket.off(lockEvent, handleLock);
      socket.off(unlockEvent, handleUnlock);
    };
  }, [socket?.connected, lockEvent, unlockEvent, fetchCurrentActionSilent]);

  return {
    showModal,
    currentAction,
    showLockView,
    setLockBy,
    lockBy,
    currentUserName,
    updateViewState,
    setShowModal,
    setShowLockView,
    setCurrentAction,
  };
};
