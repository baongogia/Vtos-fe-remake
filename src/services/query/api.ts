import api from "@/config/axios";

//load hãng khai thác
export const getOperatorReal = () => {
  return api.get(`/v1/om/opr`);
};
