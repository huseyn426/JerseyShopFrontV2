"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface HeroSectionProps {
  locale: string;
}

export default function HeroSection({ locale }: HeroSectionProps) {
  // Localized dictionary for the static premium banner
  const getBannerContent = (lang: string) => {
    switch (lang) {
      case "ru":
        return {
          tag: "ПРЕМИАЛЬНОЕ КАЧЕСТВО",
          title1: "ЛУЧШИЕ ФОРМЫ",
          title2: "ПО НИЗКИМ ЦЕНАМ",
          description: "Футбольные формы легендарных клубов и сборных оригинального качества по самым доступным ценам в официальном JerseyShop. Закажите прямо сейчас с бесплатной доставкой.",
          buttonCollection: "СМОТРЕТЬ КОЛЛЕКЦИЮ",
          buttonMore: "ПОДРОБНЕЕ"
        };
      case "en":
        return {
          tag: "PREMIUM QUALITY",
          title1: "BEST FOOTBALL KITS",
          title2: "AT LOWEST PRICES",
          description: "High-quality club and national football jerseys at the most affordable prices, exclusively at official JerseyShop. Order yours now with free worldwide shipping.",
          buttonCollection: "VIEW COLLECTION",
          buttonMore: "LEARN MORE"
        };
      default: // default "az"
        return {
          tag: "PREMİUM KEYFİYYƏT",
          title1: "ƏN YAXŞI FORMALAR",
          title2: "SƏRFƏLİ QİYMƏTLƏRLƏ",
          description: "Orijinal keyfiyyətdə bütün növ klub və milli komandaların futbol formaları indi ən aşağı qiymətlərlə rəsmi JerseyShop-da. İndi sifariş edin və pulsuz çatdırılmadan yararlanın.",
          buttonCollection: "KOLLEKSİYAYA BAXMAQ",
          buttonMore: "ƏTRAFLI"
        };
    }
  };

  const content = getBannerContent(locale);

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-6 pt-6">
      <section className="relative w-full py-8 md:py-10 overflow-hidden rounded-[2rem] min-h-[300px] md:min-h-[360px] flex items-center bg-[#070708] border border-slate-900">
        
        {/* 1. BACKGROUND GRADIENT LAYER */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0406] via-[#070708] to-[#04050a] z-0" />

        {/* 2. THE PREMIUM AI GENERATED BANNER IMAGE */}
        <div className="absolute right-0 bottom-0 top-0 w-full md:w-[60%] h-full z-10 pointer-events-none select-none">
          {/* Soft edge-blending gradients - full dark overlay on mobile, side-blend on desktop */}
          <div className="absolute inset-0 bg-black/60 md:bg-gradient-to-r md:from-[#070708] md:via-[#070708]/60 md:to-transparent z-20" />
          <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#070708]/85 via-transparent to-transparent z-20" />
          
          {/* The widescreen high-end model banner */}
          <Image
            src="/images/hero/football_banner_hero.png"
            alt="Football Models Premium Banner"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover object-right opacity-70 md:opacity-85 mix-blend-screen filter brightness-[1.25] contrast-[1.2] saturate-[1.1]"
          />
        </div>

        {/* 3. HERO CONTENT CONTAINER */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full relative z-20">
          
          {/* LEFT TEXT PANEL */}
          <div className="max-w-xl space-y-5 text-center md:text-left">
            {/* Brand Tag (small caps) */}
            <span className="inline-block text-[11px] font-black tracking-[0.25em] text-red-500 uppercase animate-in fade-in slide-in-from-bottom-2 duration-500">
              {content.tag}
            </span>
            
            {/* Big Bold Headline */}
            <div className="space-y-1 animate-in fade-in slide-in-from-bottom-3 duration-500">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white leading-none uppercase tracking-tight font-sans">
                {content.title1}
              </h1>
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-red-600 leading-none uppercase tracking-tight font-sans">
                {content.title2}
              </h1>
            </div>
            
            {/* Subheading */}
            <p className="text-xs md:text-sm text-slate-200/90 font-medium leading-relaxed max-w-sm mx-auto md:mx-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {content.description}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 animate-in fade-in slide-in-from-bottom-5 duration-500">
              <Link
                href={`/${locale}/catalog`}
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all duration-300 transform hover:scale-[1.02] shadow-lg shadow-red-950/40 cursor-pointer"
              >
                {content.buttonCollection}
              </Link>
              <Link
                href={`/${locale}/about`}
                className="px-8 py-4 border border-slate-700 hover:border-slate-450 hover:bg-white/5 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all duration-300 cursor-pointer"
              >
                {content.buttonMore}
              </Link>
            </div>

          </div>

        </div>
      </section>
    </div>
  );
}
