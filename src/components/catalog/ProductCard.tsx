"use client";

import React, { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { ShoppingBag, Heart, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductListDto, ProductSize } from "@/types/api.generated";
import { useCartStore } from "@/store/useCartStore";
import { useFavorites } from "@/store/useFavoritesStore";
import { getDictionary } from "@/lib/dictionary";
import productsApi from "@/lib/api/products";

interface ProductCardProps {
  product: ProductListDto;
}

export default function ProductCard({ product }: ProductCardProps) {
  const params = useParams();
  const locale = (params?.locale as string) || "ru";
  const dict = getDictionary(locale);
  const addItem = useCartStore((state) => state.addItem);
  const { isFavorite: checkFavorite, toggleFavorite } = useFavorites();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const isFavorite = checkFavorite(product.id);

  // Construct absolute image URL
  const imageUrl = product.mainImageUrl || null;

  // Check discount criteria
  const hasDiscount =
    product.hasDiscount ||
    (product.lowestVariantPrice !== null && product.lowestVariantPrice < product.basePrice);

  const displayPrice = product.lowestVariantPrice !== null ? product.lowestVariantPrice : product.basePrice;
  const originalPrice = hasDiscount ? product.basePrice : null;

  // Calculate discount percentage
  const discountPercent = originalPrice
    ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100)
    : 0;

  const sizes = ["S", "M", "L", "XL", "XXL", "XXXL"];

  const sizeMap: Record<string, ProductSize> = {
    "S": ProductSize.S,
    "M": ProductSize.M,
    "L": ProductSize.L,
    "XL": ProductSize.XL,
    "XXL": ProductSize.XXL,
    "XXXL": ProductSize.XXXL,
  };

  const t = (key: string): string => {
    const parts = key.split(".");
    let current: any = dict;
    for (const part of parts) {
      if (current && typeof current === "object" && part in current) {
        current = current[part];
      } else {
        return key;
      }
    }
    return typeof current === "string" ? current : key;
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      toast.error(dict.catalog.toastSelectSize);
      return;
    }

    setIsAdding(true);
    try {
      const details = await productsApi.getById(product.id);
      const variants = details?.data?.variants || [];
      const targetSizeEnum = sizeMap[selectedSize];
      const matchedVariant = variants.find((v) => v.size === targetSizeEnum);

      if (!matchedVariant) {
        toast.error(dict.catalog.toastSelectSize || "Selected size is not available");
        return;
      }

      addItem(product, selectedSize, matchedVariant);
      toast.success(`${product.name} (${dict.catalog.sizeLabel || "Size"} ${selectedSize}) ${dict.catalog.toastAddedCart}`);
    } catch (err: any) {
      console.error("Add to cart failed:", err);
      toast.error(t('cart.errorAdd'));
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="group relative flex flex-col w-full bg-white border border-slate-100 rounded-xl overflow-hidden hover:border-slate-300 hover:-translate-y-1 hover:shadow-md transition-all duration-300">
      
      {/* Discount Badge */}
      {hasDiscount && (
        <span className="absolute top-4 left-4 z-10 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm">
          -{discountPercent}%
        </span>
      )}

      {/* Favorite Button */}
      <button
        onClick={() => {
          toggleFavorite(product);
          toast.success(isFavorite ? dict.catalog.toastRemovedFav : dict.catalog.toastAddedFav);
        }}
        className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-white/90 backdrop-blur-sm border border-slate-100 text-slate-400 hover:text-red-600 hover:border-slate-200 transition-all shadow-sm cursor-pointer"
      >
        <Heart className={`h-4 w-4 stroke-[1.5] ${isFavorite ? "fill-red-650 text-red-650 animate-in zoom-in duration-200" : ""}`} />
      </button>

      {/* Image Wrapper */}
      <Link href={`/${locale}/products/${product.id}`} className="block relative aspect-square w-full bg-slate-50/30 overflow-hidden flex items-center justify-center border-b border-slate-100/50 cursor-pointer">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.name || "Jersey"}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain p-4 sm:p-6 transition-transform duration-500 group-hover:scale-102"
            priority={false}
          />
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full bg-slate-50 text-slate-400 font-medium">
            <span className="text-xs uppercase tracking-wider">Нет фото</span>
          </div>
        )}
      </Link>

      {/* Info Body */}
      <div className="flex-1 flex flex-col p-3 sm:p-5 space-y-3 sm:space-y-4">
        <div className="space-y-1">
          {/* Brand/League */}
          <div className="flex items-center justify-between text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>{product.brand || "JERSEYSHOP"}</span>
            <span>{product.league || "CLUB"}</span>
          </div>

          {/* Title */}
          <Link href={`/${locale}/products/${product.id}`} className="block group/title cursor-pointer">
            <h4 className="text-xs sm:text-sm font-bold text-slate-800 hover:text-red-655 transition-colors line-clamp-2 min-h-8 sm:min-h-10">
              {product.name}
            </h4>
          </Link>
        </div>

        {/* Prices */}
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-sm sm:text-lg font-black text-slate-900 font-mono">{displayPrice} ₼</span>
          {originalPrice && (
            <span className="text-[10px] sm:text-xs text-slate-400 line-through font-mono">{originalPrice} ₼</span>
          )}
        </div>

        {/* Sizes */}
        <div className="space-y-1.5">
          <span className="text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dict.catalog.selectSizeLabel}</span>
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-7 h-7 sm:min-w-8 sm:h-8 flex items-center justify-center text-[10px] sm:text-xs font-bold rounded-md border transition-all cursor-pointer ${
                  selectedSize === size
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-400"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleAddToCart}
          disabled={isAdding}
          className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 bg-slate-900 hover:bg-red-600 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
          <span>{isAdding ? dict.catalog.addingToCart : dict.catalog.addToCartBtn}</span>
        </button>
      </div>
    </div>
  );
}
