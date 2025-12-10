/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { BargeExportItemRaw } from "@/model/mc/sa-lan/xuat-sa-lan/type";
import { filterQueryString } from "@/utils/client/filterQueryString ";

const url = "/v1/mc";

export const BargeExportServices = {
  getBargeExport: (
    searchFilter = [],
    fromDate: string,
    toDate: string,
    shipkey: string,
    delivered: boolean,
    isXuatSaLan: boolean = true
  ) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(
      `${url}/xuat-sa-lan${queryString}&fromDate=${fromDate}&toDate=${toDate}&shipKey=${shipkey}&delivered=${delivered}&isXuatSaLan=${isXuatSaLan}`
    );
  },

  deleteBargeExport: (id: string) => {
    return api.delete(`${url}/export-job-list/${id}`);
  },

  updateBargeExport: (body: BargeExportItemRaw[]) => {
    const payload = { payload: body };
    return api.put(`${url}/xuat-sa-lan`, payload);
  },

  getBargeExportWithJobRotation: (
    searchFilter = [],
    fromDate: string,
    toDate: string,
    shipkey: string
  ) => {
    const queryString = filterQueryString(searchFilter);
    return api.get(
      `${url}/export-job-list${queryString}&fromDate=${fromDate}&toDate=${toDate}&shipKey=${shipkey}`
    );
  },
};
