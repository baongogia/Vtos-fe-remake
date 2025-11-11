/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from "react";
import { showError, showWarning } from "@/hooks/useNotification";
import { getBayMap } from "@/services/so/api";
import { getSoDoBai } from "@/services/mc/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";

export const useBayMap = (gridRef: React.RefObject<any>, mes: any) => {
  const [bayData, setBayData] = useState<any>({});
  const [containerData, setContainerData] = useState<any[]>([]);
  const [showBayMap, setShowBayMap] = useState(false);

  const handleShowBayMap = useCallback(async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (selectedRows && selectedRows.length > 0) {
      const cBlock = selectedRows[0].cBlock || "";
      const cBay = selectedRows[0].cBay || "";
      try {
        // BayMap
        const bayMapFilter = [
          { key: "block", type: FilterOperationType.IContains, value: cBlock },
        ];
        if (cBay) {
          bayMapFilter.push({
            key: "bay",
            type: FilterOperationType.IContains,
            value: cBay,
          });
        }
        const res = await getBayMap(bayMapFilter);
        setBayData(res.data);

        // Sơ đồ bãi
        const soDoBaiFilter = [
          {
            key: "cBlock",
            type: FilterOperationType.IContains,
            value: cBlock,
          },
        ];
        if (cBay) {
          soDoBaiFilter.push({
            key: "cBay",
            type: FilterOperationType.IContains,
            value: cBay,
          });
        }
        const resCont = await getSoDoBai(soDoBaiFilter);
        setContainerData(resCont.data.data);
      } catch (error: any) {
        showError(error.response.data);
      }
      setShowBayMap(true);
    } else {
      showWarning(mes("warning.noRowsSelect"));
    }
  }, [gridRef, mes]);

  const handleCloseBayMap = useCallback(() => {
    setShowBayMap(false);
  }, []);

  return {
    bayData,
    containerData,
    showBayMap,
    handleShowBayMap,
    handleCloseBayMap,
  };
};
