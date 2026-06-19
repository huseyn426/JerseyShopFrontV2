import { useQuery } from "@tanstack/react-query";
import productsApi, { ProductQueryParams, AdminProductQueryParams } from "@/lib/api/products";

// Query keys structure
export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params?: ProductQueryParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  slugs: () => [...productKeys.all, "slug"] as const,
  slug: (slug: string) => [...productKeys.slugs(), slug] as const,
  featured: (count: number) => [...productKeys.all, "featured", count] as const,
  discounted: (params?: { PageNumber?: number; PageSize?: number }) =>
    [...productKeys.all, "discounted", params] as const,
};

/**
 * Hook to get paginated and filtered product lists
 */
export function useProducts(params?: ProductQueryParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsApi.getAll(params),
  });
}

/**
 * Hook to get product details by ID
 */
export function useProductDetails(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productsApi.getById(id),
    enabled: !!id, // Only run query if id is truthy
  });
}

/**
 * Hook to get product details by unique slug
 */
export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: productKeys.slug(slug),
    queryFn: () => productsApi.getBySlug(slug),
    enabled: !!slug, // Only run query if slug is truthy
  });
}

/**
 * Hook to get featured products
 */
export function useFeaturedProducts(count: number = 8) {
  return useQuery({
    queryKey: productKeys.featured(count),
    queryFn: () => productsApi.getFeatured(count),
  });
}

/**
 * Hook to get discounted products
 */
export function useDiscountedProducts(params?: { PageNumber?: number; PageSize?: number }) {
  return useQuery({
    queryKey: productKeys.discounted(params),
    queryFn: () => productsApi.getDiscounted(params),
  });
}

/**
 * Hook to get all products for admin (includes inactive/deleted ones)
 */
export function useAdminProducts(params?: AdminProductQueryParams) {
  return useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () => productsApi.adminGetAll(params),
  });
}
