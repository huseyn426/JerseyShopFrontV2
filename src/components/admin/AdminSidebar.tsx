"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  ClipboardList,
  Users,
  X,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  locale: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({ locale, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      href: `/${locale}/admin`,
    },
    {
      name: "Products",
      icon: ShoppingBag,
      href: `/${locale}/admin/products`,
    },
    {
      name: "Categories",
      icon: Layers,
      href: `/${locale}/admin/categories`,
    },
    {
      name: "Orders",
      icon: ClipboardList,
      href: `/${locale}/admin/orders`,
    },
    {
      name: "Users",
      icon: Users,
      href: `/${locale}/admin/users`,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-100 text-slate-700">
      {/* Sidebar Top: Branding */}
      <div className="flex items-center justify-between h-20 px-6 border-b border-slate-100">
        <Link 
          href={`/${locale}/admin`} 
          className="flex items-center gap-2 font-black text-[#0f172a] text-lg tracking-widest hover:text-red-655 transition-colors duration-300 group shrink-0"
        >
          <div className="flex flex-col gap-0.5 items-center justify-center h-7 w-7 rounded-md bg-red-600/10 group-hover:bg-red-655 group-hover:text-white text-red-600 transition-all">
            <span className="text-xs font-bold leading-none">JS</span>
          </div>
          <span className="flex items-center">
            JERSEY<span className="text-red-600 font-extrabold">SHOP</span>
          </span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-md text-slate-450 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          // Check if route matches. Avoid matching nested routes too greedily (except dashboard root)
          const isActive =
            item.href === `/${locale}/admin`
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-bold rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-red-50 text-red-600 border-l-4 border-red-600 pl-3 font-black"
                  : "text-slate-650 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? "text-red-600" : "text-slate-400 group-hover:text-slate-600"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-100 text-center">
        <p className="text-[10px] text-slate-400 font-mono">v1.0.0 (White Canvas)</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Always Visible on MD and up) */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-30">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar Slide-in Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onClose}
          />
          {/* Sidebar panel */}
          <div className="fixed inset-y-0 left-0 flex flex-col w-64 max-w-xs animate-slide-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
