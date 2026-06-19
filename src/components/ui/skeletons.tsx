import React from "react";

export function CatalogSkeleton() {
  return (
    <div className="flex-1 bg-white flex flex-col px-4 md:px-6 py-8 md:py-12 max-w-7xl w-full mx-auto animate-pulse">
      {/* 1. Search Bar Skeleton */}
      <div className="w-full mb-8">
        <div className="h-12 w-full bg-slate-100 rounded-md"></div>
      </div>

      {/* 2. Content Layout */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Left Filters Sidebar Skeleton */}
        <aside className="hidden md:block w-68 shrink-0 space-y-6">
          <div className="h-6 w-32 bg-slate-200 rounded"></div>
          
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="h-4 w-24 bg-slate-200 rounded"></div>
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-5 w-full bg-slate-100 rounded"></div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="h-4 w-28 bg-slate-200 rounded"></div>
            <div className="h-10 w-full bg-slate-100 rounded"></div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="h-4 w-20 bg-slate-200 rounded"></div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="h-8 w-8 bg-slate-100 rounded"></div>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Cards Grid Skeleton */}
        <div className="flex-1 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="border border-slate-100 rounded-xl overflow-hidden p-5 space-y-4 bg-white shadow-xs">
                {/* Image placeholder */}
                <div className="aspect-square w-full bg-slate-50 rounded-lg"></div>
                
                {/* Brand / League label placeholder */}
                <div className="flex justify-between items-center">
                  <div className="h-3 w-16 bg-slate-100 rounded"></div>
                  <div className="h-3 w-12 bg-slate-100 rounded"></div>
                </div>

                {/* Title placeholder */}
                <div className="space-y-2">
                  <div className="h-4 w-full bg-slate-100 rounded"></div>
                  <div className="h-4 w-2/3 bg-slate-100 rounded"></div>
                </div>

                {/* Price placeholder */}
                <div className="h-6 w-20 bg-slate-150 rounded"></div>

                {/* Size label & boxes placeholder */}
                <div className="space-y-2">
                  <div className="h-3 w-16 bg-slate-100 rounded"></div>
                  <div className="flex gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-8 w-8 bg-slate-50 rounded"></div>
                    ))}
                  </div>
                </div>

                {/* Add to cart button placeholder */}
                <div className="h-11 w-full bg-slate-200 rounded-md"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div className="flex-1 bg-white text-slate-900 font-sans animate-pulse">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Breadcrumbs Navigation Skeleton */}
        <div className="mb-8">
          <div className="h-4 w-40 bg-slate-100 rounded"></div>
        </div>

        {/* Details Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left Column - Gallery Image Skeleton */}
          <div className="space-y-4">
            <div className="aspect-square w-full bg-slate-50 rounded-2xl border border-slate-100"></div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 w-20 bg-slate-50 border border-slate-100 rounded-xl shrink-0"></div>
              ))}
            </div>
          </div>

          {/* Right Column - Purchase Info Skeleton */}
          <div className="space-y-8">
            {/* Brand / Title Header Skeleton */}
            <div className="space-y-2">
              <div className="h-4 w-48 bg-slate-100 rounded"></div>
              <div className="h-9 w-3/4 bg-slate-200 rounded"></div>
            </div>

            {/* Price Skeleton */}
            <div className="h-8 w-32 bg-slate-150 rounded pb-4 border-b border-slate-100"></div>

            {/* Size Selector Skeleton */}
            <div className="space-y-3">
              <div className="h-4 w-24 bg-slate-100 rounded"></div>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="min-w-12 h-12 bg-slate-50 rounded-lg"></div>
                ))}
              </div>
            </div>

            {/* Actions Skeleton */}
            <div className="pt-2 flex items-center gap-3">
              <div className="h-14 flex-1 bg-slate-200 rounded-xl"></div>
              <div className="h-14 w-14 bg-slate-50 rounded-xl border border-slate-100"></div>
            </div>

            {/* Description Skeleton */}
            <div className="pt-6 border-t border-slate-100 space-y-3">
              <div className="h-4 w-48 bg-slate-200 rounded"></div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-slate-100 rounded"></div>
                <div className="h-4 w-5/6 bg-slate-100 rounded"></div>
                <div className="h-4 w-4/5 bg-slate-100 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
