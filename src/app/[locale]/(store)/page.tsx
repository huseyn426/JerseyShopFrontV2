"use client";

import React, { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Train, Headphones, ArrowRight } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";
import NewArrivals from "@/components/NewArrivals";
import HeroSection from "@/components/HeroSection";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default function HomePage({ params }: HomePageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);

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

  const benefits = [
    {
      icon: <Sparkles className="h-6 w-6 text-slate-800 stroke-[1.2]" />,
      title: t("features.quality.title"),
      subtitle: t("features.quality.desc"),
    },
    {
      icon: <Train className="h-6 w-6 text-slate-800 stroke-[1.2]" />,
      title: t("features.delivery.title"),
      subtitle: t("features.delivery.desc"),
    },
    {
      icon: <Headphones className="h-6 w-6 text-slate-800 stroke-[1.2]" />,
      title: t("features.support.title"),
      subtitle: t("features.support.desc"),
    },
  ];

  const categories = [
    {
      name: dict.home.categories.premierLeague,
      leagueName: "Premier League",
      logoSrc: "/images/leagues/premier-league.png",
      bgColor: "bg-purple-50/30 hover:border-purple-300",
    },
    {
      name: dict.home.categories.laLiga,
      leagueName: "La Liga",
      logoSrc: "/images/leagues/la-liga.png",
      bgColor: "bg-red-50/30 hover:border-red-300",
    },
    {
      name: dict.home.categories.serieA,
      leagueName: "Serie A",
      logoSrc: "/images/leagues/serie-a.png",
      bgColor: "bg-blue-50/30 hover:border-blue-300",
    },
    {
      name: dict.home.categories.bundesliga,
      leagueName: "Bundesliga",
      logoSrc: "/images/leagues/bundesliga.png",
      bgColor: "bg-red-50/20 hover:border-red-200",
    },
    {
      name: dict.home.categories.ligue1,
      leagueName: "Ligue 1",
      logoSrc: "/images/leagues/ligue-1.png",
      bgColor: "bg-yellow-50/30 hover:border-yellow-300",
    },
    {
      name: dict.home.categories.retroJerseys,
      leagueName: "Retro",
      logoSrc: "/images/leagues/retro-classic.png",
      bgColor: "bg-amber-50/30 hover:border-amber-300",
    },
  ];

  return (
    <div className="bg-white flex flex-col min-h-screen pb-10">
      
      {/* 1. HERO SLIDER BANNER CONTAINER - FULL WIDTH */}
      <HeroSection locale={locale} />

      {/* Rest of Content - Inside standard layout borders */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-6 mt-12 space-y-12">
        
        {/* 2. BENEFITS GRID COMPONENT */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-t border-b border-slate-100">
          {benefits.map((b, idx) => (
            <div 
              key={idx} 
              className="flex justify-center items-center px-6 md:border-r md:last:border-r-0 border-slate-100/60 max-md:border-r-0 max-md:pb-6 max-md:last:pb-0 w-full"
            >
              <div className="flex items-center gap-4 w-full max-w-[310px] justify-start">
                <div className="h-12 w-12 shrink-0 flex items-center justify-center bg-slate-50 border border-slate-100 rounded-2xl text-slate-800">
                  {b.icon}
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                    {b.title}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                    {b.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* 3. POPULAR CATEGORIES SECTION - LEAGUE LOGOS */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest">
              {dict.home.categories.title}
            </h2>
            <Link
              href={`/${locale}/catalog`}
              className="inline-flex items-center gap-1.5 text-xs font-black text-red-650 hover:underline uppercase tracking-wider"
            >
              <span>{dict.home.categories.viewAll}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Symmetrical League Cards Grid (cols-6) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {categories.map((cat, idx) => (
              <Link
                key={idx}
                href={`/${locale}/catalog?league=${encodeURIComponent(cat.leagueName)}`}
                className={`group flex flex-col items-center justify-between ${cat.bgColor} border border-slate-100 hover:border-slate-300 rounded-3xl py-8 px-4 transition-all duration-300 hover:shadow-xs h-[210px] md:h-[230px] cursor-pointer`}
              >
                {/* Image Logo display */}
                <div className="flex-1 flex items-center justify-center w-full relative h-[96px] w-[96px] transition-transform duration-300 group-hover:scale-108 select-none">
                  <Image
                    src={cat.logoSrc}
                    alt={cat.name}
                    width={96}
                    height={96}
                    className="object-contain max-h-[96px] w-auto filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.04)]"
                  />
                </div>

                {/* Text Title details */}
                <div className="space-y-0.5 text-center mt-4 w-full">
                  <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider leading-snug line-clamp-1">
                    {cat.name}
                  </h4>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. NEW ARRIVALS CAROUSEL COMPONENT */}
        <NewArrivals locale={locale} />

      </div>
    </div>
  );
}
