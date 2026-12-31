import axios from "axios";

// In production (deployed to Vercel), the backend lives on its own separate
// URL, set via the VITE_API_URL environment variable at build time.
// In local development, we keep auto-detecting the current hostname (this is
// what makes testing from your phone over WiFi work without any changes).
// Stray text, spaces or a trailing slash in the configured value are dropped.
const configuredUrl = (import.meta.env.VITE_API_URL || "").trim().split(/\s/)[0].replace(/\/+$/, "");
export const API_BASE_URL = configuredUrl || `http://${window.location.hostname}:5000`;

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the server restarted on a new database, the saved session no longer exists:
// drop it and reload once, which opens the area again
api.interceptors.response.use(undefined, (error) => {
  const isSessionCheck = error.config?.url === "/api/auth/me";
  if (error.response?.status === 401 && !isSessionCheck && sessionStorage.getItem("token")) {
    const lastReload = Number(sessionStorage.getItem("sessionReloadAt")) || 0;
    if (Date.now() - lastReload > 30000) {
      sessionStorage.setItem("sessionReloadAt", String(Date.now()));
      sessionStorage.removeItem("token");
      window.location.reload();
    }
  }
  return Promise.reject(error);
});

export default api;