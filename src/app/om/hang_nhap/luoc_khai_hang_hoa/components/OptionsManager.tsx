// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { useCallback, useEffect, useRef, useState } from "react";
// import { getLocalSZPT, getDropdownShipper } from "@/services/selectTableApi";
// import { fetchAllDropdownOptions } from "@/utils/client/fetchDropdownOptions";
// import { useSearchWithInfiniteScroll } from "@/hooks/useInfiniteScroll";
// import { useBroadcastChannel } from "@/hooks/useBroadcastChannel";

// interface BoardCastChannelNew {
//   quickSearch: string;
// }

// export const useOptionsManager = () => {
//   const [localSztpOptions, setLocalSztpOptions] = useState<
//     { oprCD: string; localSztp: string }[]
//   >([]);

//   const [fe] = useState([
//     { label: "Full", value: "F" },
//     { label: "Empty", value: "E" },
//   ]);

//   const [hangNoiNgoaiOptions] = useState([
//     { value: "L", label: "Hàng nội địa" },
//     { value: "F", label: "Hàng ngoại" },
//   ]);

//   const [modeOptions] = useState([
//     { value: "NTAU", label: "Chuyến nhập" },
//     { value: "NGTH", label: "Nhập thẳng" },
//   ]);

//   const [cntrClassOptions] = useState([
//     { value: null, label: "" },
//     { value: "1", label: "Nhập khẩu" },
//     { value: "2", label: "Nhập kho ngoại quan" },
//   ]);

//   const [dmgOptions, setTerminalOptions] = useState<
//     { label: string; value: string }[]
//   >([]);

//   const [cargoOptions, setCargoOptions] = useState<
//     { label: string; value: string }[]
//   >([]);

//   const [methodOptions, setMethodOptions] = useState<
//     { label: string; value: string }[]
//   >([]);

//   const [transitMode, setTransitModeOptions] = useState<
//     { label: string; value: string }[]
//   >([]);

//   const [commodity, setCommodityOptions] = useState<
//     { label: string; value: string }[]
//   >([]);

//   const [ownerOptions, setOwnerOptions] = useState<
//     { label: string; value: string }[]
//   >([]);

//   const offsetRef = useRef<number>(0);

//   const boardCastQuickSearch =
//     useBroadcastChannel<BoardCastChannelNew>("quickSearch");

//   // Fetch all dropdown options
//   const fetchAllOptions = useCallback(async () => {
//     try {
//       await fetchAllDropdownOptions(
//         {
//           setOwnerOptions,
//           setCargoOptions,
//           setMethodOptions,
//           setTransitModeOptions,
//           setTerminalOptions,
//           setCommodityOptions,
//         },
//         offsetRef,
//         {
//           owner: true,
//           cargo: true,
//           method: true,
//           transit: true,
//           terminal: true,
//           commodity: true,
//         }
//       );
//     } catch (error) {
//       console.error("Error fetching data:", error);
//     }
//   }, []);

//   // Infinite scroll for owner options
//   const {
//     data: ownerOptionsData,
//     isLoading: isLoadingOwnerOptions,
//     handleScroll: handleOwnerScroll,
//   } = useSearchWithInfiniteScroll<
//     { label: string; value: string },
//     BoardCastChannelNew
//   >({
//     getData: async (offset, searchTerm) => {
//       const searchOwnweFilter: any = [
//         { key: "limit", type: "=", value: 15 },
//         { key: "offset", type: "=", value: offset },
//       ];

//       try {
//         const response = await getDropdownShipper(
//           searchOwnweFilter,
//           searchTerm && searchTerm.trim() !== "" ? searchTerm : undefined
//         );
//         return response.data.data;
//       } catch (error) {
//         console.error("Error fetching owners:", error);
//         return [];
//       }
//     },
//     broadcastChannel: {
//       message: boardCastQuickSearch.message ?? undefined,
//       searchTermExtractor: (message) => {
//         if (message?.quickSearch) {
//           return message.quickSearch;
//         }
//         return undefined;
//       },
//     },
//   });

//   useEffect(() => {
//     if (ownerOptionsData.length > 0) {
//       setOwnerOptions(ownerOptionsData);
//       offsetRef.current = ownerOptionsData.length;
//     }
//   }, [ownerOptionsData]);

//   // Fetch initial local SZTP options
//   useEffect(() => {
//     const fetchInitialLocalSztp = async () => {
//       try {
//         const response = await getLocalSZPT();
//         setLocalSztpOptions(response.data.data);
//       } catch (error) {
//         console.error("Error fetching initial localSztp data:", error);
//       }
//     };

//     fetchAllOptions();
//     fetchInitialLocalSztp();
//   }, [fetchAllOptions]);

//   // Filter local SZTP options by oprCD
//   const fetchFilteredLocalSZPTOptions = useCallback(
//     (oprCD: string) => {
//       if (!oprCD) return [];
//       return localSztpOptions
//         .filter((item) => item.oprCD === oprCD)
//         .map((item) => item.localSztp);
//     },
//     [localSztpOptions]
//   );

//   return {
//     // Static options
//     fe,
//     hangNoiNgoaiOptions,
//     modeOptions,
//     cntrClassOptions,

//     // Dynamic options
//     dmgOptions,
//     cargoOptions,
//     methodOptions,
//     transitMode,
//     commodity,
//     ownerOptions,
//     localSztpOptions,

//     // Loading states
//     isLoadingOwnerOptions,

//     // Handlers
//     handleOwnerScroll,
//     fetchFilteredLocalSZPTOptions,

//     // Setters (if needed externally)
//     setTerminalOptions,
//     setCargoOptions,
//     setMethodOptions,
//     setTransitModeOptions,
//     setCommodityOptions,
//     setOwnerOptions,
//   };
// };
