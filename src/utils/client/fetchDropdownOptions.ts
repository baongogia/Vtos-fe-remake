/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getAreaTable,
  getBlockAll,
  getCargoTypeTableNew,
  getDeliveryMethodNew,
  getDropdownShipper,
} from "@/services/selectTableApi";
import { Dispatch, SetStateAction, MutableRefObject } from "react";

interface DropdownOptions {
  ownerOptions: { label: string; value: string }[];
  cargoOptions: { label: string; value: string }[];
  methodOptions: { label: string; value: string }[];
  blockOptions: { label: string; value: string }[];
  areaOptions: string[];
}

/**
 * Fetches all dropdown options data and sets the state values
 *
 * @param setOwnerOptions State setter for owner options
 * @param setCargoOptions State setter for cargo options
 * @param setMethodOptions State setter for method options
 * @param setBlockOptions State setter for block options
 * @param setAreaOptions State setter for area options
 * @param offsetRef Reference to track offset for pagination
 * @returns A promise containing all fetched dropdown options
 */
export const fetchAllDropdownOptions = async (
  setOwnerOptions: Dispatch<SetStateAction<{ label: string; value: string }[]>>,
  setCargoOptions: Dispatch<SetStateAction<{ label: string; value: string }[]>>,
  setMethodOptions: Dispatch<
    SetStateAction<{ label: string; value: string }[]>
  >,
  setBlockOptions: Dispatch<SetStateAction<{ label: string; value: string }[]>>,
  setAreaOptions: Dispatch<SetStateAction<string[]>>,
  offsetRef: MutableRefObject<number>
): Promise<DropdownOptions> => {
  try {
    // Set up search filter for owner options
    const searchOwnerFilter: any = [
      {
        key: "limit",
        type: "=",
        value: 15, // Add limit parameter with desired value
      },
      {
        key: "offset",
        type: "=",
        value: 0, // Initial offset is always 0
      },
    ];

    // Fetch all data in parallel
    const [ownerResponse, cargoType, method, cBlock, cArea] = await Promise.all(
      [
        getDropdownShipper(searchOwnerFilter, undefined),
        getCargoTypeTableNew(),
        getDeliveryMethodNew(),
        getBlockAll(),
        getAreaTable(),
      ]
    );

    // Extract the data
    const ownerOptions = ownerResponse.data.data;
    const cargoOptions = cargoType.data;
    const methodOptions = method.data;
    const blockOptions = cBlock.data.data;
    const areaOptions = cArea.data.data.map((item: any) => item.area);

    // Set state values
    setOwnerOptions(ownerOptions);
    setCargoOptions(cargoOptions);
    setMethodOptions(methodOptions);
    setBlockOptions(blockOptions);
    setAreaOptions(areaOptions);

    // Set initial offset reference after first load
    offsetRef.current = 15;

    // Return all options
    return {
      ownerOptions,
      cargoOptions,
      methodOptions,
      blockOptions,
      areaOptions,
    };
  } catch (error) {
    console.error("Error fetching dropdown options:", error);
    throw error;
  }
};
