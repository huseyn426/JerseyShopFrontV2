import apiClient from "./client";
import { ApiResponse, DashboardDto } from "@/types/api.generated";

export const dashboardApi = {
  getStats: async () => {
    const response = await apiClient.get<ApiResponse<DashboardDto>>("/admin/analytics/dashboard");
    return response.data;
  },
};

export default dashboardApi;
