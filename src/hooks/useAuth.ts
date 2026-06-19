import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import usersApi from "@/lib/api/users";
import apiClient from "@/lib/api/client";
import { UserProfileDto } from "@/types/api.generated";
import { useAuthStore } from "@/store/useAuthStore";

interface DecodedToken {
  role?: string | string[];
  exp?: number;
  [key: string]: any;
}

/**
 * Decodes JWT token payload safely on the client side
 */
function decodeJwt(token: string): DecodedToken | null {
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

/**
 * Hook to retrieve and manage user authentication profile
 */
export function useProfile() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["profile"],
    queryFn: () => usersApi.getProfile(),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });

  const { isError, error } = query;

  useEffect(() => {
    if (isError && error) {
      const err = error as any;
      if (err.statusCode === 401) {
        useAuthStore.getState().logout();
      }
    }
  }, [isError, error]);

  const user = query.data?.data || null;

  // Determine if user has admin privileges
  let isAdminUser = false;
  let isDevBypass = false;

  // 1. Check JWT token role claim if token is in localStorage
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = decodeJwt(token);
      if (decoded && decoded.role) {
        const roles = Array.isArray(decoded.role) ? decoded.role : [decoded.role];
        isAdminUser = roles.some((r) => r === "Admin" || r === "Manager");
      }
    }
  }

  // Fallback: If profile fetch succeeded, we can also guess role or email patterns
  if (user && user.email) {
    // If backend returns claims, or check patterns as secondary auth indicator
    if (user.email.includes("admin") || user.email.includes("manager")) {
      isAdminUser = true;
    }
  }

  /**
   * Log out action: calls backend /Auth/logout and clears client tokens
   */
  const logout = async (redirectTo?: string) => {
    try {
      // Delegate to Zustand auth store logout (clears tokens, cookies, React Query, and Cart store)
      await useAuthStore.getState().logout();
    } catch (e) {
      console.error("Backend logout failed:", e);
    } finally {
      queryClient.setQueryData(["profile"], null);
      queryClient.invalidateQueries();
      if (typeof window !== "undefined") {
        window.location.href = redirectTo || "/login";
      }
    }
  };

  return {
    user,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    isAdmin: isAdminUser,
    isDevBypass,
    logout,
    refetch: query.refetch,
  };
}
