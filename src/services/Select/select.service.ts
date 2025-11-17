import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";
import { SearchFilter } from "../search";

const url = "/v1";

export const SelectServices = {
  //Loại hàng
  selectCargoType: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`${url}/om/dropdown-cargo-type${queryString}`);
  },
  //Cảng giao nhận mới
  selectTerminal: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-terminal${queryString}`);
  },
  //Quá cảnh ===> Cảng chuyển
  selectTransitMode: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-transit${queryString}`);
  },
  //Phương thức giao nhận mới
  selectDeliveryMethod: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-delivery-method${queryString}`);
  },

  selectCMD: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-commodity${queryString}`);
  },
  selectShipper: (searchFilter: SearchFilter[] = [], quickSearch?: string) => {
    const queryString = filterQueryString(searchFilter);
    const searchParam = quickSearch ? `&quickSearch=${quickSearch}` : "";
    return api.get(`/v1/om/dropdown-shipper${queryString}${searchParam}`);
  },
  selectBlock: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-block${queryString}`);
  },
  selectArea: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/dropdown/area${queryString}`);
  },
  // OM / Xuất sà lan
  selectSoCongVan: (searchFilter: SearchFilter[] = [], shipKey: string) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(
      `/v1/om/dropdown-so-cong-van${queryString}&shipKey=${shipKey}`
    );
  },
  selectBarge: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-barge${queryString}`);
  },
  selectOprManifest: (searchFilter: SearchFilter[] = [], shipKey: string) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(`/v1/om/dropdown-opr${queryString}&shipKey=${shipKey}`);
  },
  //Tình trạng hư hỏng
  selectDmgStatus: (searchFilter: SearchFilter[] = []) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(
      `/v1/category/dmg-code${queryString}&quicksearchCols=gnrlType&quicksearch=DSG`
    );
  },
  //Xe đầu kéo
  selectTruckType: (
    searchFilter: SearchFilter[] = [],
    equipmentType: string
  ) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(
      `/v1/dropdown/equipment${queryString}&equipmentType=${equipmentType}`
    );
  },
};
