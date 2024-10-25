import api from "@/config/axios";
import { Customerr } from "@/model/ca/danh_muc_chung/customer";
const limit = "limit=5000";
export const getCustomer = () => {
  return api.get(`/v1/category/customer?${limit}`);
};

export const addCustomer = (data: Customerr) => {
  return api.post("/v1/category/customer", data);
};
export const updateCustomer = (id: string, data: Customerr) => {
  return api.put(`/v1/category/customer/${id}`, data);
};

export const deteleCustomer = (id: string) => {
  return api.delete(`/v1/category/customer/${id}`);
};
// export const createMarkdown = (data) => {
//   return api.post("markdown", data);
// };
// export const getDoctorDetail = (id: number) => {
//   return api.get(`get-doctor-detail/${id}`);
// };
