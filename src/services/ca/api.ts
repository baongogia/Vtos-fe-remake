import api from "@/config/axios";
import { Customerr } from "@/model/ca/danh_muc_chung/customer";

export const getCustomer = () => {
  return api.get("/v1/category/customer");
};

export const addCustomer = (data: Customerr) => {
  return api.post("/v1/category/customer", data);
};
// export const getDoctor = (limit: number) => {
//   return api.get(`get-doctor/${limit}`);
// };

// export const fetchDoctor = (choose: string) => {
//   return api.get(`get-all-doctor/${choose}`);
// };
// export const createMarkdown = (data) => {
//   return api.post("markdown", data);
// };
// export const getDoctorDetail = (id: number) => {
//   return api.get(`get-doctor-detail/${id}`);
// };
