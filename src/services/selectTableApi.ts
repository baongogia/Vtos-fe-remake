import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "./search";

// shipCD
export const getVesselName = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/vessel-name${queryString}`);
};
// select by shipCD
export const getVesseDetail = (
  shipCD: string,
  shipYear: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/category/vessel-detail${queryString}&shipCD=${shipCD}&shipYear=${shipYear}`
  );
};
export const getOPR = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);

  return api.get(`/v1/category/customer${queryString}`);
};

//Hãng khai thác by ShipKey
export const getOPRByShipKey = (
  shipKey: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/opr${queryString}&shipKey=${shipKey}`);
};

//Kích thước nội bộ
export const getLocalSZPT = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cntr-sztp-map${queryString}`);
};
// service
export const getService = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/find-lane-cd${queryString}`);
};

// Hãng khai thác
export const getOPRMain = (
  opption: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/find-opr${queryString}&filterBy=${opption}`);
};

//Danh sách quốc gia
export const getCountry = () => {
  return api.get(`/v1/category/nation`);
};

//Danh sách bến
export const getBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/berth${queryString}`);
};

// Mẫ Bến
export const getBerthCD = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/find-berth-cd${queryString}`);
};
// Mẫ Bến
export const getBitCD = (
  berthCD: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/category/find-bitt-cd${queryString}&berthCD=${encodeURIComponent(
      berthCD
    )}`
  );
};
// Hướng (cntr class)
export const getCntrClass = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/class-mode${queryString}`);
};
//Trạng thái container
export const getContainerStatus = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/state-mode${queryString}`);
};
//Trạng thái container
export const getStateMode = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown-statemode${queryString}`);
};

//Trạng thái container - Đảo chuyển tại bãi
export const getStateModeDaoChuyen = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown-statemode${queryString}`);
};

//Load số lệnh - Đảo chuyển tại bãi
export const getRefNo = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown-ref-no${queryString}`);
};

//Cáng xếp
export const getPORTCDTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cang-xep${queryString}`);
};
//Cảng dỡ
export const getPODTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/pod${queryString}`);
};
//Cảng đích
export const getFPODTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/fpod${queryString}`);
};

//Loại hàng hóa
export const getCargoTypeTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/cargo-type${queryString}`);
};
//Phương án  (xài chung với phương án xuất)
export const getModeTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-mode${queryString}`);
};
//Phương án giao nhận (xài chung với phương án ra)
export const getMethodTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-method${queryString}`);
};
//Phương thức giao nhận
export const getDeliveryMethod = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/delivery-method${queryString}`);
};
//Hàng Hóa
export const getCMD = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/commodity${queryString}`);
};
//TLHQ
export const getTLHQTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/tlhq-mode${queryString}`);
};

//Cảng giao nhận
export const getDMGTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/dmg-code?${queryString}`);
};
//Cảng giao nhận pro
export const getTeminal = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/find-terminal-cd${queryString}`);
};
//Quá cảnh ===> Cảng chuyển
export const getTransitMode = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/transit-mode${queryString}`);
};

//Trạng thái Block
export const getBlockBayRowTier = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/block${queryString}`);
};

//Trạng thái Vùng
export const getAreaTable = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/area${queryString}`);
};

//Bay theo Block
export const getBay = (
  block: string,
  sztp: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/category/bay-by-block${queryString}&block=${block}&sztp=${sztp}`
  );
};
//Row theo Block
export const getRow = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/yp-vno${queryString}`);
};

//Tên tàu
export const getVesselNameBerth = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/vessel-name${queryString}`);
};

//Năm tàu theo tàu
export const getVesselYear = (
  shipCD: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/distinct-ship-year${queryString}&shipCD=${shipCD}`);
};

//Chuyến tàu theo tàu + năm
export const getVesselVoy = (
  shipCD: string,
  shipYear: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/om/calling-seq${queryString}&shipCD=${shipCD}&shipYear=${shipYear}`
  );
};

export const getShipKey = (
  shipCD: string,
  shipYear: string,
  shipVoy: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/om/ship-key${queryString}&shipCD=${shipCD}&shipYear=${shipYear}&shipVoy=${shipVoy}`
  );
};

//Năm tàu theo tàu
export const getYearOnShipCD = (
  shipCD: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/year-based-on-ship-cd${queryString}&shipCD=${shipCD}`);
};

// Equipment + máy kéo + xe nâng
export const getEquipment = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/equipment${queryString}`);
};

// Service (Lane)
export const getLane = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/lane${queryString}`);
};

// TODO: update API.
export const getOperation = async (searchFilter: SearchFilter[] = []) => {
  // const queryString = filterQueryString(searchFilter);
  // return api.get(`/v1/category/opr${queryString}`);
  console.log(searchFilter);

  return [];
};
export const getPayer = async (searchFilter: SearchFilter[] = []) => {
  // const queryString = filterQueryString(searchFilter);
  // return api.get(`/v1/category/payer${queryString}`);
  console.log(searchFilter);

  return [];
};
export const getPaymentType = async (searchFilter: SearchFilter[] = []) => {
  // const queryString = filterQueryString(searchFilter);
  // return api.get(`/v1/category/payment-type${queryString}`);
  console.log(searchFilter);

  return [];
};

//get Area
export const getAreaInfor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/distinct-area${queryString}`);
};

//New slectTable

//Chủ hàng
export const getDropdownShipper = (
  searchFilter: SearchFilter[] = [],
  quickSearch?: string
) => {
  const queryString = filterQueryString(searchFilter);

  // Use the quickSearch parameter if provided, otherwise use empty string
  const searchParam = quickSearch ? `&quickSearch=${quickSearch}` : "";

  return api.get(`/v1/om/dropdown-shipper${queryString}${searchParam}`);
};

//Hãng khai thác by ShipKey Mới có điều kiệu laneID
export const getOPRShipKey = (
  shipKey: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-opr${queryString}&shipKey=${shipKey}`);
};

//Cáng xếp ,cảng dỡ, cảng đích by shipKey
export const getPORTTableByShipKey = (
  shipKey: string,
  port: string, //POD, POL, FPOD
  laneType: string, // 1:laneType (Lược khai hàng hóa) 2: laneType (Sơ đồ hầm hàng)
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/om/dropdown-port${queryString}&shipKey=${shipKey}&case=${port}&laneType=${laneType}`
  );
};

//Cảng giao nhận mới
export const getTerminal = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-terminal${queryString}`);
};
//Quá cảnh ===> Cảng chuyển
export const getTransitModeN = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-transit${queryString}`);
};

//Xe kéo
export const getTractor = (equType1: string[]) => {
  const queryParams = equType1
    .map((type) => `equType1=${encodeURIComponent(type)}`)
    .join("&");
  const url = `/v1/category/tractor-by-type?${queryParams}`;
  return fetch(url);
};

//Hàng Hóa
export const getCMDNew = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-commodity${queryString}`);
};
//Phương thức giao nhận mới
export const getDeliveryMethodNew = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-delivery-method${queryString}`);
};

//Loại hàng hóa new
export const getCargoTypeTableNew = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-cargo-type${queryString}`);
};

//Trạng thái all Block neww
export const getBlockAll = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/om/dropdown-block${queryString}`);
};

//Trạng thái Bay by Block neww
export const getBayByBlock = (
  block: string,
  sztp: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/category/bay-by-block${queryString}&block=${block}&sztp=${sztp}`
  );
};
//Trạng thái Row by Block neww
export const getRowByBlock = (
  block: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/row-by-block${queryString}&block=${block}`);
};
//Trạng thái Tier by Block neww
export const getTierByBlock = (
  block: string,
  searchFilter: SearchFilter[] = []
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/category/tier-by-block${queryString}&block=${block}`);
};

//Bay theo ShipCD
export const getBayByShipCD = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tally/cbay${queryString}`);
};

//Row theo ShipCD
export const getRowByShipCD = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tally/crow${queryString}`);
};

//Tier theo ShipCD
export const getTierByShipCD = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/so/tally/ctier${queryString}`);
};

//Nơi trả rỗng
export const getEmptyReturnLocation = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/billing/thu-tuc/lenh-giao-cont-hang/relocation${queryString}`
  );
};

//Chuyển tải
export const getTransshipment = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/billing/thu-tuc/lenh-giao-cont-hang/transit${queryString}`
  );
};

// Operator Type Operator
export const getOperatorDropdown = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/size-type-operator${queryString}`);
};

// Size Type Operator
export const getSizeDropdown = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/size-type-mapping${queryString}`);
};

// Container Booking
export const getBookingContainer = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/billing/thu-tuc/booking/booking-container${queryString}`);
};

export const getMauBieuCuoc = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/tariff-template${queryString}`);
};

//AllJob Type Loại công việc
export const getAllJobType = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/dropdown/all-job-type${queryString}`);
};

// Phương án ràng buộc theo mechanicalType
export const getJobTypeByMechanicalType = (
  searchFilter: SearchFilter[] = [],
  mechanicalType: string
) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(
    `/v1/dropdown/job-type-by-mechanical-type${queryString}&mechanicalType=${mechanicalType}`
  );
};
