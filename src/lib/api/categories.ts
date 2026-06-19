import apiClient from "./client";
import {
  ApiResponse,
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from "@/types/api.generated";

export const categoriesApi = {
  // ==========================================
  // PUBLIC ENDPOINTS
  // ==========================================

  /**
   * Fetch all active categories
   */
  getAll: async () => {
    const response = await apiClient.get<ApiResponse<CategoryDto[]>>("/Categories");
    return response.data;
  },

  /**
   * Fetch details of a single category by GUID
   */
  getById: async (id: string) => {
    const response = await apiClient.get<ApiResponse<CategoryDto>>(`/Categories/${id}`);
    return response.data;
  },

  /**
   * Fetch category by slug
   */
  getBySlug: async (slug: string) => {
    const response = await apiClient.get<ApiResponse<CategoryDto>>(`/Categories/slug/${slug}`);
    return response.data;
  },

  /**
   * Public category create
   */
  create: async (dto: CreateCategoryDto) => {
    const response = await apiClient.post<ApiResponse<CategoryDto>>("/Categories", dto);
    return response.data;
  },

  /**
   * Public category update
   */
  update: async (id: string, dto: UpdateCategoryDto) => {
    const response = await apiClient.put<ApiResponse<CategoryDto>>(`/Categories/${id}`, dto);
    return response.data;
  },

  /**
   * Public category delete
   */
  delete: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<any>>(`/Categories/${id}`);
    return response.data;
  },

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  /**
   * Admin-only create category
   */
  adminCreate: async (dto: CreateCategoryDto) => {
    const response = await apiClient.post<ApiResponse<CategoryDto>>("/admin/categories", dto);
    return response.data;
  },

  /**
   * Admin-only update category
   */
  adminUpdate: async (id: string, dto: UpdateCategoryDto) => {
    const response = await apiClient.put<ApiResponse<CategoryDto>>(`/admin/categories/${id}`, dto);
    return response.data;
  },

  /**
   * Admin-only delete category
   */
  adminDelete: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<any>>(`/admin/categories/${id}`);
    return response.data;
  },
};

export default categoriesApi;
