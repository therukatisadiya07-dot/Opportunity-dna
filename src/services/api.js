import axios from "axios";
import { getToken, logout } from "../utils/auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  timeout: 8000,
});

// Attach the JWT to every request
api.interceptors.request.use((cfg) => {
  const token = getToken();
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Log out on 401 (but not for the demo token, so mock mode keeps working)
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && getToken() !== "demo-token") {
      logout();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
