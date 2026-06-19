import React from "react";

export default function GlobalLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 w-full animate-pulse space-y-8">
      {/* Breadcrumb / Category skeleton */}
      <div className="h-4 w-32 bg-slate-200 rounded"></div>

      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-64 bg-slate-200 rounded"></div>
        <div className="h-4 w-96 bg-slate-200 rounded"></div>
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="border border-slate-100 rounded-xl overflow-hidden p-5 space-y-4">
            {/* Image placeholder */}
            <div className="aspect-square w-full bg-slate-100 rounded-lg"></div>
            
            {/* Title / Brand */}
            <div className="space-y-2">
              <div className="h-3 w-16 bg-slate-200 rounded"></div>
              <div className="h-4 w-full bg-slate-200 rounded"></div>
            </div>

            {/* Price placeholder */}
            <div className="h-5 w-24 bg-slate-200 rounded"></div>

            {/* Button placeholder */}
            <div className="h-10 w-full bg-slate-200 rounded-md"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
