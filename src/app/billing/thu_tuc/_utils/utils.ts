/* eslint-disable @typescript-eslint/no-explicit-any */
import { ContainerData } from "@/model/billing/containerData";
import { PayerData } from "@/model/billing/payerData";

export const getPayerType = (selectedPayer: PayerData | null): string => {
  if (!selectedPayer) return "";
  if (selectedPayer.isOwner) return "CNS";
  if (selectedPayer.isAgency) return "SHA";
  if (selectedPayer.isOpr) return "SHP";
  if (selectedPayer.isLogis) return "FWD";
  if (selectedPayer.isTrans) return "TRK";
  if (selectedPayer.isOther) return "DIF";
  return "";
};
// ...existing code...

export const calculateCountBySize = (
  listCont: any[],
  stackingMap: { [key: string]: number }
): { [key: string]: number } => {
  const countBySize: { [key: string]: number } = {};

  if (listCont && Array.isArray(listCont)) {
    listCont.forEach((cont: any) => {
      const size = cont.localSztp || cont.LocalSZPT;
      if (!size) return;
      if (countBySize[size]) {
        countBySize[size] += 1;
      } else {
        countBySize[size] = 1;
      }
    });
  }

  // Cộng thêm số lượng stacking đã có cho từng loại kích cỡ
  Object.keys(stackingMap).forEach((size) => {
    if (countBySize[size]) {
      countBySize[size] += stackingMap[size];
    } else {
      countBySize[size] = stackingMap[size];
    }
  });

  return countBySize;
};

export const updateContainerListDataWithServices = (
  containerListData: ContainerData[],
  feeContainerMapping: Record<string, string[]>,
  options?: Record<string, any>
): ContainerData[] => {
  // Tạo mapping ngược: từ containerId -> feeIds
  const containerToFeesMapping: Record<string, string[]> = {};
  Object.entries(feeContainerMapping).forEach(([feeId, containerIds]) => {
    containerIds.forEach((containerId) => {
      if (!containerToFeesMapping[containerId]) {
        containerToFeesMapping[containerId] = [];
      }
      containerToFeesMapping[containerId].push(feeId);
    });
  });

  // Thêm thông tin attachedServices vào containerListData
  const updatedContainerListData = containerListData.map((container) => {
    const containerId = container.unitKey || container.cntrNo;
    const attachedServices = (containerToFeesMapping[containerId] || []).map(
      (srvId) => ({
        srvMoreId: srvId,
      })
    );
    return {
      ...container,
      ...options,
      vgm: container.vgm ? 1 : 0,
      oldStackingAmount: container.stackingAmount || 0,
      shipKey: container.shipKey || "STORE",
      laneID: container.laneID || "*",
      attachedServices,
    };
  });

  return updatedContainerListData;
};
