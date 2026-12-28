import axios from "axios";

const LOCAL_API = "http://localhost:5000/api";
const PRODUCTION_API = "https://energy-sharing-system.onrender.com/api";

const onLocalPage =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);

// Use VITE_API_URL when valid for the current host; fall back safely if a
// localhost URL is present on a deployed site (e.g. Vercel).
export const API_BASE = (() => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && (onLocalPage || !envUrl.includes("localhost"))) {
    return envUrl.replace(/\/+$/, "");
  }
  return onLocalPage ? LOCAL_API : PRODUCTION_API;
})();

export const SOCKET_URL = (() => {
  const envSocket = import.meta.env.VITE_SOCKET_URL;
  if (envSocket && (onLocalPage || !envSocket.includes("localhost"))) {
    return envSocket;
  }
  return API_BASE.replace(/\/api\/?$/, "");
})();

const api = axios.create({ baseURL: API_BASE });

export default api;
