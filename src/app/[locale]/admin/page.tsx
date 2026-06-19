"use client";

import React, { use } from "react";
import { useQuery } from "@tanstack/react-query";
import dashboardApi from "@/lib/api/dashboard";
import { DollarSign, ShoppingBag, Users, AlertTriangle, TrendingUp, RefreshCw, Star } from "lucide-react";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function AdminDashboardPage({ params }: PageProps) {
  const { locale } = use(params);

  const { data: statsResponse, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: () => dashboardApi.getStats(),
  });

  const stats = statsResponse?.data;

  if (isLoading) {
    return (
      <div className="bg-white min-h-screen py-10 px-4 md:px-6 flex items-center justify-center">
        <div className="text-slate-400 text-xs font-bold uppercase tracking-wider animate-pulse flex items-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Загрузка аналитики...</span>
        </div>
      </div>
    );
  }

  const financials = stats?.financials;
  const orders = stats?.orders;
  const customers = stats?.customers;
  const topProducts = stats?.topProducts || [];
  const lowStockAlerts = stats?.lowStockAlerts || [];

  return (
    <div className="bg-white min-h-screen py-10 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-slate-800" />
              <span>Панель управления</span>
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              Обзор финансовых показателей, заказов и складских запасов в реальном времени
            </p>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 hover:border-slate-950 text-slate-700 hover:text-slate-950 text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-xs cursor-pointer bg-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span>Обновить данные</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Revenue */}
          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20 hover:bg-slate-50/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Выручка (Всего)</span>
              <div className="p-2 bg-slate-100 rounded-xl text-slate-700">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-1">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {(financials?.totalRevenue || 0).toFixed(2)} ₼
              </div>
              <div className="text-[10px] font-bold text-slate-450 uppercase tracking-wide flex items-center gap-1">
                <span className={financials?.growthPercentage && financials.growthPercentage >= 0 ? "text-emerald-600" : "text-rose-600"}>
                  {financials?.growthPercentage && financials.growthPercentage >= 0 ? "+" : ""}
                  {(financials?.growthPercentage || 0).toFixed(1)}%
                </span>
                <span>к прошлому месяцу</span>
              </div>
            </div>
          </div>

          {/* Card 2: Orders */}
          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20 hover:bg-slate-50/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Заказы (Всего)</span>
              <div className="p-2 bg-slate-100 rounded-xl text-slate-700">
                <ShoppingBag className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-1">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {orders?.totalOrders || 0}
              </div>
              <div className="text-[10px] font-bold text-slate-450 uppercase tracking-wide flex items-center gap-1.5">
                <span className="text-amber-600">{orders?.pendingOrders || 0} в ожидании</span>
                <span className="text-slate-300">|</span>
                <span className="text-emerald-600">{orders?.paidOrders || 0} оплачено</span>
              </div>
            </div>
          </div>

          {/* Card 3: Customers */}
          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20 hover:bg-slate-50/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Клиенты</span>
              <div className="p-2 bg-slate-100 rounded-xl text-slate-700">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-1">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {customers?.totalCustomers || 0}
              </div>
              <div className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">
                <span className="text-slate-800">+{customers?.newCustomersThisMonth || 0}</span> новых в этом месяце
              </div>
            </div>
          </div>

          {/* Card 4: Average Order Value */}
          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20 hover:bg-slate-50/50 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Средний чек</span>
              <div className="p-2 bg-slate-100 rounded-xl text-slate-700">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 space-y-1">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {(financials?.averageOrderValue || 0).toFixed(2)} ₼
              </div>
              <div className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">
                Средняя стоимость оплаченного заказа
              </div>
            </div>
          </div>
        </div>

        {/* Analytics Detail Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Top selling products */}
          <div className="border border-slate-100 rounded-2xl p-6 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                <span>Топ-5 бестселлеров</span>
              </h2>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">По продажам</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 py-2">
                    <th className="pb-2">Товар</th>
                    <th className="pb-2 text-center">Продано</th>
                    <th className="pb-2 text-right">Выручка</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {topProducts.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-slate-400 font-bold uppercase tracking-wide">
                        Нет данных о продажах
                      </td>
                    </tr>
                  ) : (
                    topProducts.map((p) => (
                      <tr key={p.productId} className="hover:bg-slate-50/30">
                        <td className="py-3 font-bold text-slate-800 line-clamp-1">{p.name}</td>
                        <td className="py-3 text-center font-mono font-bold text-slate-600">{p.unitsSold} шт.</td>
                        <td className="py-3 text-right font-mono font-bold text-slate-950">{(p.revenueGenerated || 0).toFixed(2)} ₼</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="border border-slate-100 rounded-2xl p-6 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-rose-500" />
                <span>Критические остатки на складе</span>
              </h2>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Менее 10 шт.</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 py-2">
                    <th className="pb-2">Товар</th>
                    <th className="pb-2 text-center">Размер</th>
                    <th className="pb-2 text-right">Остаток</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {lowStockAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-slate-400 font-bold uppercase tracking-wide text-emerald-600">
                        Все товары в достаточном количестве
                      </td>
                    </tr>
                  ) : (
                    lowStockAlerts.map((p) => (
                      <tr key={p.variantId} className="hover:bg-slate-50/30">
                        <td className="py-3 font-bold text-slate-800 line-clamp-1">{p.name}</td>
                        <td className="py-3 text-center font-mono font-bold text-slate-600">{p.size || "Default"}</td>
                        <td className="py-3 text-right font-mono font-black text-rose-600">{p.stockQuantity} шт.</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
