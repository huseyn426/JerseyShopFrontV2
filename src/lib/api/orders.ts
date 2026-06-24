import apiClient from "./client";
import {
  ApiResponse,
  PagedResponse,
  OrderDto,
  CreateOrderDto,
  OrderStatus,
  PaymentStatus,
  UpdateOrderStatusDto,
  UpdatePaymentStatusDto,
  AdminOrdersUpdateStatusRequest,
  AdminOrdersCancelRequest,
} from "@/types/api.generated";

export interface MyOrdersQueryParams {
  PageNumber?: number;
  PageSize?: number;
}

export interface AdminOrdersQueryParams {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  pageNumber?: number;
  pageSize?: number;
}

export const ordersApi = {
  // ==========================================
  // PUBLIC ENDPOINTS (USER ORDERS)
  // ==========================================

  /**
   * Create a new order
   */
  create: async (dto: CreateOrderDto, idempotencyKey?: string) => {
    const key = idempotencyKey || (typeof window !== "undefined" && window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`);

    const response = await apiClient.post<ApiResponse<OrderDto>>("/Orders", dto, {
      headers: {
        "X-Idempotency-Key": key,
      },
    });
    return response.data;
  },

  /**
   * Fetch authenticated user's orders (paginated)
   * Uses capitalized params: PageNumber, PageSize
   */
  getMyOrders: async (params?: MyOrdersQueryParams) => {
    const response = await apiClient.get<ApiResponse<PagedResponse<OrderDto>>>("/Orders/my", {
      params,
    });
    return response.data;
  },

  /**
   * Fetch a user order by GUID
   */
  getById: async (orderId: string) => {
    const response = await apiClient.get<ApiResponse<OrderDto>>(`/Orders/${orderId}`);
    return response.data;
  },

  /**
   * Fetch user orders by status (paginated)
   */
  getByStatus: async (status: OrderStatus, params?: MyOrdersQueryParams) => {
    const response = await apiClient.get<ApiResponse<PagedResponse<OrderDto>>>(`/Orders/status/${status}`, {
      params,
    });
    return response.data;
  },

  /**
   * Update status of an order (user/public action)
   */
  updateStatus: async (orderId: string, status: OrderStatus) => {
    const body: UpdateOrderStatusDto = { status };
    const response = await apiClient.patch<ApiResponse<OrderDto>>(`/Orders/${orderId}/status`, body);
    return response.data;
  },

  /**
   * Update payment status of an order (user/public action)
   */
  updatePaymentStatus: async (orderId: string, paymentStatus: PaymentStatus) => {
    const body: UpdatePaymentStatusDto = { paymentStatus };
    const response = await apiClient.patch<ApiResponse<OrderDto>>(`/Orders/${orderId}/payment-status`, body);
    return response.data;
  },

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  /**
   * Admin-only fetch all orders (paginated & filtered)
   * Uses lowercase params: status, paymentStatus, pageNumber, pageSize
   */
  adminGetAll: async (params?: AdminOrdersQueryParams) => {
    const response = await apiClient.get<ApiResponse<PagedResponse<OrderDto>>>("/admin/orders", {
      params,
    });
    return response.data;
  },

  /**
   * Admin-only fetch specific order
   */
  adminGetById: async (id: string) => {
    const response = await apiClient.get<ApiResponse<OrderDto>>(`/admin/orders/${id}`);
    return response.data;
  },

  /**
   * Admin-only status modification
   */
  adminUpdateStatus: async (id: string, status: OrderStatus) => {
    const body: AdminOrdersUpdateStatusRequest = { status };
    const response = await apiClient.put<ApiResponse<OrderDto>>(`/admin/orders/${id}/status`, body);
    return response.data;
  },

  /**
   * Admin-only cancel order with reason
   */
  adminCancel: async (id: string, cancellationReason: string | null) => {
    const body: AdminOrdersCancelRequest = { cancellationReason };
    const response = await apiClient.post<ApiResponse<OrderDto>>(`/admin/orders/${id}/cancel`, body);
    return response.data;
  },
};

export default ordersApi;
