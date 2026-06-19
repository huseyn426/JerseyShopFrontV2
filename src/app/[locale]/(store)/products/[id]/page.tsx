"use client";

import React, { useState, useMemo, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, ChevronLeft, ShoppingBag, Info, Heart } from "lucide-react";
import { useProductDetails } from "@/hooks/useProducts";
import { useCartStore } from "@/store/useCartStore";
import { useFavorites } from "@/store/useFavoritesStore";
import { ProductSize, ProductDetailsDto, ProductVariantDto, ProductListDto } from "@/types/api.generated";
import { getDictionary } from "@/lib/dictionary";
import { ProductDetailsSkeleton } from "@/components/ui/skeletons";
import productsApi from "@/lib/api/products";

interface ProductDetailsPageProps {
  params: Promise<{ id: string; locale: string }>;
}

const sizeStringMap: Record<ProductSize, string> = {
  [ProductSize.S]: "S",
  [ProductSize.M]: "M",
  [ProductSize.L]: "L",
  [ProductSize.XL]: "XL",
  [ProductSize.XXL]: "XXL",
  [ProductSize.XXXL]: "XXXL",
};

import { MOCK_DETAILS } from "@/mocks/productsMock";


export default function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id, locale } = use(params);
  const dict = getDictionary(locale);

  // States
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  // Fetch from API
  const { data: apiResponse, isLoading, isError } = useProductDetails(id);
  const addItem = useCartStore((state) => state.addItem);
  const { isFavorite: checkFavorite, toggleFavorite } = useFavorites();

  // Resolve active product details (API response or mock fallbacks)
  const product = useMemo(() => {
    let resolvedProduct: ProductDetailsDto | null = null;
    if (isError || !apiResponse?.data) {
      resolvedProduct = MOCK_DETAILS[id] || null;
    } else {
      resolvedProduct = apiResponse.data;
    }

    if (resolvedProduct) {
      const descMap: Record<string, string> = {
        "mock-id-1": dict.productDetails.qarabagDesc,
        "mock-id-2": dict.productDetails.realDesc,
        "mock-id-3": dict.productDetails.azeDesc,
        "mock-id-4": dict.productDetails.barcaDesc,
        "mock-id-5": dict.productDetails.milanDesc,
        "mock-id-6": dict.productDetails.arsenalDesc,
        "mock-id-7": dict.productDetails.liverpoolDesc,
        "mock-id-8": dict.productDetails.mancityDesc,
      };

      return {
        ...resolvedProduct,
        description: descMap[resolvedProduct.id] || resolvedProduct.description,
      };
    }
    return null;
  }, [isError, apiResponse, id, dict]);

  // Set default active main image once loaded
  useEffect(() => {
    if (product) {
      const images = product.images || [];
      const mainImg = images.find(img => img.isMain)?.imageUrl || images[0]?.imageUrl || null;
      setActiveImage(mainImg);
    }
  }, [product]);

  // Pre-calculate price options
  const priceDetails = useMemo(() => {
    if (!product) return { displayPrice: 0, originalPrice: null, hasDiscount: false };
    
    const basePrice = product.basePrice;
    const variants = product.variants || [];
    
    const overrides = variants.map(v => v.priceOverride).filter((p): p is number => p !== null);
    const lowestOverride = overrides.length > 0 ? Math.min(...overrides) : null;
    
    const hasDiscount = lowestOverride !== null && lowestOverride < basePrice;
    const displayPrice = lowestOverride !== null ? lowestOverride : basePrice;
    
    return {
      displayPrice,
      originalPrice: hasDiscount ? basePrice : null,
      hasDiscount,
    };
  }, [product]);

  // Map product details DTO to product list DTO for favorites store
  const listProduct = useMemo<ProductListDto | null>(() => {
    if (!product) return null;
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      teamName: product.teamName,
      league: product.league,
      season: product.season,
      brand: product.brand,
      basePrice: product.basePrice,
      lowestVariantPrice: priceDetails.displayPrice !== product.basePrice ? priceDetails.displayPrice : null,
      mainImageUrl: product.images?.[0]?.imageUrl || null,
      categoryName: product.category.name,
      categoryId: product.category.id,
      isFeatured: product.isFeatured,
      hasDiscount: priceDetails.hasDiscount,
    };
  }, [product, priceDetails]);

  const isFavorite = listProduct ? checkFavorite(listProduct.id) : false;

  // Handle route not found
  if (!isLoading && !product) {
    notFound();
  }

  // Map variant objects by size string labels
  const sizeVariants = useMemo(() => {
    if (!product) return {};
    const map: Record<string, ProductVariantDto> = {};
    product.variants?.forEach((v) => {
      const sizeString = sizeStringMap[v.size];
      if (sizeString) {
        map[sizeString] = v;
      }
    });
    return map;
  }, [product]);

  const sizes = ["S", "M", "L", "XL", "XXL", "XXXL"];

  // Helper function to build absolute assets pathing
  const getAbsoluteImageUrl = (url: string | null | undefined) => {
    if (!url) return null;
    if (url.startsWith("http") || url.startsWith("data:")) return url;
    if (url.startsWith("/uploads")) {
      const base = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "http://localhost:7084";
      return `${base}${url}`;
    }
    return url;
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (!selectedSize) {
      toast.error(dict.productDetails.toastSelectSize);
      return;
    }

    setIsAdding(true);
    try {
      const details = await productsApi.getById(product.id);
      const variants = details?.data?.variants || [];
      const matchedVariant = variants.find((v) => sizeStringMap[v.size] === selectedSize);

      if (!matchedVariant) {
        toast.error(dict.productDetails.toastSelectSize || "Selected size is not available");
        return;
      }

      if (matchedVariant.stockQuantity === 0) {
        const errMsg: Record<string, string> = {
          az: "Bu ölçüdə məhsul bitib, zəhmət olmasa başqa ölçü seçin.",
          ru: "Данного размера нет в наличии, пожалуйста, выберите другой размер.",
          en: "This size is out of stock, please select another size.",
        };
        toast.error(errMsg[locale] || errMsg.ru);
        return;
      }

      addItem(listProduct!, selectedSize, matchedVariant);
      toast.success(`${product.name} (${dict.catalog.sizeLabel || "Размер"} ${selectedSize}) ${dict.productDetails.toastAddedCart}`);
    } catch (err: any) {
      console.error("Add to cart failed:", err);
      toast.error("Не удалось добавить в корзину");
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading || !product) {
    return <ProductDetailsSkeleton />;
  }

  return (
    <div className="flex-1 bg-white text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        
        {/* Breadcrumbs Navigation */}
        <div className="mb-8 flex items-center">
          <Link
            href={`/${locale}/catalog`}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-wider"
          >
            <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
            <span>{dict.productDetails.backToCatalog}</span>
          </Link>
        </div>

        {/* Dynamic Details layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          
          {/* Left Column - Gallery */}
          <div className="space-y-4">
            
            {/* Big Main Image Preview */}
            <div className="relative aspect-square w-full bg-slate-50/30 border border-slate-100 rounded-2xl overflow-hidden flex items-center justify-center">
              {priceDetails.hasDiscount && (
                <span className="absolute top-4 left-4 z-10 bg-red-650 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm shadow-sm">
                  -{Math.round(((product.basePrice - priceDetails.displayPrice) / product.basePrice) * 100)}%
                </span>
              )}
              {getAbsoluteImageUrl(activeImage) ? (
                <Image
                  src={getAbsoluteImageUrl(activeImage)!}
                  alt={product.name || "Jersey Preview"}
                  fill
                  priority
                  className="object-contain p-8 transition-transform duration-300 hover:scale-103"
                />
              ) : (
                <div className="flex flex-col items-center justify-center w-full h-full bg-slate-50 text-slate-400 font-medium">
                  <span className="text-sm uppercase tracking-wider">Нет фото</span>
                </div>
              )}
            </div>

            {/* Thumbnail Horizontal list (Renders if we have multiple images) */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img) => {
                  const absoluteThumbUrl = getAbsoluteImageUrl(img.imageUrl);
                  if (!absoluteThumbUrl) return null;
                  const isActive = activeImage === img.imageUrl;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImage(img.imageUrl || "")}
                      className={`relative h-20 w-20 bg-slate-50/50 border rounded-xl overflow-hidden shrink-0 transition-all cursor-pointer ${
                        isActive
                          ? "border-slate-900 shadow-sm"
                          : "border-slate-100 hover:border-slate-300"
                      }`}
                    >
                      <Image
                        src={absoluteThumbUrl}
                        alt="Thumbnail rakur"
                        fill
                        sizes="80px"
                        className="object-contain p-2.5"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column - Purchase Info Panel */}
          <div className="space-y-8">
            
            {/* Branding headers */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span>{product.brand || "JERSEYSHOP"}</span>
                <span>•</span>
                <span>{product.league || "CLUB"}</span>
                {product.season && (
                  <>
                    <span>•</span>
                    <span>{dict.productDetails.season} {product.season}</span>
                  </>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Price section */}
            <div className="flex items-baseline gap-3.5 pb-4 border-b border-slate-100">
              <span className="text-3xl font-black text-slate-900 font-mono">
                {priceDetails.displayPrice.toFixed(2)} ₼
              </span>
              {priceDetails.originalPrice && (
                <span className="text-lg text-slate-400 line-through font-mono">
                  {priceDetails.originalPrice.toFixed(2)} ₼
                </span>
              )}
            </div>

            {/* Sizes Selection Block */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{dict.productDetails.selectSize}</span>
                {selectedSize && (
                  <span className="text-xs font-bold text-slate-950 uppercase tracking-wider font-mono">
                    {dict.productDetails.selected} {selectedSize}
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const variant = sizeVariants[size];
                  const isOutOfStock = !variant || variant.stockQuantity === 0;
                  const isSelected = selectedSize === size;

                  if (isOutOfStock) {
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          const errMsg: Record<string, string> = {
                            az: "Bu ölçüdə məhsul bitib, zəhmət olmasa başqa ölçü seçin.",
                            ru: "Данного размера нет в наличии, пожалуйста, выберите другой размер.",
                            en: "This size is out of stock, please select another size.",
                          };
                          toast.error(errMsg[locale] || errMsg.ru);
                        }}
                        className={`min-w-12 h-12 flex items-center justify-center text-xs font-bold rounded-lg border cursor-pointer opacity-40 line-through select-none ${
                          isSelected
                            ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                            : "bg-white border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-900"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  }

                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 h-12 flex items-center justify-center text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                          : "bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:text-slate-900"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add to Cart / Favorites row */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                className="flex-1 flex items-center justify-center gap-3 py-4 bg-slate-900 hover:bg-red-600 text-white text-sm font-extrabold uppercase tracking-widest rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
                <span>{isAdding ? dict.productDetails.adding : dict.productDetails.addToCart}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (listProduct) {
                    toggleFavorite(listProduct);
                    toast.success(isFavorite ? dict.productDetails.toastRemovedFav : dict.productDetails.toastAddedFav);
                  }
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                  isFavorite
                    ? "bg-red-50 border-red-200 text-red-650 animate-in zoom-in duration-200"
                    : "bg-white border-slate-200 text-slate-400 hover:text-red-600 hover:border-slate-350"
                }`}
                title={isFavorite ? dict.productDetails.titleRemovedFav : dict.productDetails.titleAddedFav}
              >
                <Heart className={`h-5 w-5 stroke-[1.5] ${isFavorite ? "fill-red-600" : ""}`} />
              </button>
            </div>

            {/* Product description details info */}
            {product.description && (
              <div className="pt-6 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-slate-400 stroke-[1.5]" />
                  <span>{dict.productDetails.featuresAndDescription}</span>
                </h3>
                <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-medium">
                  {product.description}
                </p>
              </div>
            )}
            
          </div>
        </div>

      </div>
    </div>
  );
}