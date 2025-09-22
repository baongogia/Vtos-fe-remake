/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getAreaTable,
  getBlockAll,
  getBayByBlock,
  getRowByBlock,
  getTierByBlock,
  getCargoTypeTableNew,
  getCMDNew,
  getDeliveryMethodNew,
  getDropdownShipper,
  getTerminal,
  getTransitModeN,
  getStateMode,
  getModeTable,
  getAllJobType,
  getOperation,
  getPayer,
  getPaymentType,
  getLane,
} from "@/services/selectTableApi";
import { Dispatch, SetStateAction, MutableRefObject } from "react";

// Define options for fetching dropdown data
export interface DropdownFetchOptions {
  owner?: boolean; //Chủ hàng
  cargo?: boolean; // Loại hàng hóa
  method?: boolean; // Phương thức giao nhạn
  block?: boolean;
  bay?: boolean;
  row?: boolean;
  tier?: boolean;
  area?: boolean;
  transit?: boolean; // Phương thức vận chuyển
  terminal?: boolean;
  commodity?: boolean;
  containerStatus?: boolean; // Trạng thái container
  deliveryMode?: boolean; // Phương án
  allJobType?: boolean; // Loại công việc
  operation?: boolean;
  payer?: boolean;
  paymentType?: boolean;
  lane?: boolean;
}

// Define the state setters interface
export interface DropdownStateSetters {
  setOperationOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setPayerOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setPaymentTypeOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >;
  setLaneOptions?: Dispatch<SetStateAction<{ label: string; value: string }[]>>;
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
  setBayOptions?: Dispatch<SetStateAction<{ label: string; value: string }[]>>;
  setRowOptions?: Dispatch<SetStateAction<{ label: string; value: string }[]>>;
  setTierOptions?: Dispatch<SetStateAction<{ label: string; value: string }[]>>;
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
  setDeliveryModeOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >; // Thêm setter cho delivery mode
  setAllJobTypeOptions?: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >; // Thêm setter cho allJobType
}

// Define the result interface
export interface DropdownOptions {
  operationOptions?: { label: string; value: string }[];
  payerOptions?: { label: string; value: string }[];
  paymentTypeOptions?: { label: string; value: string }[];
  laneOptions?: { label: string; value: string }[];
  ownerOptions?: { label: string; value: string }[];
  cargoOptions?: { label: string; value: string }[];
  methodOptions?: { label: string; value: string }[];
  blockOptions?: { label: string; value: string }[];
  bayOptions?: { label: string; value: string }[];
  rowOptions?: { label: string; value: string }[];
  tierOptions?: { label: string; value: string }[];
  areaOptions?: string[];
  transitModeOptions?: { label: string; value: string }[];
  terminalOptions?: { label: string; value: string }[];
  commodityOptions?: { label: string; value: string }[];
  containerStatusOptions?: { label: string; value: string }[]; // Thêm dữ liệu kết quả cho container status
  deliveryModeOptions?: { label: string; value: string }[]; // Thêm dữ liệu kết quả cho delivery mode
  allJobTypeOptions?: { label: string; value: string }[]; // Thêm dữ liệu kết quả cho allJobType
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
    operation: true,
    payer: true,
    paymentType: true,
    lane: true,
    owner: true,
    cargo: true,
    method: true,
    block: true,
    area: true,
    transit: false,
    terminal: false,
    commodity: false,
    containerStatus: false, // Thêm giá trị mặc định cho containerStatus
    deliveryMode: false, // Thêm giá trị mặc định cho deliveryMode
    allJobType: false, // Thêm giá trị mặc định cho allJobType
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

    if (options.bay && stateSetters.setBayOptions) {
      apiCalls.push(getBayByBlock("", ""));
    }

    if (options.row && stateSetters.setRowOptions) {
      apiCalls.push(getRowByBlock(""));
    }

    if (options.tier && stateSetters.setTierOptions) {
      apiCalls.push(getTierByBlock(""));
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

    if (options.deliveryMode && stateSetters.setDeliveryModeOptions) {
      const deliveryModeData = (await getModeTable()).data;
      const deliveryModeOptions = deliveryModeData.data.map((item: any) => ({
        label: item.cjModeName,
        value: item.cjModeCD,
      }));
      const data = {
        data: deliveryModeOptions,
      };
      apiCalls.push(Promise.resolve(data));
    }

    // Thêm phần gọi API cho allJobType
    if (options.allJobType && stateSetters.setAllJobTypeOptions) {
      apiCalls.push((await getAllJobType()).data);
    }

    if (options.operation && stateSetters.setOperationOptions) {
      apiCalls.push(getOperation());
    }
    if (options.payer && stateSetters.setPayerOptions) {
      apiCalls.push(getPayer());
    }
    if (options.paymentType && stateSetters.setPaymentTypeOptions) {
      apiCalls.push(getPaymentType());
    }
    if (options.lane && stateSetters.setLaneOptions) {
      apiCalls.push(getLane());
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

    if (options.bay && stateSetters.setBayOptions) {
      const bayOptions = responses[responseIndex++].data;
      result.bayOptions = bayOptions;
      stateSetters.setBayOptions(bayOptions);
    }

    if (options.row && stateSetters.setRowOptions) {
      const rowOptions = responses[responseIndex++].data;
      result.rowOptions = rowOptions;
      stateSetters.setRowOptions(rowOptions);
    }

    if (options.tier && stateSetters.setTierOptions) {
      const tierOptions = responses[responseIndex++].data;
      result.tierOptions = tierOptions;
      stateSetters.setTierOptions(tierOptions);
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

    // Thêm phần xử lý response cho deliveryMode
    if (options.deliveryMode && stateSetters.setDeliveryModeOptions) {
      const deliveryModeOptions = responses[responseIndex++].data;
      result.deliveryModeOptions = deliveryModeOptions;
      stateSetters.setDeliveryModeOptions(deliveryModeOptions);
    }

    // Thêm phần xử lý response cho allJobType
    if (options.allJobType && stateSetters.setAllJobTypeOptions) {
      const allJobTypeOptions = responses[responseIndex++].data;
      result.allJobTypeOptions = allJobTypeOptions;
      stateSetters.setAllJobTypeOptions(allJobTypeOptions);
    }

    if (options.operation && stateSetters.setOperationOptions) {
      const operationOptions = responses[responseIndex++].data;
      result.operationOptions = operationOptions;
      stateSetters.setOperationOptions(operationOptions);
    }

    if (options.payer && stateSetters.setPayerOptions) {
      const payerOptions = responses[responseIndex++].data;
      result.payerOptions = payerOptions;
      stateSetters.setPayerOptions(payerOptions);
    }

    if (options.lane && stateSetters.setLaneOptions) {
      const laneOptions = responses[responseIndex++].data;
      result.laneOptions = laneOptions;
      stateSetters.setLaneOptions(laneOptions);
    }

    if (options.paymentType && stateSetters.setPaymentTypeOptions) {
      const paymentTypeOptions = responses[responseIndex++].data;
      result.paymentTypeOptions = paymentTypeOptions;
      stateSetters.setPaymentTypeOptions(paymentTypeOptions);
    }

    return result;
  } catch (error) {
    console.error("Error fetching dropdown options:", error);
    throw error;
  }
};
