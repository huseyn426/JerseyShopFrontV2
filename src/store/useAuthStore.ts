"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useState, useEffect } from "react";
import apiClient from "@/lib/api/client";
import { queryClient } from "@/components/providers";
import { ApiResponse, AuthResponseDto, LoginDto, RegisterDto } from "@/types/api.generated";
import { useCartStore } from "@/store/useCartStore";
import Cookies from "js-cookie";

export interface AuthUser {
  id: string;
  email: string;
  role: "user" | "admin";
  firstName?: string;
  lastName?: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  token: string | null;
  login: (credentials: LoginDto) => Promise<AuthResponseDto>;
  register: (dto: RegisterDto) => Promise<AuthResponseDto>;
  logout: () => Promise<void>;
  silentRefresh: () => Promise<void>;
}

function decodeJwt(token: string): any {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

let refreshTimeoutId: any = null;

const scheduleRefresh = (refreshFn: () => void, delayMs: number) => {
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
  }
  refreshTimeoutId = setTimeout(refreshFn, delayMs);
};

const clearRefreshSchedule = () => {
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }
};

const getRefreshDelay = (token: string): number => {
  try {
    const decoded = decodeJwt(token);
    if (decoded && decoded.exp) {
      const expMs = decoded.exp * 1000;
      const nowMs = Date.now();
      // Refresh 1 minute (60,000 ms) before expiration
      const delay = expMs - nowMs - 60000;
      return delay > 0 ? delay : 10000;
    }
  } catch (e) {
    //
  }
  return 14 * 60 * 1000;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      token: null,

      login: async (credentials: LoginDto) => {
        const response = await apiClient.post<ApiResponse<AuthResponseDto>>("/Auth/login", credentials);
        const authData = response.data.data;

        // Clear client cache upon login
        queryClient.clear();

        const decoded = decodeJwt(authData.token || "");
        let role: "user" | "admin" = "user";
        if (decoded && decoded.role) {
          const roles = Array.isArray(decoded.role) ? decoded.role : [decoded.role];
          const isAdmin = roles.some((r: string) => r === "Admin" || r === "Manager");
          if (isAdmin) role = "admin";
        } else if (authData.email?.toLowerCase().includes("admin") || authData.email?.toLowerCase().includes("manager")) {
          role = "admin";
        }

        set({
          user: {
            id: authData.userId || "",
            email: authData.email || "",
            role: role,
            firstName: authData.firstName || "",
            lastName: authData.lastName || "",
          },
          isAuthenticated: true,
          token: authData.token || null,
        });

        // Schedule silent refresh
        const delay = getRefreshDelay(authData.token || "");
        scheduleRefresh(() => {
          useAuthStore.getState().silentRefresh();
        }, delay);

        return authData;
      },

      register: async (dto: RegisterDto) => {
        const response = await apiClient.post<ApiResponse<AuthResponseDto>>("/Auth/register", dto);
        const authData = response.data.data;

        // Clear client cache upon registration
        queryClient.clear();

        const decoded = decodeJwt(authData.token || "");
        let role: "user" | "admin" = "user";
        if (decoded && decoded.role) {
          const roles = Array.isArray(decoded.role) ? decoded.role : [decoded.role];
          const isAdmin = roles.some((r: string) => r === "Admin" || r === "Manager");
          if (isAdmin) role = "admin";
        } else if (authData.email?.toLowerCase().includes("admin") || authData.email?.toLowerCase().includes("manager")) {
          role = "admin";
        }

        set({
          user: {
            id: authData.userId || "",
            email: authData.email || "",
            role: role,
            firstName: authData.firstName || "",
            lastName: authData.lastName || "",
          },
          isAuthenticated: true,
          token: authData.token || null,
        });

        // Schedule silent refresh
        const delay = getRefreshDelay(authData.token || "");
        scheduleRefresh(() => {
          useAuthStore.getState().silentRefresh();
        }, delay);

        return authData;
      },

      logout: async () => {
        try {
          await apiClient.post("/Auth/logout");
        } catch (e) {
          console.error("Backend logout failed:", e);
        } finally {
          if (typeof window !== "undefined") {
            localStorage.removeItem("admin_bypass");
          }
          
          // Clear query client cache on logout
          queryClient.clear();

          // Clear cart store on logout
          useCartStore.getState().clearCart();
          
          // Clear refresh schedule
          clearRefreshSchedule();

          set({
            user: null,
            isAuthenticated: false,
            token: null,
          });
        }
      },

      silentRefresh: async () => {
        try {
          const response = await apiClient.post<ApiResponse<AuthResponseDto>>("/Auth/refresh-token", { token: "" });
          const authData = response.data.data;

          const decoded = decodeJwt(authData.token || "");
          let role: "user" | "admin" = "user";
          if (decoded && decoded.role) {
            const roles = Array.isArray(decoded.role) ? decoded.role : [decoded.role];
            const isAdmin = roles.some((r: string) => r === "Admin" || r === "Manager");
            if (isAdmin) role = "admin";
          } else if (authData.email?.toLowerCase().includes("admin") || authData.email?.toLowerCase().includes("manager")) {
            role = "admin";
          }

          set({
            user: {
              id: authData.userId || "",
              email: authData.email || "",
              role: role,
              firstName: authData.firstName || "",
              lastName: authData.lastName || "",
            },
            isAuthenticated: true,
            token: authData.token || null,
          });

          // Schedule next silent refresh
          const delay = getRefreshDelay(authData.token || "");
          scheduleRefresh(() => {
            useAuthStore.getState().silentRefresh();
          }, delay);
        } catch (e) {
          console.error("Silent refresh failed:", e);
          
          // Clear query client cache on logout
          queryClient.clear();

          // Clear cart store on logout
          useCartStore.getState().clearCart();
          
          // Clear refresh schedule
          clearRefreshSchedule();

          set({
            user: null,
            isAuthenticated: false,
            token: null,
          });
        }
      },
    }),
    {
      name: "jerseyshop-auth-storage",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? localStorage : undefined) as any),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

/**
 * Custom SSR safe wrapper hook to query auth states from Zustand.
 */
export function useAuth() {
  const store = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return {
    user: mounted ? store.user : null,
    isAuthenticated: mounted ? store.isAuthenticated : false,
    login: store.login,
    register: store.register,
    logout: store.logout,
  };
}
