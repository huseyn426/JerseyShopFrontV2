"use client";

import React, { use, useState } from "react";
import { useProfile } from "@/hooks/useAuth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { ShieldAlert, Loader2 } from "lucide-react";

export default function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  const { isLoading, isAdmin, isDevBypass } = useProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 text-slate-900 animate-spin" />
          <p className="text-slate-500 text-sm animate-pulse">Загрузка панели управления...</p>
        </div>
      </div>
    );
  }

  // Block access if not admin/manager (and not bypassed in dev)
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 text-slate-900 p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 shadow-md flex flex-col items-center text-center">
          <div className="bg-red-50 p-3 rounded-full mb-4">
            <ShieldAlert className="h-10 w-10 text-red-650" />
          </div>
          <h2 className="text-lg font-black uppercase tracking-wider mb-2 text-slate-900">Доступ ограничен</h2>
          <p className="text-slate-500 text-xs font-medium mb-6">
            Для просмотра этой страницы требуются права администратора или менеджера.
          </p>
          <button
            onClick={() => {
              if (process.env.NODE_ENV === "development") {
                localStorage.setItem("admin_bypass", "true");
                window.location.reload();
              } else {
                window.location.href = "/login";
              }
            }}
            className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
          >
            {process.env.NODE_ENV === "development" ? "Включить Dev Bypass" : "Войти в систему"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans">
      {/* Dev Bypass Banner */}
      {isDevBypass && (
        <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-slate-950 text-center text-xs font-bold py-1.5 z-50 flex items-center justify-center gap-2 shadow-xs">
          <span>⚠️ Режим разработки: включен обход авторизации (Dev Bypass Mode)</span>
          <button
            onClick={() => {
              localStorage.setItem("admin_bypass", "false");
              window.location.reload();
            }}
            className="px-2 py-0.5 bg-slate-900 text-yellow-400 rounded hover:bg-slate-800 text-[10px] transition-colors cursor-pointer"
          >
            Выключить обход
          </button>
        </div>
      )}

      {/* Main Admin Sidebar */}
      <AdminSidebar locale={locale} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64">
        {/* Header */}
        <AdminHeader locale={locale} onMenuClick={() => setSidebarOpen(true)} />


        {/* Content body */}
        <main className={`flex-1 p-6 md:p-8 ${isDevBypass ? "pt-12" : ""}`}>
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
