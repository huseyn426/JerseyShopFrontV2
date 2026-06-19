import apiClient from "./client";
import {
  ApiResponse,
  UserProfileDto,
  UpdateProfileDto,
  ChangePasswordDto,
} from "@/types/api.generated";

export const usersApi = {
  /**
   * Fetch details of currently authenticated user
   */
  getProfile: async () => {
    const response = await apiClient.get<ApiResponse<UserProfileDto>>("/Users/profile");
    return response.data;
  },

  /**
   * Update current user profile details
   */
  updateProfile: async (dto: UpdateProfileDto) => {
    const response = await apiClient.put<ApiResponse<any>>("/Users/profile", dto);
    return response.data;
  },

  /**
   * Change password of current user
   */
  changePassword: async (dto: ChangePasswordDto) => {
    const response = await apiClient.put<ApiResponse<any>>("/Users/change-password", dto);
    return response.data;
  },

  /**
   * Admin-only fetch all users
   */
  adminGetAll: async () => {
    const response = await apiClient.get<ApiResponse<Array<{
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      phoneNumber: string;
      role: string;
      createdAt: string;
    }>>>("/admin/users");
    return response.data;
  },

  /**
   * Admin-only change user role
   */
  adminChangeRole: async (userId: string, role: string) => {
    const response = await apiClient.post<ApiResponse<any>>(`/admin/users/${userId}/role`, { role });
    return response.data;
  },
};

export default usersApi;
