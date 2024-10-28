import api from "@/config/axios";
import { dtoDeliveryMethod } from "@/model/ca/container/deliveryMethod";
import { dtoMethodDelivery } from "@/model/ca/container/method";
import { dtoWeightCategory } from "@/model/ca/container/weightCategory";
import { dtoChassis } from "@/model/ca/danh_muc_chung/chassis";
import { dtoCustomer } from "@/model/ca/danh_muc_chung/customer";
import { dtoTerminals } from "@/model/ca/danh_muc_chung/terminals";
const limit = "limit=5000";
//Khách hàng
export const getCustomer = () => {
  return api.get(`/v1/category/customer?${limit}`);
};

export const addCustomer = (data: dtoCustomer) => {
  return api.post("/v1/category/customer", data);
};
export const updateCustomer = (id: string, data: dtoCustomer) => {
  return api.put(`/v1/category/customer/${id}`, data);
};

export const deteleCustomer = (id: string) => {
  return api.delete(`/v1/category/customer/${id}`);
};

//Chassis
export const getChassis = () => {
  return api.get(`/v1/category/chs-wgt?${limit}`);
};

export const addChassis = (data: dtoChassis) => {
  return api.post("/v1/category/chs-wgt", data);
};
export const updateChassis = (id: string, data: dtoChassis) => {
  return api.put(`/v1/category/chs-wgt/${id}`, data);
};

export const deteleChassis = (id: string) => {
  return api.delete(`/v1/category/chs-wgt/${id}`);
};

//Phương án
export const getMethodDelivery = () => {
  return api.get(`/v1/category/delivery-mode?${limit}`);
};

export const addMethodDelivery = (data: dtoMethodDelivery) => {
  return api.post("/v1/category/delivery-mode", data);
};
export const updateMethodDelivery = (id: string, data: dtoMethodDelivery) => {
  return api.put(`/v1/category/delivery-mode/${id}`, data);
};

export const deteleMethodDelivery = (id: string) => {
  return api.delete(`/v1/category/delivery-mode/${id}`);
};

//Cảng
export const getTerminal = () => {
  return api.get(`/v1/category/terminal?${limit}`);
};

export const addTerminal = (data: dtoTerminals) => {
  return api.post("/v1/category/terminal", data);
};
export const updateTerminal = (id: string, data: dtoTerminals) => {
  return api.put(`/v1/category/terminal/${id}`, data);
};

export const deteleTerminal = (id: string) => {
  return api.delete(`/v1/category/terminal/${id}`);
};

//Phương tiện
export const getWeightCategory = () => {
  return api.get(`/v1/category/weight-category?${limit}`);
};

export const addWeightCategory = (data: dtoWeightCategory) => {
  return api.post("/v1/category/weight-category", data);
};
export const updateWeightCategory = (id: string, data: dtoWeightCategory) => {
  return api.put(`/v1/category/weight-category/${id}`, data);
};

export const deteleWeightCategory = (id: string) => {
  return api.delete(`/v1/category/weight-category/${id}`);
};
//Phương thức
export const getDeliveryMethod = () => {
  return api.get(`/v1/category/delivery-method?${limit}`);
};

export const addDeliveryMethod = (data: dtoDeliveryMethod) => {
  return api.post("/v1/category/delivery-method", data);
};
export const updateDeliveryMethod = (id: string, data: dtoDeliveryMethod) => {
  return api.put(`/v1/category/delivery-method/${id}`, data);
};

export const deteleDeliveryMethod = (id: string) => {
  return api.delete(`/v1/category/delivery-method/${id}`);
};
