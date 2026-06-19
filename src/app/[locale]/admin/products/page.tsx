"use client";

import React, { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ProductDetailsDto } from "@/types/api.generated";
import { Search, Plus, Edit2, Trash2, SlidersHorizontal, Check, X, ShieldAlert } from "lucide-react";
import { useAdminProducts } from "@/hooks/useProducts";
import { useDeleteProduct, useToggleProductVisibility } from "@/hooks/useAdminMutations";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function AdminProductsPage({ params }: PageProps) {
  const { locale } = use(params);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLeague, setSelectedLeague] = useState("all");

  const { data: response, isLoading } = useAdminProducts({ isDeleted: false });
  const products = response?.data?.items || [];

  const deleteProduct = useDeleteProduct();
  const toggleVisibility = useToggleProductVisibility();

  // Get unique leagues for filter dropdown
  const leagues = Array.from(new Set(products.map((p) => p.league || "").filter(Boolean)));

  const handleDelete = (id: string) => {
    if (confirm("Вы действительно хотите удалить этот товар?")) {
      deleteProduct.mutate(id);
    }
  };

  const toggleActive = (id: string, currentStatus: boolean) => {
    toggleVisibility.mutate({ id, isActive: !currentStatus });
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      (p.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (p.sku?.toLowerCase() || "").includes(searchQuery.toLowerCase());
    const matchesLeague =
      selectedLeague === "all" || p.league === selectedLeague;
    return matchesSearch && matchesLeague;
  });

  return (
    <div className="bg-white min-h-screen py-10 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-650" />
              <span>Управление товарами</span>
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              Добавление, редактирование и управление активностью товаров на витрине
            </p>
          </div>
          <Link
            href={`/${locale}/admin/products/new`}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3.5 bg-slate-900 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Добавить джерси</span>
          </Link>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50 border border-slate-100 rounded-2xl p-4">
          {/* Search bar */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 stroke-[1.5]" />
            <input
              type="text"
              placeholder="Поиск по названию или SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-3 bg-white border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-hidden rounded-xl transition-all"
            />
          </div>

          {/* League Dropdown Filter */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="text-[10px] font-black text-slate-450 uppercase tracking-wider hidden md:inline shrink-0">
              Лига:
            </span>
            <select
              value={selectedLeague}
              onChange={(e) => setSelectedLeague(e.target.value)}
              className="w-full md:w-56 text-xs p-3 bg-white border border-slate-200 focus:border-slate-900 outline-hidden rounded-xl transition-all font-bold text-slate-700"
            >
              <option value="all">Все лиги</option>
              {leagues.map((league) => (
                <option key={league} value={league}>
                  {league}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table Container */}
        <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-450 uppercase tracking-widest">
                  <th className="py-4 px-6 select-none">Фото</th>
                  <th className="py-4 px-6 select-none">Название / SKU</th>
                  <th className="py-4 px-6 select-none">Лига / Команда</th>
                  <th className="py-4 px-6 select-none">Бренд</th>
                  <th className="py-4 px-6 select-none">Цена</th>
                  <th className="py-4 px-6 text-center select-none">Скидка</th>
                  <th className="py-4 px-6 text-center select-none">Статус</th>
                  <th className="py-4 px-6 text-right select-none">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-bold uppercase tracking-wider">
                      Товары не найдены
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const mainImageObj = product.images?.find((img) => img.isMain) || product.images?.[0];
                    const imageUrl = mainImageObj?.imageUrl || null;

                    const hasDiscount = product.variants?.some((v) => v.priceOverride !== null) || false;

                    return (
                      <tr key={product.id} className="hover:bg-slate-50/20 transition-colors">
                        {/* Image */}
                        <td className="py-4 px-6 shrink-0">
                          <div className="relative h-10 w-10 bg-slate-50 border border-slate-100 rounded-lg overflow-hidden flex items-center justify-center">
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={product.name || "Jersey"}
                                fill
                                sizes="40px"
                                className="object-contain p-1"
                              />
                            ) : (
                              <span className="text-[8px] font-bold text-slate-400 uppercase text-center leading-none">Нет фото</span>
                            )}
                          </div>
                        </td>

                        {/* Name / SKU */}
                        <td className="py-4 px-6">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-800 block line-clamp-1">
                              {product.name}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">
                              {product.sku || "N/A"}
                            </span>
                          </div>
                        </td>

                        {/* League / Team */}
                        <td className="py-4 px-6 text-slate-600 font-medium">
                          <div className="space-y-0.5">
                            <span className="block">{product.league}</span>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                              {product.teamName}
                            </span>
                          </div>
                        </td>

                        {/* Brand */}
                        <td className="py-4 px-6 font-bold text-slate-600">
                          {product.brand}
                        </td>

                        {/* Price */}
                        <td className="py-4 px-6 font-bold font-mono text-slate-900">
                          {product.basePrice.toFixed(2)} ₼
                        </td>

                        {/* Discount */}
                        <td className="py-4 px-6 text-center">
                          {hasDiscount ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-50 text-red-650 border border-red-100">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          ) : (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-50 text-slate-350 border border-slate-100">
                              <X className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </td>

                        {/* Status (isActive) */}
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => toggleActive(product.id, product.isActive)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 cursor-pointer"
                          >
                            <span className={`h-2 w-2 rounded-full ${
                              product.isActive ? "bg-emerald-500" : "bg-slate-350"
                            }`} />
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                              product.isActive ? "text-emerald-700" : "text-slate-450"
                            }`}>
                              {product.isActive ? "Активен" : "Скрыт"}
                            </span>
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              href={`/${locale}/admin/products/edit/${product.id}`}
                              className="p-2 text-slate-455 hover:text-slate-950 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer block"
                              title="Редактировать"
                            >
                              <Edit2 className="h-4 w-4 stroke-[1.5]" />
                            </Link>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="p-2 text-slate-450 hover:text-red-600 hover:bg-red-50/50 rounded-lg transition-colors cursor-pointer"
                              title="Удалить"
                            >
                              <Trash2 className="h-4 w-4 stroke-[1.5]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
