/* eslint-disable @typescript-eslint/no-explicit-any */
import api from "@/config/axios";

const url = "/v1/so/empty-request";

export const emptyRequestApi = {
  completeEmptyRequest: (data: any) => {
    return api.post(`${url}/complete-empty-request`, data);
  },

  getEmptyOrders: () => {
    return api.get(`${url}/gate-input`);
  },

  getStackingContainer: (queryString: string) => {
    return api.get(`${url}/cont-stacking${queryString}`);
  },
};
