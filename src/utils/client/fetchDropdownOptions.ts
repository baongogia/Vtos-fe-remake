/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getAreaTable,
  getBlockAll,
  getCargoTypeTableNew,
  getCMDNew,
  getDeliveryMethodNew,
  getDropdownShipper,
  getTerminal,
  getTransitModeN,
  getStateMode, // Thêm import này
} from "@/services/selectTableApi";
import { Dispatch, SetStateAction, MutableRefObject } from "react";

// Define options for fetching dropdown data
export interface DropdownFetchOptions {
  owner?: boolean;
  cargo?: boolean;
  method?: boolean;
  block?: boolean;
  area?: boolean;
  transit?: boolean;
  terminal?: boolean;
  commodity?: boolean;
  containerStatus?: boolean; // Thêm tùy chọn cho container status
}

// Define the state setters interface
export interface DropdownStateSetters {
  setOwnerOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setCargoOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setMethodOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setBlockOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setContainerStatusOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >; // Thêm setter cho container status
  setAreaOptions?: Dispatch<SetStateAction<string[]>>;
  setTransitModeOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setTerminalOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setCommodityOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
}

// Define the result interface
export interface DropdownOptions {
  ownerOptions?: { label: string; value: string }[];
  cargoOptions?: { label: string; value: string }[];
  methodOptions?: { label: string; value: string }[];
  blockOptions?: { label: string; value: string }[];
  areaOptions?: string[];
  transitModeOptions?: { label: string; value: string }[];
  terminalOptions?: { label: string; value: string }[];
  commodityOptions?: { label: string; value: string }[];
  containerStatusOptions?: { label: string; value: string }[]; // Thêm dữ liệu kết quả cho container status
}

/**
 * Fetches selected dropdown options data and sets the corresponding state values
 *
 * @param stateSetters Object containing state setters for different dropdown options
 * @param offsetRef Reference to track offset for pagination
 * @param options Options specifying which dropdown data to fetch
 * @returns A promise containing all fetched dropdown options
 */
export const fetchAllDropdownOptions = async (
  stateSetters: DropdownStateSetters,
  offsetRef: MutableRefObject<number>,
  options: DropdownFetchOptions = {
    owner: true,
    cargo: true,
    method: true,
    block: true,
    area: true,
    transit: false,
    terminal: false,
    commodity: false,
    containerStatus: false, // Thêm giá trị mặc định cho containerStatus
  }
): Promise<DropdownOptions> => {
  try {
    const apiCalls: Promise<any>[] = [];
    const result: DropdownOptions = {};

    // Set up search filter for owner options
    const searchOwnerFilter: any = [
      { key: "limit", type: "=", value: 15 },
      { key: "offset", type: "=", value: 0 },
    ];

    // Add API calls based on options and available state setters
    if (options.owner && stateSetters.setOwnerOptions) {
      apiCalls.push(getDropdownShipper(searchOwnerFilter, undefined));
    }

    if (options.cargo && stateSetters.setCargoOptions) {
      apiCalls.push(getCargoTypeTableNew());
    }

    if (options.method && stateSetters.setMethodOptions) {
      apiCalls.push(getDeliveryMethodNew());
    }

    if (options.block && stateSetters.setBlockOptions) {
      apiCalls.push(getBlockAll());
    }

    if (options.area && stateSetters.setAreaOptions) {
      apiCalls.push(getAreaTable());
    }

    if (options.transit && stateSetters.setTransitModeOptions) {
      apiCalls.push(getTransitModeN());
    }

    if (options.terminal && stateSetters.setTerminalOptions) {
      apiCalls.push(getTerminal());
    }

    if (options.commodity && stateSetters.setCommodityOptions) {
      apiCalls.push(getCMDNew());
    }

    // Thêm phần gọi API cho containerStatus
    if (options.containerStatus && stateSetters.setContainerStatusOptions) {
      apiCalls.push((await getStateMode()).data);
    }

    // If no API calls are needed, return empty result
    if (apiCalls.length === 0) {
      return result;
    }

    // Execute all API calls in parallel
    const responses = await Promise.all(apiCalls);

    // Process API responses and update state based on which options were requested
    let responseIndex = 0;

    if (options.owner && stateSetters.setOwnerOptions) {
      const ownerOptions = responses[responseIndex++].data.data;
      result.ownerOptions = ownerOptions;
      stateSetters.setOwnerOptions(ownerOptions);

      // Set initial offset reference after first load
      offsetRef.current = 15;
    }

    if (options.cargo && stateSetters.setCargoOptions) {
      const cargoOptions = responses[responseIndex++].data;
      result.cargoOptions = cargoOptions;
      stateSetters.setCargoOptions(cargoOptions);
    }

    if (options.method && stateSetters.setMethodOptions) {
      const methodOptions = responses[responseIndex++].data;
      result.methodOptions = methodOptions;
      stateSetters.setMethodOptions(methodOptions);
    }

    if (options.block && stateSetters.setBlockOptions) {
      const blockOptions = responses[responseIndex++].data.data;
      result.blockOptions = blockOptions;
      stateSetters.setBlockOptions(blockOptions);
    }

    if (options.area && stateSetters.setAreaOptions) {
      const areaData = responses[responseIndex++].data.data;
      const areaOptions = areaData.map((item: any) => item.area);
      result.areaOptions = areaOptions;
      stateSetters.setAreaOptions(areaOptions);
    }

    if (options.transit && stateSetters.setTransitModeOptions) {
      const transitModeOptions = responses[responseIndex++].data;
      result.transitModeOptions = transitModeOptions;
      stateSetters.setTransitModeOptions(transitModeOptions);
    }

    if (options.terminal && stateSetters.setTerminalOptions) {
      const terminalOptions = responses[responseIndex++].data;
      result.terminalOptions = terminalOptions;
      stateSetters.setTerminalOptions(terminalOptions);
    }

    if (options.commodity && stateSetters.setCommodityOptions) {
      const commodityOptions = responses[responseIndex++].data;
      result.commodityOptions = commodityOptions;
      stateSetters.setCommodityOptions(commodityOptions);
    }

    // Thêm phần xử lý response cho containerStatus
    if (options.containerStatus && stateSetters.setContainerStatusOptions) {
      const containerStatusOptions = responses[responseIndex++].data;
      result.containerStatusOptions = containerStatusOptions;
      stateSetters.setContainerStatusOptions(containerStatusOptions);
    }

    return result;
  } catch (error) {
    console.error("Error fetching dropdown options:", error);
    throw error;
  }
};
