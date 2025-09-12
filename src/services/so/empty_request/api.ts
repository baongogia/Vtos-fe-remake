/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";

const url = "/v1/so";

export const emptyRequestApi = {
  completeEmptyRequest: (data: any) => {
    return api.post(`${url}/empty-request/complete-empty-request`, data);
  },

  getEmptyOrders: () => {
    return api.get(`${url}/empty-request/gate-input`);
  },

  getStackingContainer: (queryString: string) => {
    return api.get(`${url}/empty-request/cont-stacking${queryString}`);
  },
};
