import { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
import { getLocalSZPT, getOPRShipKey, getPORTTableByShipKey } from "@/services/selectTableApi";
import { useSelectData } from "@/hooks/useSelectData";

export const useSelectOptions = () => {
  const t = useTranslations("OMReconcile");
  const [fe] = useState([
    { value: "F", label: "Full" },
    { value: "E", label: "Empty" },
  ]);
  const [hangNoiNgoaiOptions] = useState([
    { value: "L", label: t("domestic") },
    { value: "F", label: t("foreign") },
  ]);
  const [modeOptions] = useState([
    { value: "XTAU", label: t("xtau") },
    { value: "XGTH", label: t("xgth") },
  ]);
  const [oprOptions, setOprOptions] = useState<string[]>([]);
  const [portCDOptions, setPortCDOptions] = useState<string[]>([]);
  const [podOptions, setPodOptions] = useState<string[]>([]);
  const [fPodOptions, setFPodOptions] = useState<string[]>([]);
  const [cntrClassOptions] = useState([
    { value: null, label: "" },
    { value: "3", label: t("export") },
    { value: "5", label: t("exportSo") },
  ]);

  const [localSztpOptions, setLocalSztpOptions] = useState<{ oprCD: string; localSztp: string }[]>([]);
  const {cargoOptions,terminalOptions,deliveryMethodOptions,transitModeOptions} = useSelectData({fetchCargoType:true,fetchDeliveryMethod:true,fetchTransitMode:true,fetchTeminal:true})
  const fetchInitialLocalSztp = useCallback(async () => {
    try {
      const response = await getLocalSZPT();
      setLocalSztpOptions(response.data.data);
    } catch (error) {
      console.error("Error fetching initial localSztp data:", error);
    }
  }, []);

  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string) => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD)
        .map((item) => item.localSztp);
    },
    [localSztpOptions]
  );

  const updateShipRelatedOptions = useCallback(async (shipKey: string) => {
    if (!shipKey) return;
    const oprCd = await getOPRShipKey(shipKey);
    setOprOptions(oprCd.data.data);
    const portCd = await getPORTTableByShipKey(shipKey, "POL", "2");
    setPortCDOptions(portCd.data.data);
    const pod = await getPORTTableByShipKey(shipKey, "POD", "2");
    setPodOptions(pod.data.data);
    const fpod = await getPORTTableByShipKey(shipKey, "FPOD", "2");
    setFPodOptions(fpod.data.data);
  }, []);

  return {
    fe,
    hangNoiNgoaiOptions,
    modeOptions,
    oprOptions,
    portCDOptions,
    podOptions,
    fPodOptions,
    cargoOptions,
    cntrClassOptions,
    deliveryMethodOptions,
    terminalOptions,
    transitModeOptions, 
    localSztpOptions,
    fetchInitialLocalSztp,
    fetchFilteredLocalSZPTOptions,
    updateShipRelatedOptions,
  };
};
