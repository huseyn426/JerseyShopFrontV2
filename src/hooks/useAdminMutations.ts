import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import productsApi from "@/lib/api/products";
import categoriesApi from "@/lib/api/categories";
import { CreateProductDto, UpdateProductDto, CreateCategoryDto, UpdateCategoryDto } from "@/types/api.generated";

// Cache keys to invalidate
const PRODUCTS_KEY = ["products"];
const CATEGORIES_KEY = ["categories"];

// ==========================================
// PRODUCT MUTATIONS
// ==========================================

/**
 * Mutation for creating a new product
 */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateProductDto) => productsApi.adminCreate(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Товар успешно создан");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при создании товара");
    },
  });
}

/**
 * Mutation for updating an existing product
 */
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateProductDto }) =>
      productsApi.adminUpdate(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Операция выполнена успешно");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при обновлении товара");
    },
  });
}

/**
 * Mutation for deleting a product
 */
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => productsApi.adminDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Операция выполнена успешно");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при удалении товара");
    },
  });
}

/**
 * Mutation for toggling product visibility
 */
export function useToggleProductVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      productsApi.adminToggleVisibility(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      toast.success("Видимость товара изменена");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при изменении видимости");
    },
  });
}

/**
 * Mutation for updating product variant stock quantity
 */
export function useUpdateProductStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, variantId, newStockQuantity }: { id: string; variantId: string; newStockQuantity: number }) =>
      productsApi.adminUpdateStock(id, variantId, newStockQuantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success("Запас товара обновлен");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при обновлении запасов");
    },
  });
}

// ==========================================
// CATEGORY MUTATIONS
// ==========================================

/**
 * Mutation for creating a category
 */
export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateCategoryDto) => categoriesApi.adminCreate(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
      toast.success("Категория успешно создана");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при создании категории");
    },
  });
}

/**
 * Mutation for updating a category
 */
export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCategoryDto }) =>
      categoriesApi.adminUpdate(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
      toast.success("Категория успешно обновлена");
    },
    onError: (error: any) => {
      toast.error(error.message || "Ошибка при обновлении категории");
    },
  });
}

/**
 * Mutation for deleting a category
 */
export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoriesApi.adminDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
      toast.success("Категория успешно удалена");
    },
    onError: (error: any) => {
      console.error("Delete category failed:", error);
    },
  });
}
