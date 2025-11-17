/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from "react";
import { Modal } from "antd";
import { showSuccess } from "@/hooks/useNotification";
import type { Socket } from "socket.io-client";
import {
  normalizeToArray,
  filterTruthy,
  extractIdsSet,
  filterIncomingShipJobs,
  resolveContainerNumbers,
  formatInsertMessage,
  formatCompleteMessage,
  formatCancelMessage,
} from "./useShipJobSocketUtils";
import { dtoCraneJob } from "../types";

type MaybeSocket = Socket | null | undefined;

export default function useShipJobSocket(
  socket: MaybeSocket,
  rowData: dtoCraneJob[],
  setRowData: React.Dispatch<React.SetStateAction<dtoCraneJob[]>>,
  shipKey: string,
  changedRows: Partial<dtoCraneJob>[] = [],
  setChangedRows?: React.Dispatch<React.SetStateAction<Partial<dtoCraneJob>[]>>
) {
  useEffect(() => {
    if (!socket) return;

    const handleBeginShipJob = (data: unknown) => {
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);
      if (truthy.length === 0) return;

      const incomingShipKey = (truthy[0] as any)?.shipKey;
      if (
        typeof incomingShipKey === "undefined" ||
        String(incomingShipKey) !== String(shipKey)
      ) {
        return;
      }

      // Separate incoming into conflicts (ids present in changedRows) and non-conflicts
      const incomingById = new Map<string, any>();
      truthy.forEach((it: any) => {
        if (it && it.id) incomingById.set(String(it.id), it);
      });

      const conflictItems = truthy.filter((it: any) =>
        Boolean(it && it.id && changedRows.some((cr) => cr.id === it.id))
      );

      const nonConflictItems = truthy.filter((it: any) =>
        Boolean(it && it.id && !changedRows.some((cr) => cr.id === it.id))
      );

      // Update rows for non-conflicting incoming items
      if (nonConflictItems.length > 0) {
        const idsToUpdate = new Set(nonConflictItems.map((i: any) => i.id));
        setRowData((prevRowData) =>
          prevRowData.map((r) =>
            idsToUpdate.has(r.id)
              ? { ...r, ...(incomingById.get(String(r.id)) || {}) }
              : r
          )
        );
      }

      // For conflicts, show a single confirmation and, if accepted,
      // merge incoming data into matching changedRows entries and update rowData.
      if (conflictItems.length > 0 && setChangedRows) {
        const content =
          "Phát hiện " +
          conflictItems.length +
          " xung đột" +
          "\n\nTrong danh sách chỉnh sửa của bạn đã tồn tại thay đổi cục bộ.\nBạn có muốn dùng dữ liệu mới từ server để ghi đè các bản chỉnh sửa này không?";

        Modal.confirm({
          title: "Cập nhật mới cho công việc đã chỉnh sửa",
          content,
          okText: "Ghi đè tất cả",
          cancelText: "Giữ thay đổi cục bộ",
          onOk: () => {
            const incomingById = new Map<string, any>();
            conflictItems.forEach((it: any) => {
              if (it && it.id) incomingById.set(String(it.id), it);
            });

            // Merge incoming data into changedRows for matching ids
            setChangedRows((prev) => {
              if (!prev || prev.length === 0) return prev;
              return prev.map((cr) => {
                const incoming =
                  cr && cr.id ? incomingById.get(String(cr.id)) : undefined;
                return incoming ? { ...cr, ...incoming } : cr;
              });
            });

            // Also update the main row data so UI reflects incoming immediately
            setRowData((prevRowData) =>
              prevRowData.map((r) => {
                const inc = incomingById.get(String(r.id));
                return inc ? { ...r, ...inc } : r;
              })
            );
          },
          onCancel: () => {
            // Do nothing: keep local changes (changedRows) as-is
          },
        });
      }
    };

    // Accept payload as single object or array
    const handleShipJobUpdate = (data: dtoCraneJob[]) => {
      console.log("INSERT_YARDJOB", data);
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);
      if (truthy.length === 0) return;

      const incomingShipKey = (truthy[0] as any)?.shipKey;
      if (
        typeof incomingShipKey === "undefined" ||
        String(incomingShipKey) !== String(shipKey)
      ) {
        return;
      }

      // Filter incoming yard jobs first
      const incoming = filterIncomingShipJobs(truthy);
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

    const handleShipJobComleteUpdate = (data: unknown) => {
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);
      if (truthy.length === 0) return;

      const incomingShipKey = (truthy[0] as any)?.shipKey;
      if (
        typeof incomingShipKey === "undefined" ||
        String(incomingShipKey) !== String(shipKey)
      ) {
        return;
      }

      const idsToRemove = extractIdsSet(truthy);
      setRowData((prevRowData) =>
        prevRowData.filter((row) => !idsToRemove.has(row.id))
      );

      try {
        const cntrNos = resolveContainerNumbers(truthy, rowData);
        showSuccess(formatCompleteMessage(cntrNos, idsToRemove));
      } catch (err) {
        console.error("Notification error for COMPLETE_ShipJob", err);
      }
    };
    const handleShipJobCancelJob = (data: unknown) => {
      const items = normalizeToArray(data);
      const truthy = filterTruthy(items);
      if (truthy.length === 0) return;

      const incomingShipKey = (truthy[0] as any)?.shipKey;
      if (
        typeof incomingShipKey === "undefined" ||
        String(incomingShipKey) !== String(shipKey)
      ) {
        return;
      }

      const idsToRemove = extractIdsSet(truthy);
      setRowData((prevRowData) =>
        prevRowData.filter((row) => !idsToRemove.has(row.id))
      );

      try {
        const cntrNos = resolveContainerNumbers(truthy, rowData);
        showSuccess(formatCancelMessage(cntrNos, idsToRemove));
      } catch (err) {
        console.error("Notification error for COMPLETE_ShipJob", err);
      }
    };

    socket.on("INSERT_YARDJOB", handleShipJobUpdate);
    socket.on("BEGIN_QUAYJOB", handleBeginShipJob);
    socket.on("COMPLETE_ShipJob", handleShipJobComleteUpdate);
    socket.on("CANCEL_ShipJob", handleShipJobCancelJob);
    return () => {
      socket.off("INSERT_YARDJOB", handleShipJobUpdate);
      socket.off("BEGIN_QUAYJOB", handleBeginShipJob);
      socket.off("COMPLETE_ShipJob", handleShipJobComleteUpdate);
      socket.off("CANCEL_ShipJob", handleShipJobCancelJob);
    };
    // include changedRows and setChangedRows in deps so hook can respond to edits if needed
  }, [
    socket,
    socket?.connected,
    rowData,
    setRowData,
    changedRows,
    setChangedRows,
    shipKey,
  ]);
}
