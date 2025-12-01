/* eslint-disable @typescript-eslint/no-explicit-any */
import { Modal } from "antd";
import { useEffect } from "react";
import type { Socket } from "socket.io-client";
import { dtoCraneJob } from "../types";
import {
  extractIdsSet,
  filterTruthy,
  formatCompleteMessage,
  normalizeToArray,
  resolveContainerNumbers,
} from "./useShipJobSocketUtils";
import { showSuccess } from "@/hooks/useNotification";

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
    // const handleShipJobCancelJob = (data: unknown) => {
    //   const items = normalizeToArray(data);
    //   const truthy = filterTruthy(items);
    //   if (truthy.length === 0) return;

    //   const incomingShipKey = (truthy[0] as any)?.shipKey;
    //   if (
    //     typeof incomingShipKey === "undefined" ||
    //     String(incomingShipKey) !== String(shipKey)
    //   ) {
    //     return;
    //   }

    //   const idsToRemove = extractIdsSet(truthy);
    //   setRowData((prevRowData) =>
    //     prevRowData.filter((row) => !idsToRemove.has(row.id))
    //   );

    //   try {
    //     const cntrNos = resolveContainerNumbers(truthy, rowData);
    //     showSuccess(formatCancelMessage(cntrNos, idsToRemove));
    //   } catch (err) {
    //     console.error("Notification error for COMPLETE_ShipJob", err);
    //   }
    // };

    socket.on("BEGIN_QUAYJOB", handleBeginShipJob);
    socket.on("CANCEL_QUAYJOB", handleBeginShipJob);
    socket.on("COMPLETE_QUAYJOB", handleShipJobComleteUpdate);
    return () => {
      socket.off("BEGIN_QUAYJOB", handleBeginShipJob);
      socket.off("CANCEL_QUAYJOB", handleBeginShipJob);
      socket.off("COMPLETE_QUAYJOB", handleBeginShipJob);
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
