/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  FormValuesAdjust,
  FormValuesChange,
} from "@/app/mc/tau/cong_viec_cau_tau/types";
import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";

const baseUrl = "/v1/mc";

export const ShipJobServices = {
  // cong viec cong
  getCVCT: (searchFilter = []) => {
    const queryString = filterQueryString(searchFilter);
    const url = `${baseUrl}/cong-viec-cau-tau${queryString}`;
    return api.get(url);
  },
  cancelShipJob: (data: string[]) => {
    return api.delete(`${baseUrl}/huy-cong-viec-cau-tau`, { data });
  },
  deleteCraneJob: (data: string[]) => {
    return api.delete(`${baseUrl}/cong-viec-cau-tau`, { data });
  },
  adjustCraneJob: (data: FormValuesAdjust) => {
    return api.put(
      `${baseUrl}/dieu-chinh-cong-viec/${data.id}/${data.isChangeAll}/${data.shipKey}`,
      data
    );
  },
  changeCranJob: (data: FormValuesChange) => {
    const payload = {
      cMaLoaiPT1: data.cMaLoaiPT1New,
    };
    return api.put(`${baseUrl}/dieu-chinh-cong-viec${data.id}`, payload);
  },
  startShipJob: (data: FormValuesAdjust[]) => {
    return api.post(`${baseUrl}/bat-dau-cong-viec-cau-tau`, { payload: data });
  },

  completeShipJob: (data: FormValuesAdjust[]) => {
    return api.post(`${baseUrl}/hoan-tat-cong-viec-cau-tau`, {
      payload: data,
    });
  },
};
