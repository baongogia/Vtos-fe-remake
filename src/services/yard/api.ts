import api from "@/config/axios";
import { filterQueryString } from "./../../utils/client/filterQueryString ";
import { SearchFilter } from "./../search";

export interface ColorSetting {
  code: string;
  type: string;
  id: string;
  bgColor: string;
  foreColor: string;
  description: string | null;
  staffCd: string | null;
}

export const getColorByType = (type: string) => {
  return api.get(`/v1/yardPlanning/color-setting-based-on-type`, {
    params: { type },
  });
};

export const getColor = (searchFilter: SearchFilter[] = []) => {
  const queryString = filterQueryString(searchFilter);
  return api.get(`/v1/yardPlanning/color-setting?${queryString}`);
};

export const createColorSetting = (data: ColorSetting) => {
  return api.post("/v1/yardPlanning/color-setting", data);
};

export const updateColorSetting = (id: string, data: ColorSetting) => {
  return api.put(`/v1/yardPlanning/color-setting/${id}`, data);
};

export const addColorSetting = (data: ColorSetting) => {
  return api.post(`/v1/yardPlanning/color-setting`, data);
};

export const deleteColorSetting = (id: string) => {
  return api.delete(`/v1/yardPlanning/color-setting/${id}`);
};

export const getSelectVessel = () => {
  return api.get(`/v1/yardPlanning/select-vessel`);
};

// Dinh nghia thiet bi
export const getEquipment = (equType1: string) => {
  let url = `/v1/yardPlanning/equipment-define`;
  if (equType1) {
    url += `?equType1=${equType1}`;
  }
  return api.get(url);
};
