"use client";

import React, { useState, useMemo, useEffect, use } from "react";
import CatalogFilters from "@/components/catalog/CatalogFilters";
import ProductCard from "@/components/catalog/ProductCard";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { ProductSize, ProductListDto, CategoryDto } from "@/types/api.generated";
import { ProductQueryParams } from "@/lib/api/products";
import { Loader2, Search, SlidersHorizontal } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";

// Mock Fallback Categories if Backend is Down
const MOCK_CATEGORIES: CategoryDto[] = [
  {
    id: "cat-id-1",
    name: "Джерси",
    slug: "jerseys",
    description: "Футбольные джерси всех клубов и сборных",
    imageUrl: null,
    isActive: true,
  },
  {
    id: "cat-id-2",
    name: "Одежда",
    slug: "clothing",
    description: "Спортивная одежда и экипировка",
    imageUrl: null,
    isActive: true,
  },
  {
    id: "cat-id-3",
    name: "Аксессуары",
    slug: "accessories",
    description: "Футбольные аксессуары",
    imageUrl: null,
    isActive: true,
  }
];




interface CatalogPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function CatalogPage({ params, searchParams }: CatalogPageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);
  const resolvedSearchParams = use(searchParams);
  const initialSearch = (resolvedSearchParams?.search as string) || "";
  const initialLeague = (resolvedSearchParams?.league as string) || "";

  // States
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [leagueVal, setLeagueVal] = useState<string>(initialLeague);
  const [teamVal, setTeamVal] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<ProductSize | "">("");
  const [minPriceVal, setMinPriceVal] = useState<number | "">("");
  const [maxPriceVal, setMaxPriceVal] = useState<number | "">("");
  const [searchVal, setSearchVal] = useState<string>(initialSearch);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Sync state with URL parameter updates
  useEffect(() => {
    setSearchVal(initialSearch);
    setSearchQuery(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setLeagueVal(initialLeague);
  }, [initialLeague]);

  // Debounce search typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  // Build query structure
  const apiQueryParams = useMemo(() => {
    const p: ProductQueryParams = {};
    if (searchQuery) p.Search = searchQuery;
    if (selectedCategory) p.CategoryId = selectedCategory;
    if (selectedSize !== "") p.Size = selectedSize;
    if (teamVal) p.Team = teamVal;
    if (leagueVal) p.League = leagueVal;
    if (minPriceVal !== "") p.MinPrice = minPriceVal;
    if (maxPriceVal !== "") p.MaxPrice = maxPriceVal;
    return p;
  }, [searchQuery, selectedCategory, selectedSize, teamVal, leagueVal, minPriceVal, maxPriceVal]);

  // Hook queries
  const {
    data: productsResponse,
    isLoading: isProductsLoading,
    isError: isProductsError,
  } = useProducts(apiQueryParams);

  const { data: categoriesResponse } = useCategories();

  // Active Category resolver (backend list or local fallback mocks)
  const categories = useMemo(() => {
    return categoriesResponse?.data && categoriesResponse.data.length > 0
      ? categoriesResponse.data
      : MOCK_CATEGORIES;
  }, [categoriesResponse]);

  // Resolved storefront product list
  const products = productsResponse?.data?.items || [];

  const handleResetFilters = () => {
    setSelectedCategory("");
    setLeagueVal("");
    setTeamVal("");
    setSelectedSize("");
    setMinPriceVal("");
    setMaxPriceVal("");
    setSearchVal("");
    setSearchQuery("");
  };

  return (
    <div className="flex-1 bg-white flex flex-col px-4 md:px-6 py-8 md:py-12 max-w-7xl w-full mx-auto">
      
      {/* 1. Wide search bar at the very top */}
      <div className="w-full mb-8">
        <div className="relative w-full">
          <input
            type="text"
            placeholder={dict.catalog.searchPlaceholder}
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-900 placeholder-slate-400 rounded-md pl-11 pr-4 py-4 text-sm outline-none focus:border-slate-900 transition-colors shadow-xs"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5 stroke-[1.5]" />
        </div>
      </div>

      {/* 2. Content Row */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        
        {/* Left filters sidebar */}
        <aside className="hidden md:block w-68 shrink-0">
          <CatalogFilters
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            leagueVal={leagueVal}
            setLeagueVal={setLeagueVal}
            teamVal={teamVal}
            setTeamVal={setTeamVal}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            minPriceVal={minPriceVal}
            setMinPriceVal={setMinPriceVal}
            maxPriceVal={maxPriceVal}
            setMaxPriceVal={setMaxPriceVal}
            onReset={handleResetFilters}
            locale={locale}
          />
        </aside>

        {/* Right listing pane */}
        <div className="flex-1 w-full space-y-6">
          
          {/* Mobile filter trigger bar */}
          <div className="md:hidden flex justify-end w-full">
            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-md text-xs font-bold text-slate-900 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 stroke-[1.5]" />
              <span>{dict.catalog.mobileFiltersBtn}</span>
            </button>
          </div>

          {/* Loading / Empty notices */}
          {isProductsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="border border-slate-100 rounded-xl overflow-hidden p-5 space-y-4 bg-white shadow-xs">
                  <div className="aspect-square w-full bg-slate-50 rounded-lg"></div>
                  <div className="flex justify-between items-center">
                    <div className="h-3 w-16 bg-slate-100 rounded"></div>
                    <div className="h-3 w-12 bg-slate-100 rounded"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 w-full bg-slate-100 rounded"></div>
                    <div className="h-4 w-2/3 bg-slate-100 rounded"></div>
                  </div>
                  <div className="h-6 w-20 bg-slate-150 rounded"></div>
                  <div className="space-y-2">
                    <div className="h-3 w-16 bg-slate-100 rounded"></div>
                    <div className="flex gap-1.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="h-8 w-8 bg-slate-50 rounded"></div>
                      ))}
                    </div>
                  </div>
                  <div className="h-11 w-full bg-slate-200 rounded-md"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 border border-dashed border-slate-100 rounded-xl bg-slate-50/20">
              <p className="text-sm font-medium text-slate-400">{dict.catalog.empty}</p>
              <button
                onClick={handleResetFilters}
                className="mt-4 text-xs font-extrabold text-red-600 hover:underline tracking-wider uppercase transition-colors"
              >
                {dict.catalog.resetAllFilters}
              </button>
            </div>
          ) : (
            /* Product cards mapping */
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slider Drawer panel */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-55 flex md:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileFiltersOpen(false)}
          />

          {/* Panel content wrapper */}
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-white p-6 shadow-xl animate-in slide-in-from-right duration-250 z-55">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest">{dict.catalog.filtersTitle}</h2>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-1">
              <CatalogFilters
                categories={categories}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                leagueVal={leagueVal}
                setLeagueVal={setLeagueVal}
                teamVal={teamVal}
                setTeamVal={setTeamVal}
                selectedSize={selectedSize}
                setSelectedSize={setSelectedSize}
                minPriceVal={minPriceVal}
                setMinPriceVal={setMinPriceVal}
                maxPriceVal={maxPriceVal}
                setMaxPriceVal={setMaxPriceVal}
                onReset={handleResetFilters}
                locale={locale}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
