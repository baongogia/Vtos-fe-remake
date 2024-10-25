import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_HOST_API,
});
// Add a request interceptor
api.interceptors.request.use(
  function (config) {
    //chạy trước khi call api
    // const token = localStorage.getItem("token");
    //set token cho api
    // config.headers.Authorization = `Bearer ${token}`;
    config.headers["X-Tenant-ID"] = "ITC";
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);
export default api;
