/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from "react";
import { dtoYardJob } from "@/model/mc/bai/yardJob";
import { showSuccess } from "@/hooks/useNotification";
import type { Socket } from "socket.io-client";
import {
  normalizeToArray,
  filterTruthy,
  extractIdsSet,
  filterIncomingYardJobs,
  resolveContainerNumbers,
  formatInsertMessage,
  formatCompleteMessage,
  formatCancelMessage,
} from "./useYardJobSocketUtils";

type MaybeSocket = Socket | null | undefined;

export default function useYardJobSocket(
  socket: MaybeSocket,
  rowData: dtoYardJob[],
  setRowData: React.Dispatch<React.SetStateAction<dtoYardJob[]>>
) {
  useEffect(() => {
    if (!socket) return;

    // Accept payload as single object or array
    const handleYardJobUpdate = (data: unknown) => {
      console.log("INSERT_YARDJOB", data);
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);

      // Filter incoming yard jobs first
      const incoming = filterIncomingYardJobs(truthy);
      if (incoming.length === 0) return;

      // Augment each incoming item with a `new: "New"` field
      const augmentedIncoming = incoming.map((i: any) => ({
        ...i,
        new: "New",
      }));

      setRowData((prevRowData) => {
        const incomingIds = new Set(augmentedIncoming.map((i: any) => i.id));
        const filteredPrev = prevRowData.filter((r) => !incomingIds.has(r.id));
        return [...augmentedIncoming, ...filteredPrev];
      });

      try {
        showSuccess(formatInsertMessage(augmentedIncoming));
      } catch (err) {
        console.error("Notification error for INSERT_YARDJOB", err);
      }
    };

    const handleYardJobComleteUpdate = (data: unknown) => {
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);

      const idsToRemove = extractIdsSet(truthy);
      setRowData((prevRowData) =>
        prevRowData.filter((row) => !idsToRemove.has(row.id))
      );

      try {
        const cntrNos = resolveContainerNumbers(truthy, rowData);
        showSuccess(formatCompleteMessage(cntrNos, idsToRemove));
      } catch (err) {
        console.error("Notification error for COMPLETE_YARDJOB", err);
      }
    };
    const handleYardJobCancelJob = (data: unknown) => {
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

    socket.on("INSERT_YARDJOB", handleYardJobUpdate);
    socket.on("COMPLETE_YARDJOB", handleYardJobComleteUpdate);
    socket.on("CANCEL_YARDJOB", handleYardJobCancelJob);
    return () => {
      socket.off("INSERT_YARDJOB", handleYardJobUpdate);
      socket.off("COMPLETE_YARDJOB", handleYardJobComleteUpdate);
      socket.off("CANCEL_YARDJOB", handleYardJobCancelJob);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, socket?.connected, rowData, setRowData]);
}
