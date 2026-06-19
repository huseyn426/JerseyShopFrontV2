"use client";

import React, { use } from "react";
import Link from "next/link";
import { useFavorites } from "@/store/useFavoritesStore";
import ProductCard from "@/components/catalog/ProductCard";
import { Heart, ChevronLeft, ShoppingBag } from "lucide-react";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function FavoritesPage({ params }: PageProps) {
  const { locale } = use(params);
  const { items } = useFavorites();

  return (
    <div className="bg-white min-h-[75vh] py-12 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center">
          <Link
            href={`/${locale}/catalog`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-wider transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Вернуться в каталог</span>
          </Link>
        </div>

        {/* Title */}
        <div className="space-y-1.5 pb-6 border-b border-slate-100 flex flex-wrap justify-between items-end gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Heart className="h-6 w-6 text-red-650 fill-red-650" />
              <span>Избранное</span>
            </h1>
            <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
              Список отложенных товаров и джерси
            </p>
          </div>
          <span className="text-xs font-black text-slate-400 font-mono uppercase tracking-wider">
            Всего товаров: {items.length}
          </span>
        </div>

        {/* List of items */}
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 max-w-md mx-auto">
            <div className="p-4 rounded-full bg-slate-50 border border-slate-100 text-slate-400">
              <Heart className="h-8 w-8 stroke-[1.2]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Ваш список пуст</h3>
              <p className="text-xs text-slate-400 font-medium">
                Добавляйте понравившиеся джерси в избранное, кликнув на сердечко в карточке товара.
              </p>
            </div>
            <Link
              href={`/${locale}/catalog`}
              className="inline-block w-full py-3.5 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-red-600 transition-colors duration-300"
            >
              Перейти к каталогу
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
