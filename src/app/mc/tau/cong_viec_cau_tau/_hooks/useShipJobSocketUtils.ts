/* eslint-disable @typescript-eslint/no-explicit-any */

import { dtoCraneJob } from "../types";

export const normalizeToArray = (data: unknown): unknown[] =>
  Array.isArray(data) ? data : [data];

export const filterTruthy = (items: unknown[]): unknown[] =>
  items.filter(Boolean as any) as unknown[];

export const extractIdsSet = (items: unknown[]): Set<unknown> => {
  const set = new Set<unknown>();
  items.forEach((d) => {
    if (d && typeof d === "object" && "id" in (d as any)) {
      set.add((d as any).id);
    } else {
      set.add(d);
    }
  });
  return set;
};

export const filterIncomingShipJobs = (items: unknown[]): dtoCraneJob[] =>
  items.filter((i) => i && typeof i === "object") as unknown[] as dtoCraneJob[];

export const resolveContainerNumbers = (
  items: unknown[],
  rowData: dtoCraneJob[]
): string[] => {
  const getCntrNoForItem = (itm: unknown): string | undefined => {
    if (itm === null || itm === undefined) return undefined;
    if (typeof itm === "object") {
      const asObj = itm as any;
      if (asObj.cntrNo) return asObj.cntrNo;
      if (asObj.id !== undefined) {
        const found = rowData.find((r) => String(r.id) === String(asObj.id));
        return found?.cntrNo ?? String(asObj.id);
      }
      return undefined;
    }
    // primitive id
    const found = rowData.find((r) => String(r.id) === String(itm));
    return found?.cntrNo ?? String(itm as any);
  };

  return items.map(getCntrNoForItem).filter(Boolean) as string[];
};

export const formatInsertMessage = (incoming: dtoCraneJob[]): string => {
  if (incoming.length === 1) {
    const first = incoming[0] as any;
    return `Công việc mới: ${first?.cntrNo ?? first?.id ?? "(không rõ)"}`;
  }
  return `Đã thêm ${incoming.length} công việc cẩu tàu`;
};

export const formatCompleteMessage = (
  cntrNos: string[],
  idsToRemove: Set<unknown>
): string => {
  if (cntrNos.length === 1) return `Đã hoàn tất container: ${cntrNos[0]}`;
  if (cntrNos.length > 1)
    return `Đã hoàn tất các container: ${cntrNos.join(", ")}`;

  const removedCount = idsToRemove.size;
  if (removedCount === 1) {
    const first = Array.from(idsToRemove)[0];
    return `Đã hoàn tất container: ${first}`;
  }
  return `Đã hoàn tất ${removedCount} công việc cẩu tàu`;
};

export const formatCancelMessage = (
  cntrNos: string[],
  idsToRemove: Set<unknown>
): string => {
  if (cntrNos.length === 1) return `Đã hủy công việc container: ${cntrNos[0]}`;
  if (cntrNos.length > 1)
    return `Đã hủy công việc các container: ${cntrNos.join(", ")}`;

  const removedCount = idsToRemove.size;
  if (removedCount === 1) {
    const first = Array.from(idsToRemove)[0];
    return `Đã hủy công việc container: ${first}`;
  }
  return `Đã hủy công việc ${removedCount} công việc cẩu tàu`;
};
