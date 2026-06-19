"use client";

import React from "react";
import Link from "next/link";

interface FooterProps {
  locale: string;
}

export default function Footer({ locale }: FooterProps) {
  return (
    <footer className="bg-white border-t border-slate-100 py-16 text-slate-500 text-xs">
      <div className="max-w-7xl mx-auto px-6">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 pb-12 border-b border-slate-100">
          
          {/* Column 1: Branding */}
          <div className="space-y-4">
            <Link 
              href={`/${locale}`} 
              className="flex items-center gap-2 font-black text-[#0f172a] text-base tracking-widest hover:text-red-600 transition-colors group shrink-0"
            >
              <div className="flex flex-col gap-0.5 items-center justify-center h-6 w-6 rounded bg-red-600/10 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                <span className="text-[10px] font-bold leading-none">JS</span>
              </div>
              <span className="flex items-center uppercase font-black">
                JERSEY<span className="text-red-600">SHOP</span>
              </span>
            </Link>
            <p className="text-slate-400 leading-relaxed max-w-xs text-[11px] font-medium">
              Premium idman formalarının və dzersilərinin onlayn satış mərkəzi. Ən sevdiyiniz komandaların formaları bir ünvanda.
            </p>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Kömək və Qaydalar</h3>
            <ul className="space-y-2.5 font-bold uppercase tracking-wider text-[10px]">
              <li>
                <Link href={`/${locale}/help`} className="hover:text-red-600 transition-colors">
                  KÖMƏK
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`} className="hover:text-red-600 transition-colors">
                  İSTİFADƏ ŞƏRTLƏRİ
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/privacy`} className="hover:text-red-600 transition-colors">
                  MƏXFİLİK SİYASƏTİ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Details */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Əlaqə</h3>
            <ul className="space-y-2 text-[11px] font-medium text-slate-450">
              <li className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Telefon</span>
                <a href="tel:+994551234567" className="text-slate-700 hover:text-red-600 transition-colors font-bold mt-0.5">
                  +994 (55) 123-45-67
                </a>
              </li>
              <li className="flex flex-col pt-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">E-poçt</span>
                <a href="mailto:support@jerseyshop.local" className="text-slate-700 hover:text-red-600 transition-colors font-bold mt-0.5">
                  support@jerseyshop.local
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Social Links */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Bizi İzləyin</h3>
            <div className="flex items-center gap-3">
              {/* Instagram */}
              <a 
                href="https://instagram.com/jerseyshop" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-50 hover:bg-red-550 hover:text-red-600 rounded-xl transition-all border border-slate-100 flex items-center justify-center cursor-pointer"
                title="Instagram"
              >
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>

              {/* TikTok */}
              <a 
                href="https://tiktok.com/@jerseyshop" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-50 hover:bg-red-550 hover:text-red-600 rounded-xl transition-all border border-slate-100 flex items-center justify-center cursor-pointer"
                title="TikTok"
              >
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5h-1a4 4 0 0 1-4-4H9z" />
                </svg>
              </a>

              {/* WhatsApp */}
              <a 
                href="https://wa.me/994551234567" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-50 hover:bg-red-550 hover:text-red-600 rounded-xl transition-all border border-slate-100 flex items-center justify-center cursor-pointer"
                title="WhatsApp"
              >
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                </svg>
              </a>
            </div>
          </div>

        </div>

        {/* Copyright Footer Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 font-medium text-[11px]">
          <p>© 2026 JERSEYSHOP. Bütün hüquqlar qorunur.</p>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Premium Storefront</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
