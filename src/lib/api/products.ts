import apiClient from "./client";
import {
  ApiResponse,
  PagedResponse,
  ProductDetailsDto,
  ProductListDto,
  CreateProductDto,
  UpdateProductDto,
  ProductSize,
  AdminProductsToggleVisibilityRequest,
  AdminProductsUpdateStockRequest,
} from "@/types/api.generated";

export interface ProductQueryParams {
  Search?: string;
  CategoryId?: string;
  Size?: ProductSize;
  Team?: string;
  League?: string;
  MinPrice?: number;
  MaxPrice?: number;
  SortBy?: string;
  SortDescending?: boolean;
  PageNumber?: number;
  PageSize?: number;
}

export interface AdminProductQueryParams {
  search?: string;
  categoryId?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export const productsApi = {
  // ==========================================
  // PUBLIC ENDPOINTS
  // ==========================================

  /**
   * Fetch all active products (paginated & filtered)
   * Uses casing exactly mirroring backend: Search, CategoryId, etc.
   */
  getAll: async (params?: ProductQueryParams) => {
    const response = await apiClient.get<ApiResponse<PagedResponse<ProductListDto>>>("/products", { params });
    return response.data;
  },

  /**
   * Fetch product details by GUID
   */
  getById: async (id: string) => {
    const response = await apiClient.get<ApiResponse<ProductDetailsDto>>(`/products/${id}`);
    return response.data;
  },

  /**
   * Fetch product details by unique slug
   */
  getBySlug: async (slug: string) => {
    const response = await apiClient.get<ApiResponse<ProductDetailsDto>>(`/products/slug/${slug}`);
    return response.data;
  },

  /**
   * Fetch featured products (limit count)
   */
  getFeatured: async (count: number = 8) => {
    const response = await apiClient.get<ApiResponse<ProductListDto[]>>("/products/featured", {
      params: { count },
    });
    return response.data;
  },

  /**
   * Fetch discounted products
   */
  getDiscounted: async (params?: { PageNumber?: number; PageSize?: number }) => {
    const response = await apiClient.get<ApiResponse<PagedResponse<ProductListDto>>>("/products/discounted", {
      params,
    });
    return response.data;
  },

  /**
   * Public create endpoint (if authenticated)
   */
  create: async (dto: CreateProductDto) => {
    const response = await apiClient.post<ApiResponse<ProductDetailsDto>>("/products", dto);
    return response.data;
  },

  /**
   * Public update endpoint
   */
  update: async (id: string, dto: UpdateProductDto) => {
    const response = await apiClient.put<ApiResponse<ProductDetailsDto>>(`/products/${id}`, dto);
    return response.data;
  },

  /**
   * Public delete endpoint
   */
  delete: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<any>>(`/products/${id}`);
    return response.data;
  },

  /**
   * Upload multiple images for a product
   */
  uploadImages: async (id: string, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    const response = await apiClient.post<ApiResponse<string[]>>(`/products/${id}/images`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  /**
   * Admin-only fetch (returns in-depth details, deleted, and inactive products)
   */
  adminGetAll: async (params?: AdminProductQueryParams) => {
    const response = await apiClient.get<ApiResponse<PagedResponse<ProductDetailsDto>>>("/admin/products", {
      params,
    });
    return response.data;
  },

  /**
   * Admin-only create
   */
  adminCreate: async (dto: CreateProductDto) => {
    const response = await apiClient.post<ApiResponse<ProductDetailsDto>>("/admin/products", dto);
    return response.data;
  },

  /**
   * Admin-only update
   */
  adminUpdate: async (id: string, dto: UpdateProductDto) => {
    const response = await apiClient.put<ApiResponse<ProductDetailsDto>>(`/admin/products/${id}`, dto);
    return response.data;
  },

  /**
   * Admin-only delete
   */
  adminDelete: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<any>>(`/admin/products/${id}`);
    return response.data;
  },

  /**
   * Toggle visibility (isActive status)
   */
  adminToggleVisibility: async (id: string, isActive: boolean) => {
    const body: AdminProductsToggleVisibilityRequest = { isActive };
    const response = await apiClient.put<ApiResponse<ProductDetailsDto>>(`/admin/products/${id}/visibility`, body);
    return response.data;
  },

  /**
   * Update stock quantity for a variant
   */
  adminUpdateStock: async (id: string, variantId: string, newStockQuantity: number) => {
    const body: AdminProductsUpdateStockRequest = { variantId, newStockQuantity };
    const response = await apiClient.put<ApiResponse<ProductDetailsDto>>(`/admin/products/${id}/stock`, body);
    return response.data;
  },
};

export default productsApi;
