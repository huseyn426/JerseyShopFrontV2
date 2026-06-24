import axios, { AxiosError } from "axios";
import { ApiResponse, ProblemDetails } from "@/types/api.generated";
import { useAuthStore } from "@/store/useAuthStore";

if (typeof process !== "undefined") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

let BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7084/api/v1";
if (BASE_URL && !BASE_URL.endsWith("/api/v1") && !BASE_URL.endsWith("/api/v1/")) {
  BASE_URL = BASE_URL.replace(/\/$/, "") + "/api/v1";
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const isValidJwt = (token: string | null | undefined): boolean => {
  if (!token) return false;
  if (typeof token !== "string") return false;
  const t = token.trim();
  if (t === "" || t === "null" || t === "undefined" || t === "[object Object]") return false;
  const parts = t.split(".");
  return parts.length === 3;
};

const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  try {
    const token = useAuthStore.getState().token;
    if (isValidJwt(token)) return token ? token.trim() : null;
  } catch (e) {
    console.error("Error reading token from useAuthStore:", e);
  }
  return null;
};

// Request interceptor (useful for debugging or modifying config)
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = getAuthToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      } else if (config.headers) {
        delete config.headers.Authorization;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to format errors standardly
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<ProblemDetails>) => {
    // Standardize error propagation
    if (error.response) {
      const status = error.response.status;
      const requestUrl = error.config?.url || "";
      const isUrlAdmin = requestUrl.includes("/admin");
      const isPathAdmin = typeof window !== "undefined" && window.location.pathname.includes("/admin");
      
      // Auto-logout expired customer token (avoiding loop on login/logout requests)
      if (status === 401 && !isUrlAdmin && !isPathAdmin && !requestUrl.includes("/Auth/login") && !requestUrl.includes("/Auth/logout")) {
        if (typeof window !== "undefined") {
          import("@/store/useAuthStore").then((mod) => {
            mod.useAuthStore.getState().logout().then(() => {
              const locale = window.location.pathname.split("/")[1] || "az";
              window.location.href = `/${locale}/login?expired=true`;
            });
          });
        }
      }

      // If it is an admin request/path, ensure we propagate validation (400) or auth (401/403) errors cleanly 
      // without triggering any automatic logout redirect logic
      if ((status === 400 || status === 401 || status === 403) && (isUrlAdmin || isPathAdmin)) {
        return Promise.reject({
          message: (error.response.data as any)?.message || error.response.data?.detail || error.response.data?.title || error.message,
          statusCode: status,
          details: error.response.data,
          response: error.response,
        });
      }

      // Server returned error (e.g. 400, 401, 403, 404, 422)
      return Promise.reject({
        message: (error.response.data as any)?.message || error.response.data?.detail || error.response.data?.title || error.message,
        statusCode: status,
        details: error.response.data,
        response: error.response,
      });
    } else if (error.request) {
      // Request made but no response (Network error)
      return Promise.reject({
        message: "No response from backend server. Please verify if the API is running.",
        statusCode: 503,
      });
    } else {
      // Something happened in setting up the request
      return Promise.reject({
        message: error.message,
        statusCode: 500,
      });
    }
  }
);

export default apiClient;
