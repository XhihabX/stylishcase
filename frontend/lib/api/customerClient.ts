import axios from "axios";
import { CUSTOMER_TOKEN_KEY } from "@/lib/auth-keys";
import { getApiBaseUrl, PRODUCTION_API_URL } from "./baseUrl";

export const customerClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

customerClient.interceptors.request.use((config) => {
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

    const token = localStorage.getItem(CUSTOMER_TOKEN_KEY);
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

customerClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const is401 = error.response?.status === 401;
    const isLoginOrRegister =
      error.config?.url?.includes("/storefront/login") ||
      error.config?.url?.includes("/storefront/register");

    if (is401 && !isLoginOrRegister && typeof window !== "undefined") {
      if (localStorage.getItem(CUSTOMER_TOKEN_KEY)) {
        localStorage.removeItem(CUSTOMER_TOKEN_KEY);
        localStorage.removeItem("customer_user");
        window.dispatchEvent(new Event("customer-auth-change"));
        if (window.location.pathname.startsWith("/account")) {
          window.location.href = "/login/";
        }
      }
    }

    return Promise.reject(error);
  }
);
