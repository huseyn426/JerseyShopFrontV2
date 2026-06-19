"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useState, useEffect } from "react";
import { ProductListDto } from "@/types/api.generated";

interface FavoritesState {
  items: ProductListDto[];
  toggleFavorite: (product: ProductListDto) => void;
  isFavorite: (id: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],
      
      toggleFavorite: (product) => {
        set((state) => {
          const exists = state.items.some((item) => item.id === product.id);
          const updatedItems = exists
            ? state.items.filter((item) => item.id !== product.id)
            : [...state.items, product];
          return { items: updatedItems };
        });
      },

      isFavorite: (id) => {
        return get().items.some((item) => item.id === id);
      },
    }),
    {
      name: "jerseyshop-favorites-storage",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? localStorage : undefined) as any),
    }
  )
);

/**
 * Custom SSR safe wrapper hook to query favorite items.
 */
export function useFavorites() {
  const items = useFavoritesStore((state) => state.items);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const storeIsFavorite = useFavoritesStore((state) => state.isFavorite);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const safeItems = mounted ? items : [];

  return {
    items: safeItems,
    count: safeItems.length,
    toggleFavorite,
    isFavorite: (id: string) => (mounted ? storeIsFavorite(id) : false),
  };
}
