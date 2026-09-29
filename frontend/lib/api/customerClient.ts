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
    // Dynamic guard: ensure baseURL points directly to production backend if running on a live domain
    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (
      !isLocal &&
      config.baseURL &&
      (config.baseURL.includes("localhost") ||
        config.baseURL.includes("127.0.0.1") ||
        config.baseURL.includes("yourdomain.com"))
    ) {
      config.baseURL = PRODUCTION_API_URL;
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
    return Promise.reject(error);
  }
);
