import axios from "axios";

const BASE = "https://insta-bot-backend-dp60.onrender.com";

export const api = axios.create({ baseURL: BASE + "/api" });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("vx_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("vx_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);
