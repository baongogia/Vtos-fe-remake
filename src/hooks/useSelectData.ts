/* eslint-disable @typescript-eslint/no-explicit-any */
import { SelectOption } from "@/model/select";
import { SelectServices } from "@/services/Select/select.service";
import { useState, useEffect, useRef } from "react";

type UseSelectDataOptions = {
  fetchCargoType?: boolean;
  fetchTeminal?: boolean;
  fetchTransitMode?: boolean;
  fetchDeliveryMethod?: boolean;
  fetchCMD?: boolean;
  fetchOwner?: boolean;
  fetchBlock?: boolean;
  fetchArea?: boolean;
  fetchDmgStatus?: boolean;
};

export const useSelectData = (options: UseSelectDataOptions = {}) => {
  const defaultOptions = {
    fetchCargoType: false,
    fetchTeminal: false,
    fetchTransitMode: false,
    fetchDeliveryMethod: false,
    fetchCMD: false,
    fetchOwner: false,
    fetchBlock: false,
    fetchArea: false,
    fetchDmgStatus: false,
  };
  const mergedOptions = { ...defaultOptions, ...options };
  const didFetchRef = useRef(false);
  const [cargoOptions, setCargoOptions] = useState<SelectOption[]>([]);
  const [terminalOptions, setTerminalOptions] = useState<SelectOption[]>([]);
  const [ownerOptions, setOwnerOptions] = useState<SelectOption[]>([]);
  const [deliveryMethodOptions, setDeliveryMethodOptions] = useState<
    SelectOption[]
  >([]);
  const [transitModeOptions, setTransitModeOptions] = useState<SelectOption[]>(
    []
  );
  const [commodityOptions, setCommodityOptions] = useState<SelectOption[]>([]);
  const [blockOptions, setBlockOptions] = useState<SelectOption[]>([]);
  const [areaOptions, setAreaOptions] = useState<SelectOption[]>([]);
  //tình trạng hư hỏng
  const [dmgOptions, setDmgOptions] = useState<SelectOption[]>([]);
  useEffect(() => {
    // guard to avoid double-fetch in Strict Mode / development
    if (didFetchRef.current) return;
    didFetchRef.current = true;

    const fetchData = async () => {
      try {
        if (mergedOptions.fetchCargoType !== false) {
          const cargo = await SelectServices.selectCargoType();
          setCargoOptions(cargo.data);
        }
        if (mergedOptions.fetchTeminal !== false) {
          const teminal = await SelectServices.selectTerminal();
          setTerminalOptions(teminal.data);
        }
        if (mergedOptions.fetchTransitMode !== false) {
          const transitMode = await SelectServices.selectTransitMode();
          setTransitModeOptions(transitMode.data);
        }
        if (mergedOptions.fetchDeliveryMethod !== false) {
          const deliveryMethod = await SelectServices.selectDeliveryMethod();
          setDeliveryMethodOptions(deliveryMethod.data);
        }
        if (mergedOptions.fetchCMD !== false) {
          const cmd = await SelectServices.selectCMD();
          setCommodityOptions(cmd.data);
        }
        if (mergedOptions.fetchOwner !== false) {
          const searchOwnerFilter: any = [
            { key: "limit", type: "=", value: 15 },
            { key: "offset", type: "=", value: 0 },
          ];
          const owner = await SelectServices.selectShipper(
            searchOwnerFilter,
            undefined
          );
          setOwnerOptions(owner.data.data);
        }
        if (mergedOptions.fetchBlock !== false) {
          const block = await SelectServices.selectBlock();
          setBlockOptions(block.data.data);
        }
        if (mergedOptions.fetchArea !== false) {
          const area = await SelectServices.selectArea();
          setAreaOptions(area.data.data);
        }
        if (mergedOptions.fetchDmgStatus !== false) {
          const dmgStatus = await SelectServices.selectDmgStatus();
          setDmgOptions(
            dmgStatus.data.data.map((item: any) => ({
              value: item.gnrlCode,
              label: item.gnrlNm,
            }))
          );
        }
      } catch (error) {
        console.log(error);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    cargoOptions,
    terminalOptions,
    deliveryMethodOptions,
    transitModeOptions,
    commodityOptions,
    ownerOptions,
    blockOptions,
    areaOptions,
    dmgOptions,
  };
};
