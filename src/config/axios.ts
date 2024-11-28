import { store } from "@/lib/store";
import { setAuthData } from "@/lib/store/slices/loginSlice";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_HOST_API,
});

// Add a request interceptor
api.interceptors.request.use(
  async function (config) {
    const token = store.getState().auth.accessToken;
    const refreshToken = store.getState().auth.refreshToken;
    //chạy trước khi call api
    // const token = localStorage.getItem("token");
    //set token cho api
    if (token) {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(window.atob(base64));
      const currentDate = Math.floor(Date.now() / 1000);
      const expDate = payload.exp;
      const timeLeft = expDate - currentDate;
      if (timeLeft > 0 && timeLeft < 8) {
        try {
          const res = await axios.post("/v1/auth/refresh-token", refreshToken);
          store.dispatch(setAuthData(res.data));
        } catch (error) {
          console.log("Error: " + error);
        }
      }
    }
    config.headers.Authorization = `Bearer ${token}`;
    config.headers["X-Tenant-ID"] = "ITC";
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);
export default api;
