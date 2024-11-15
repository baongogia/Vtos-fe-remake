import api from "@/config/axios";

//load hãng khai thác
export const getOperatorReal = () => {
  return api.get(`/v1/om/opr`);
};

//load loại container
export const getContainerType = () => {
  return api.get(`/v1/om/type-cont`);
};

//load cảng đích
export const getFpod = () => {
  return api.get(`/v1/om/fpod`);
};

//load số booking
export const getBookingNo = () => {
  return api.get(`/v1/om/emp-book`);
};

//load cảng dỡ
export const getPod = () => {
  return api.get(`/v1/om/pod`);
};
