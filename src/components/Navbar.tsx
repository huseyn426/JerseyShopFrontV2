"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, User, Heart, Truck, ShieldCheck, Menu, X } from "lucide-react";
import { useCartCount } from "@/store/useCartStore";
import { useAuth, useAuthStore } from "@/store/useAuthStore";
import { useFavorites } from "@/store/useFavoritesStore";
import CartDrawer from "@/components/cart/CartDrawer";
import { getDictionary } from "@/lib/dictionary";

interface NavbarProps {
  locale: string;
}

export default function Navbar({ locale }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const cartItemsCount = useCartCount();
  const { count: favoritesCount } = useFavorites();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const authState = useAuthStore.getState();
    if (authState.isAuthenticated) {
      authState.silentRefresh();
    }
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const dict = getDictionary(locale);

  const getAdminPanelLabel = () => {
    if (locale === "ru") return "Панель админа";
    if (locale === "en") return "Admin Panel";
    return "Admin Paneli"; // default "az"
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/${locale}/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLanguageChange = (newLocale: string) => {
    if (typeof window === "undefined") return;
    const pathname = window.location.pathname;
    const search = window.location.search;
    
    const segments = pathname.split("/").filter(Boolean);
    const supportedLocales = ["az", "ru", "en"];
    
    if (segments.length > 0 && supportedLocales.includes(segments[0])) {
      segments[0] = newLocale;
    } else {
      segments.unshift(newLocale);
    }
    
    const newPath = "/" + segments.join("/") + search;
    router.push(newPath);
  };

  const navLinks = [
    { name: dict.navbar.home, href: `/${locale}` },
    { name: dict.navbar.catalog, href: `/${locale}/catalog` },
    { name: dict.navbar.about, href: `/${locale}/about` },
    { name: dict.navbar.contacts, href: `/${locale}/contacts` },
  ];

  return (
    <>
      {/* 1. TOP BAR */}
      <div className="bg-[#0f172a] text-white text-[11px] py-2 px-6 flex justify-between items-center w-full font-medium">
        {/* Left Side Info */}
        <div className="flex items-center gap-6 mx-auto md:mx-0">
          <div className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-slate-400 stroke-[1.5]" />
            <span>{dict.navbar.freeShipping}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400 stroke-[1.5]" />
            <span>{dict.navbar.qualityGuarantee}</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVBAR */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-100 text-[#0f172a] shadow-xs pointer-events-auto">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-20 flex items-center justify-between gap-x-2 sm:gap-x-6 md:gap-x-12">
          
          {/* Logo Branding */}
          <div className="flex-1 flex justify-start items-center">
            <Link 
              href={`/${locale}`} 
              className="flex items-center gap-1.5 sm:gap-2 font-black text-[#0f172a] text-sm min-[360px]:text-base sm:text-lg tracking-widest hover:text-red-655 transition-colors duration-300 group shrink-0"
            >
              <div className="flex flex-col gap-0.5 items-center justify-center h-7 w-7 rounded-md bg-red-600/10 group-hover:bg-red-655 group-hover:text-white text-red-600 transition-all">
                <span className="text-xs font-bold leading-none">JS</span>
              </div>
              <span className="flex items-center">
                JERSEY<span className="text-red-600 font-extrabold">SHOP</span>
              </span>
            </Link>
          </div>

          {/* Menu & Search Container (Hidden on mobile/tablet) */}
          <div className="hidden lg:flex flex-initial items-center justify-center gap-x-8">
            {/* Navigation Links */}
            <nav className="flex items-center gap-x-8 text-[13px] font-bold text-slate-700 whitespace-nowrap">
              {navLinks.map((link, idx) => {
                const isHome = link.href === `/${locale}`;
                const isActive = isHome ? pathname === link.href : pathname.startsWith(link.href) && pathname !== `/${locale}`;
                
                return (
                  <Link
                    key={idx}
                    href={link.href}
                    className={`relative py-2 transition-colors duration-300 hover:text-red-655 whitespace-nowrap flex items-center ${
                      isActive ? "text-red-655 font-extrabold" : "text-[#0f172a]"
                    }`}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <span className="absolute bottom-[-16px] left-0 right-0 h-[2px] bg-red-600 rounded-full animate-in fade-in duration-200" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Search Input Box */}
            <form onSubmit={handleSearchSubmit} className="relative ml-10 flex items-center shrink-0 border-b border-slate-200 focus-within:border-black transition-all duration-300 w-48 focus-within:w-64 bg-transparent">
              <input
                type="text"
                placeholder={dict.navbar.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-0 pr-8 py-2 bg-transparent border-none focus:ring-0 outline-hidden text-slate-800 placeholder-slate-405"
              />
              <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 cursor-pointer flex items-center">
                <Search className="h-4 w-4 stroke-[1.8]" />
              </button>
            </form>
          </div>

          {/* Right Action Icons & Language Selector */}
          <div className="flex-1 flex justify-end items-center gap-x-2 sm:gap-x-4 md:gap-x-6">
            <div className="flex items-center gap-2.5 sm:gap-4 md:gap-6 shrink-0">
              
              {/* Favorites Icon */}
              <Link 
                href={`/${locale}/favorites`} 
                className="relative flex flex-col items-center justify-center gap-0.5 text-slate-800 hover:text-red-655 transition-colors"
              >
                <div className="relative">
                  <Heart className="h-5 w-5 stroke-[1.5]" />
                  {favoritesCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-655 text-[8px] font-black text-white ring-2 ring-white">
                      {favoritesCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold tracking-wide hidden md:block">{dict.navbar.favorites}</span>
              </Link>

              {/* Cart Icon */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex flex-col items-center justify-center gap-0.5 text-slate-800 hover:text-red-655 transition-colors group cursor-pointer"
              >
                <div className="relative">
                  <ShoppingBag className="h-5 w-5 stroke-[1.5] transition-transform duration-200 group-hover:scale-105" />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-600 text-[8px] font-black text-white ring-2 ring-white">
                      {cartItemsCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold tracking-wide hidden md:block">{dict.navbar.cart}</span>
              </button>

              {/* Profile / Account Icon */}
              {mounted && isAuthenticated ? (
                <div className="flex items-center gap-3 md:gap-4 border-l border-slate-100 pl-3 md:pl-4">
                  {isAuthenticated && user?.role === "admin" && (
                    <Link
                      href={`/${locale}/admin/products`}
                      className="hidden md:inline-block px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-[10px] font-black uppercase tracking-wider rounded-md transition-colors shadow-xs hover:shadow-md mr-2 whitespace-nowrap"
                    >
                      ADMIN PANEL
                    </Link>
                  )}
                  <Link
                    href={`/${locale}/profile`}
                    className="flex flex-col items-center justify-center gap-0.5 text-slate-800 hover:text-red-600 transition-colors"
                    title={dict.navbar.cabinet}
                  >
                    <User className="h-5 w-5 stroke-[1.5]" />
                    <span className="text-[10px] font-bold tracking-wide hidden md:block">{dict.navbar.cabinet}</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      router.push(`/${locale}`);
                    }}
                    className="hidden md:flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    title={dict.navbar.logout}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider">{dict.navbar.logout}</span>
                  </button>
                </div>
              ) : (
                <Link
                  href={`/${locale}/login`}
                  className="flex flex-col items-center justify-center gap-0.5 text-slate-800 hover:text-red-600 transition-colors"
                  title={dict.navbar.login}
                >
                  <User className="h-5 w-5 stroke-[1.5]" />
                  <span className="text-[10px] font-bold tracking-wide hidden md:block">{dict.navbar.login}</span>
                </Link>
              )}

              {/* Language Switcher (Hidden on mobile) */}
              <div className="hidden md:flex items-center border-l border-slate-100 pl-4 gap-2 text-xs font-bold text-slate-400">
                <button
                  onClick={() => handleLanguageChange("az")}
                  className={`hover:text-red-655 transition-colors uppercase ${locale === "az" ? "text-slate-900 font-black border-b-2 border-red-600" : ""}`}
                >
                  AZ
                </button>
                <span className="text-slate-200">|</span>
                <button
                  onClick={() => handleLanguageChange("ru")}
                  className={`hover:text-red-655 transition-colors uppercase ${locale === "ru" ? "text-slate-900 font-black border-b-2 border-red-600" : ""}`}
                >
                  RU
                </button>
                <span className="text-slate-200">|</span>
                <button
                  onClick={() => handleLanguageChange("en")}
                  className={`hover:text-red-655 transition-colors uppercase ${locale === "en" ? "text-slate-900 font-black border-b-2 border-red-600" : ""}`}
                >
                  EN
                </button>
              </div>

              {/* Mobile Menu Hamburger Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="flex lg:hidden flex-col items-center justify-center text-slate-800 hover:text-red-600 transition-colors p-1 cursor-pointer"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6 stroke-[1.5]" />
                ) : (
                  <Menu className="h-6 w-6 stroke-[1.5]" />
                )}
              </button>
              
            </div>
          </div>
        </div>
      </header>

      {/* 3. MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-55 flex lg:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative mr-auto flex h-full w-[280px] flex-col bg-white p-6 shadow-2xl animate-in slide-in-from-left duration-250 border-r border-slate-100 z-55">
            {/* Header: Logo and Close button */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <Link 
                href={`/${locale}`} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 font-black text-[#0f172a] text-sm tracking-widest"
              >
                <div className="flex flex-col gap-0.5 items-center justify-center h-6 w-6 rounded bg-red-600/10 text-red-600">
                  <span className="text-[10px] font-bold leading-none">JS</span>
                </div>
                <span>JERSEY<span className="text-red-600 font-extrabold">SHOP</span></span>
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="relative mt-6 flex items-center border-b border-slate-200 focus-within:border-black transition-colors bg-transparent w-full">
              <input
                type="text"
                placeholder={dict.navbar.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-0 pr-8 py-2 bg-transparent border-none focus:ring-0 outline-hidden text-slate-800 placeholder-slate-400"
              />
              <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 flex items-center cursor-pointer">
                <Search className="h-4 w-4 stroke-[1.8]" />
              </button>
            </form>

            {/* Navigation links */}
            <nav className="mt-8 flex flex-col gap-y-4 text-xs font-bold text-slate-800 uppercase tracking-wider">
              {navLinks.map((link, idx) => {
                const isHome = link.href === `/${locale}`;
                const isActive = isHome ? pathname === link.href : pathname.startsWith(link.href) && pathname !== `/${locale}`;

                return (
                  <Link
                    key={idx}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`py-2 transition-colors duration-200 hover:text-red-655 ${
                      isActive ? "text-red-655 font-black pl-2 border-l-2 border-red-600" : ""
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Action/Panel links */}
            <div className="mt-auto space-y-6 pt-6 border-t border-slate-100">
              {/* Admin Panel Link for Mobile */}
              {mounted && isAuthenticated && user?.role === "admin" && (
                <Link
                  href={`/${locale}/admin/products`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center py-2.5 bg-red-700 hover:bg-red-800 text-white text-[10px] font-black uppercase tracking-widest rounded-md transition-colors shadow-xs"
                >
                  ADMIN PANEL
                </Link>
              )}

              {/* Logout/Login Mobile Button */}
              {mounted && isAuthenticated ? (
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                    router.push(`/${locale}`);
                  }}
                  className="w-full py-2.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-md transition-colors cursor-pointer"
                >
                  {dict.navbar.logout}
                </button>
              ) : (
                <Link
                  href={`/${locale}/login`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center py-2.5 bg-slate-900 hover:bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-md transition-colors"
                >
                  {dict.navbar.login}
                </Link>
              )}

              {/* Language selector */}
              <div className="flex items-center justify-center gap-4 text-xs font-bold text-slate-400">
                <button
                  onClick={() => {
                    handleLanguageChange("az");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`hover:text-red-655 transition-colors uppercase ${locale === "az" ? "text-slate-900 font-black border-b-2 border-red-600" : ""}`}
                >
                  AZ
                </button>
                <span className="text-slate-200">|</span>
                <button
                  onClick={() => {
                    handleLanguageChange("ru");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`hover:text-red-655 transition-colors uppercase ${locale === "ru" ? "text-slate-900 font-black border-b-2 border-red-600" : ""}`}
                >
                  RU
                </button>
                <span className="text-slate-200">|</span>
                <button
                  onClick={() => {
                    handleLanguageChange("en");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`hover:text-red-655 transition-colors uppercase ${locale === "en" ? "text-slate-900 font-black border-b-2 border-red-600" : ""}`}
                >
                  EN
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
