"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useState, useEffect, useMemo } from "react";
import { CartItemDto, ProductListDto, ProductSize, ProductVariantDto } from "@/types/api.generated";

// Map size labels to ProductSize enum values
const sizeMap: Record<string, ProductSize> = {
  "S": ProductSize.S,
  "M": ProductSize.M,
  "L": ProductSize.L,
  "XL": ProductSize.XL,
  "XXL": ProductSize.XXL,
  "XXXL": ProductSize.XXXL,
};

interface CartState {
  items: CartItemDto[];
  addItem: (product: ProductListDto, size: string, variant: ProductVariantDto) => void;
  removeItem: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      
      addItem: (product, size, variant) => {
        set((state) => {
          const sizeEnum = sizeMap[size] ?? ProductSize.M;
          
          // Check if item already exists with same productId and size
          const existingItemIndex = state.items.findIndex(
            (item) => item.product.id === product.id && item.productVariant.size === sizeEnum
          );

          const updatedItems = [...state.items];

          if (existingItemIndex > -1) {
            const existingItem = updatedItems[existingItemIndex];
            const newQuantity = Math.min(existingItem.quantity + 1, variant.stockQuantity);
            
            updatedItems[existingItemIndex] = {
              ...existingItem,
              productVariant: variant,
              quantity: newQuantity,
              totalPrice: existingItem.unitPrice * newQuantity,
            };
          } else {
            // Construct a CartItemDto strictly matching types/api.generated.ts
            const unitPrice = product.lowestVariantPrice !== null ? product.lowestVariantPrice : product.basePrice;
            
            const newItem: CartItemDto = {
              id: `cart-item-${product.id}-${size}`,
              product: product,
              productVariant: variant,
              quantity: Math.min(1, variant.stockQuantity),
              unitPrice: unitPrice,
              totalPrice: unitPrice,
              addedAt: new Date().toISOString(),
            };

            updatedItems.push(newItem);
          }

          return { items: updatedItems };
        });
      },

      removeItem: (productId, size) => {
        set((state) => {
          const sizeEnum = sizeMap[size] ?? ProductSize.M;
          return {
            items: state.items.filter(
              (item) => !(item.product.id === productId && item.productVariant.size === sizeEnum)
            ),
          };
        });
      },

      updateQuantity: (productId, size, quantity) => {
        set((state) => {
          const sizeEnum = sizeMap[size] ?? ProductSize.M;
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (item) => !(item.product.id === productId && item.productVariant.size === sizeEnum)
              ),
            };
          }

          return {
            items: state.items.map((item) => {
              if (item.product.id === productId && item.productVariant.size === sizeEnum) {
                const maxStock = item.productVariant.stockQuantity;
                const finalQuantity = Math.min(quantity, maxStock);
                return {
                  ...item,
                  quantity: finalQuantity,
                  totalPrice: item.unitPrice * finalQuantity,
                };
              }
              return item;
            }),
          };
        });
      },

      clearCart: () => {
        set({ items: [] });
      },
    }),
    {
      name: "jerseyshop-cart-storage",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? localStorage : undefined) as any),
    }
  )
);

/**
 * Custom hook wrapper to query cart items from Zustand safely in SSR/Next.js.
 * Returns empty array until hydrated on the client.
 */
export function useCartItems() {
  const items = useCartStore((state) => state.items);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? items : [];
}

/**
 * Custom hook wrapper to select total count of items in the cart safely.
 */
export function useCartCount() {
  const items = useCartItems();
  return useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);
}
