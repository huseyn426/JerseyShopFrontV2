"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import ProductCard from "@/components/catalog/ProductCard";
import { ProductListDto } from "@/types/api.generated";
import { getDictionary } from "@/lib/dictionary";

interface NewArrivalsProps {
  locale: string;
}

import { useProducts } from "@/hooks/useProducts";

export default function NewArrivals({ locale }: NewArrivalsProps) {
  const dict = getDictionary(locale);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const { data: response, isLoading } = useProducts({
    PageSize: 6,
    SortBy: "CreatedAt",
    SortDescending: true,
  });

  const products = response?.data?.items || [];

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      const maxScroll = scrollWidth - clientWidth;
      if (maxScroll > 0) {
        setScrollProgress(scrollLeft / maxScroll);
      }
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const amount = direction === "left" ? -clientWidth * 0.75 : clientWidth * 0.75;
      scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  // Determine how many dots to show. exactly 2 dots.
  const totalDots = 2;
  const activeDotIndex = Math.min(totalDots - 1, Math.round(scrollProgress * (totalDots - 1)));

  const scrollToDot = (index: number) => {
    if (scrollRef.current) {
      const { scrollWidth, clientWidth } = scrollRef.current;
      const maxScroll = scrollWidth - clientWidth;
      scrollRef.current.scrollTo({
        left: (index / (totalDots - 1)) * maxScroll,
        behavior: "smooth"
      });
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.addEventListener("scroll", handleScroll, { passive: true });
      // Run once initially
      handleScroll();
      return () => el.removeEventListener("scroll", handleScroll);
    }
  }, [isLoading, products]);

  if (isLoading) {
    return (
      <section className="py-12 md:py-16 border-t border-slate-100 w-full animate-pulse">
        <div className="flex flex-col space-y-8">
          <div className="flex items-center justify-between">
            <div className="h-6 w-48 bg-slate-200 rounded"></div>
            <div className="h-4 w-24 bg-slate-200 rounded"></div>
          </div>
          <div className="flex gap-6 overflow-x-auto scrollbar-none pb-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="shrink-0 w-[280px] sm:w-[310px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] p-5 border border-slate-100 rounded-xl space-y-4 bg-white shadow-xs">
                <div className="aspect-square w-full bg-slate-50 rounded-lg"></div>
                <div className="space-y-2">
                  <div className="h-3.5 w-16 bg-slate-100 rounded"></div>
                  <div className="h-4 w-full bg-slate-100 rounded"></div>
                </div>
                <div className="h-6 w-20 bg-slate-150 rounded"></div>
                <div className="h-11 w-full bg-slate-200 rounded-md"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-16 border-t border-slate-100 w-full">
      <div className="flex flex-col space-y-8">
        
        {/* Header Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest">
              {dict.home.newArrivals}
            </h2>
            <span className="bg-red-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm">
              {dict.home.newBadge}
            </span>
          </div>
          <Link
            href={`/${locale}/catalog`}
            className="inline-flex items-center gap-1.5 text-xs font-black text-red-655 hover:underline uppercase tracking-wider"
          >
            <span>{dict.home.viewAll}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Carousel Container */}
        <div className="relative group/carousel">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto scrollbar-none scroll-smooth pb-4"
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="shrink-0 w-[280px] sm:w-[310px] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation & Pagination Controls */}
        <div className="flex items-center justify-between pt-4">
          {/* Dots Indicator */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalDots }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => scrollToDot(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeDotIndex === idx ? "w-6 bg-red-600" : "w-1.5 bg-slate-200 hover:bg-slate-400"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Navigation Arrows */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              className="p-2.5 border border-slate-200 rounded-full hover:border-slate-400 hover:bg-slate-50 transition-colors cursor-pointer text-slate-700 flex items-center justify-center"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4 stroke-[2]" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="p-2.5 border border-slate-200 rounded-full hover:border-slate-400 hover:bg-slate-50 transition-colors cursor-pointer text-slate-700 flex items-center justify-center"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4 stroke-[2]" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
