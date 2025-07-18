"use client";
import { useSelector } from "react-redux";
import { selectAuthLogin } from "@/lib/store/slices/loginSlice";
import LockView from "..";
import { LockInfoBanner } from "./LockInfoBar";

interface Props {
  lockBy: string;
  mode: "VIEW" | "LOCK";
  onChangeMode: (mode: "VIEW" | "LOCK") => void;
  targetName: string;
}

export default function LockViewWrapper({
  lockBy,
  mode,
  onChangeMode,
  targetName,
}: Props) {
  const currentUser = useSelector(selectAuthLogin);
  const currentUsername = currentUser?.userProfile?.userName;

  const isLocked = !!lockBy;
  const isLockedBy = lockBy === currentUsername;

  if (!isLocked || isLockedBy) {
    return <LockView mode={mode} onChangeMode={onChangeMode} />;
  }

  return <LockInfoBanner targetName={targetName} username={lockBy} />;
}
