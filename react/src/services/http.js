import axios from "axios";

//const baseURL = process.env.REACT_APP_API_URL || "http://localhost:3000";
const baseURL = process.env.REACT_APP_API_URL || "https://ai-catboat.onrender.com";
const http = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});

let getAuthContext = () => null;
export const bindAuthContext = (getter) => {
  getAuthContext = getter;
};

http.interceptors.request.use((config) => {
  const auth = getAuthContext();
  const token = auth?.accessToken || localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    if (!originalRequest) return Promise.reject(error);

    if (error?.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const auth = getAuthContext();
      if (auth?.refreshAccessToken) {
        const newToken = await auth.refreshAccessToken();
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return http(originalRequest);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default http;
