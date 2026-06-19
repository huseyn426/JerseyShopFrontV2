"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LogOut, ChevronRight, User, ShieldCheck, Home } from "lucide-react";
import { useProfile } from "@/hooks/useAuth";

interface HeaderProps {
  locale: string;
  onMenuClick?: () => void;
}

export default function AdminHeader({ locale, onMenuClick }: HeaderProps) {
  const pathname = usePathname();
  const { user, logout } = useProfile();

  // Generate breadcrumbs from current path
  const generateBreadcrumbs = () => {
    const segments = pathname.split("/").filter(Boolean);
    // Remove locale segment if present at index 0 (e.g. "ru" or "en")
    const isLocaleFirst = segments[0] === "ru" || segments[0] === "en";
    const rawPaths = isLocaleFirst ? segments.slice(1) : segments;

    return rawPaths.map((segment, index) => {
      const href = `/${locale}/${rawPaths.slice(0, index + 1).join("/")}`;
      const name = segment.charAt(0).toUpperCase() + segment.slice(1);
      const isLast = index === rawPaths.length - 1;

      return {
        name,
        href,
        isLast,
      };
    });
  };

  const breadcrumbs = generateBreadcrumbs();

  const getHomeLabel = () => {
    if (locale === "ru") return "На сайт";
    if (locale === "en") return "To Site";
    return "Ana səhifəyə qayıt";
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-20 px-6 bg-white/95 backdrop-blur-md border-b border-slate-100 text-slate-800">
      {/* Left side: Hamburger & Breadcrumbs */}
      <div className="flex items-center gap-4">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-2 rounded-lg text-slate-450 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* Breadcrumb Navigation */}
        <nav className="hidden sm:flex items-center space-x-2 text-[10px] uppercase tracking-wider font-bold">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.href}>
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300" />}
              {crumb.isLast ? (
                <span className="text-slate-900 font-black tracking-widest select-none">{crumb.name}</span>
              ) : (
                <Link
                  href={crumb.href}
                  className="text-slate-400 hover:text-red-655 transition-colors font-black"
                >
                  {crumb.name}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right side: User Profile & Logout */}
      <div className="flex items-center gap-4">
        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col text-right hidden xs:flex">
            <span className="text-xs font-black text-slate-800">
              {user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : "Администратор"}
            </span>
            <span className="text-[9px] font-black text-red-600 flex items-center justify-end gap-1 select-none uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Panel</span>
            </span>
          </div>

          {/* User Initial Avatar */}
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-red-50 border border-red-100 text-red-600 font-black text-xs">
            {user?.firstName ? user.firstName.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
          </div>
        </div>

        {/* Go to storefront link without losing session */}
        <Link
          href={`/${locale}`}
          title={getHomeLabel()}
          className="p-2 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-1.5"
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-black uppercase tracking-wider hidden lg:inline">{getHomeLabel()}</span>
        </Link>

        <div className="h-6 w-px bg-slate-100" />

        {/* Logout Button */}
        <button
          onClick={() => logout(`/${locale}`)}
          title="Sign Out"
          className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
