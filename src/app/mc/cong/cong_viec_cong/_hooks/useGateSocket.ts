/* eslint-disable @typescript-eslint/no-explicit-any */
import { showSuccess } from "@/hooks/useNotification";
import { useEffect } from "react";
import type { Socket } from "socket.io-client";
import { dtoGate } from "../types";
import {
  extractIdsSet,
  filterTruthy,
  formatCancelMessage,
  normalizeToArray,
  resolveContainerNumbers,
} from "./useGateSocketUtils";

type MaybeSocket = Socket | null | undefined;

export default function useGateJobSocket(
  socket: MaybeSocket,
  rowData: dtoGate[],
  setRowData: React.Dispatch<React.SetStateAction<dtoGate[]>>
) {
  useEffect(() => {
    if (!socket) return;
    const handleGateCancelJob = (data: unknown) => {
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);

      const idsToRemove = extractIdsSet(truthy);
      setRowData((prevRowData) =>
        prevRowData.filter((row) => !idsToRemove.has(row.id))
      );

      try {
        const cntrNos = resolveContainerNumbers(truthy, rowData);
        showSuccess(formatCancelMessage(cntrNos, idsToRemove));
      } catch (err) {
        console.error("Notification error for COMPLETE_YARDJOB", err);
      }
    };

    socket.on("DELETE_GATE", handleGateCancelJob);
    return () => {
      socket.off("DELETE_GATE", handleGateCancelJob);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, socket?.connected, rowData, setRowData]);
}
