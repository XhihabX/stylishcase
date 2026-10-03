import axios from "axios";
import { ADMIN_TOKEN_KEY } from "@/lib/auth-keys";
import { getApiBaseUrl, PRODUCTION_API_URL } from "./baseUrl";

export const adminClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

adminClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname.endsWith(".local");

    if (!isLocal) {
      // Dynamic origin resolver: ensure live production domains always call their own backend (/api/v1)
      config.baseURL = `${window.location.origin}/api/v1`;
    } else if (process.env.NEXT_PUBLIC_API_URL) {
      config.baseURL = process.env.NEXT_PUBLIC_API_URL;
    } else {
      config.baseURL = "http://localhost:8000/api/v1";
    }

    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      delete config.headers["Content-Type"];
      config.timeout = 120000;
    }
  }
  return config;
});

adminClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const is401 = error.response?.status === 401;

    // Only force redirect to login if the auth check endpoint explicitly fails with 401
    const isAuthEndpoint = error.config?.url?.includes('/auth/me') || error.config?.url?.includes('/admin/login');

    if (is401 && isAuthEndpoint && typeof window !== "undefined") {
      if (window.location.pathname.includes("/adminportal") && !window.location.pathname.includes("/login")) {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem("uics_admin_user");
        window.location.href = "/adminportal/superadmin/login/";
      }
    }

    return Promise.reject(error);
  }
);
