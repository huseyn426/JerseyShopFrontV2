import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";
import { ApiResponse, CartItemDto } from "@/types/api.generated";

/**
 * Hook to retrieve user shopping cart details
 */
export function useCart() {
  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<CartItemDto[]>>("/Cart");
      return response.data;
    },
    retry: false,
    staleTime: 10 * 1000, // 10 seconds stale
  });
}

export default useCart;
