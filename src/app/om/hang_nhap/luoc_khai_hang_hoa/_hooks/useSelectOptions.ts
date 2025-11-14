/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { useTranslations } from "next-intl";
import { getLocalSZPT } from "@/services/selectTableApi";
import { useSelectData } from "@/hooks/useSelectData";
import { SelectOption } from "@/model/select";

interface LocalSztpItem {
  oprCD: string;
  localSztp: string;
}

interface UseSelectOptionsReturn {
  // Static options
  modeOptions: SelectOption[];
  cntrClassOptions: SelectOption[];

  // Dynamic options from useSelectData
  cargoOptions: SelectOption[];
  commodityOptions: SelectOption[];
  deliveryMethodOptions: SelectOption[];
  ownerOptions: SelectOption[];
  terminalOptions: SelectOption[];
  transitModeOptions: SelectOption[];

  // Local SZTP options
  localSztpOptions: LocalSztpItem[];
  rowOptions: Record<number, string[]>;
  setRowOptions: React.Dispatch<React.SetStateAction<Record<number, string[]>>>;

  // Actions
  fetchFilteredLocalSZPTOptions: (oprCD: string) => string[];
  loadRowOptions: (rowData: any[]) => void;
}

export const useSelectOptions = (): UseSelectOptionsReturn => {
  const t = useTranslations("ProductManifest");

  // Static options
  const [modeOptions] = useState<SelectOption[]>([
    { value: "NTAU", label: t("inboundVoyage") },
    { value: "NGTH", label: t("directImport") },
  ]);

  const [cntrClassOptions] = useState<SelectOption[]>([
    { value: null as any, label: "" },
    { value: "1", label: t("import") },
    { value: "2", label: t("importStorage") },
  ]);

  // Dynamic options from global hook
  const {
    cargoOptions,
    commodityOptions,
    deliveryMethodOptions,
    ownerOptions,
    terminalOptions,
    transitModeOptions,
  } = useSelectData({
    fetchCargoType: true,
    fetchCMD: true,
    fetchDeliveryMethod: true,
    fetchOwner: true,
    fetchTeminal: true,
    fetchTransitMode: true,
  });

  // Local SZTP state
  const [localSztpOptions, setLocalSztpOptions] = useState<LocalSztpItem[]>([]);
  const [rowOptions, setRowOptions] = useState<Record<number, string[]>>({});

  /**
   * Fetch local SZTP options based on operator code
   */
  const fetchFilteredLocalSZPTOptions = useCallback(
    (oprCD: string): string[] => {
      if (!oprCD) return [];
      return localSztpOptions
        .filter((item) => item.oprCD === oprCD)
        .map((item) => item.localSztp);
    },
    [localSztpOptions]
  );

  /**
   * Load row-specific options based on row data
   */
  const loadRowOptions = useCallback(
    (rowData: any[]) => {
      const newRowOptions: Record<number, string[]> = {};

      for (let i = 0; i < rowData.length; i++) {
        const row = rowData[i];
        if (row.oprCD) {
          // Filter locally based on loaded data
          const options = fetchFilteredLocalSZPTOptions(row.oprCD);
          newRowOptions[i] = options;
        } else {
          newRowOptions[i] = [];
        }
      }

      setRowOptions(newRowOptions);
    },
    [fetchFilteredLocalSZPTOptions]
  );

  /**
   * Fetch all local SZTP options on mount
   */
  useEffect(() => {
    const fetchLocalSZTP = async () => {
      try {
        const response = await getLocalSZPT();
        const data = response.data?.data || [];
        setLocalSztpOptions(data);
      } catch (error) {
        console.error("Error fetching local SZTP:", error);
      }
    };

    fetchLocalSZTP();
  }, []);

  return {
    // Static options
    modeOptions,
    cntrClassOptions,

    // Dynamic options
    cargoOptions,
    commodityOptions,
    deliveryMethodOptions,
    ownerOptions,
    terminalOptions,
    transitModeOptions,

    // Local SZTP
    localSztpOptions,
    rowOptions,

    // Actions
    fetchFilteredLocalSZPTOptions,
    loadRowOptions,
    setRowOptions,
  };
};
