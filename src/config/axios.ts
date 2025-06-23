import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_HOST_API,
});

function getCookie(name: string) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return undefined;
}

// Add a request interceptor
api.interceptors.request.use(
  async function (config) {
    // const token = store.getState().auth.accessToken;
    // const refreshToken = store.getState().auth.refreshToken;
    const token = getCookie("token"); // Lấy token từ cookie
    const refreshToken = getCookie("refreshToken"); // Lấy refreshToken từ cookie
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
      const timeLeftInMinutes = Math.floor(timeLeft / 60);
      if (timeLeftInMinutes > 0 && timeLeftInMinutes < 8) {
        try {
          console.log(
            "Token is about to expire in less than 8 minutes. Refreshing token..."
          );

          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_HOST_API}/v1/auth/refresh-token`,
            { refreshToken: refreshToken }
          );
          // store.dispatch(setAuthData(res.data));
          document.cookie = `token=${res.data.accessToken}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
          document.cookie = `refreshToken=${res.data.refreshToken}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
        } catch (error) {
          console.log("Error: " + error);
        }
      }
    }
    config.headers.Authorization = `Bearer ${token}`;
    config.headers["X-Tenant-ID"] = "VNCMY";
    // // Check if it's a GET request and add default params
    // if (config.method?.toUpperCase() === "GET") {
    //   // Only add the default limit if it's not already in the params
    //   if (!config.params?.limit) {
    //     config.params = {
    //       ...config.params,
    //       limit: process.env.NEXT_PUBLIC_LIMIT_QUERY, // Default limit for GET requests
    //     };
    //   }
    // }
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);
export default api;
