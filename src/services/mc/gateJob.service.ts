/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";
import { filterQueryString } from "@/utils/client/filterQueryString ";

const baseUrl = "/v1/mc/cong-viec-cong";

export const GateJobServices = {
  // cong viec cong
  getGateJob: (
    searchFilter = [],
    eirNo?: string,
    cntrNo?: string,
    cGateJob?: string
  ) => {
    const queryString = filterQueryString(searchFilter);
    const params = new URLSearchParams(queryString);
    if (eirNo) params.append("eirNo", eirNo);
    if (cntrNo) params.append("cntrNo", cntrNo);
    if (cGateJob) params.append("cGateJob", cGateJob);
    const url = `${baseUrl}?${params.toString()}`;
    return api.get(url);
  },
  cancelGateJob: (data: string[]) => {
    return api.delete(`${baseUrl}`, { data });
  },
};
