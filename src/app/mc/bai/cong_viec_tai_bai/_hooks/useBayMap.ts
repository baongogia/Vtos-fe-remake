/* eslint-disable @typescript-eslint/no-explicit-any */
import { showError, showWarning } from "@/hooks/useNotification";
import { ContainerData } from "@/model/containerData";
import { getBayMap } from "@/services/so/api";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import { useCallback, useState } from "react";

export const useBayMap = (gridRef: React.RefObject<any>, mes: any) => {
  const [bayData, setBayData] = useState<any>({});
  const [containerData, setContainerData] = useState<ContainerData[]>([]);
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
        // const resCont = await getSoDoBai(soDoBaiFilter);
        console.log(soDoBaiFilter);

        setContainerData([
          {
            id: "213",
            cntrNo: "AAAU1234567",
            oprCD: "ONE",
            cntrDetailCD: "",
            isoSztp: "20",
            status: "FE",
            vesselInfo: "DEFAULT/2024/001",
            imExVoy: null,
            contCondition: null,
            cBlock: "B10",
            cBay: "13",
            cRow: "03",
            cTier: "1",
            TruckNo: "",
            cmdWeight: "",
            pod: null,
            cntrClassCD: null,
            contCode: null,
            isFromCard: false,
            isTail: false,
          },
        ]);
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
