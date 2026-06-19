"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCartStore, useCartItems } from "@/store/useCartStore";
import { ProductSize } from "@/types/api.generated";
import { getDictionary } from "@/lib/dictionary";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// Convert ProductSize enum back to string representations
const sizeStringMap: Record<ProductSize, string> = {
  [ProductSize.S]: "S",
  [ProductSize.M]: "M",
  [ProductSize.L]: "L",
  [ProductSize.XL]: "XL",
  [ProductSize.XXL]: "XXL",
  [ProductSize.XXXL]: "XXXL",
};

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) || "ru";
  const dict = getDictionary(locale);

  const items = useCartItems();
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  // Compute total price
  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.totalPrice, 0);
  }, [items]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-slate-100 z-50 animate-in slide-in-from-right duration-250">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <ShoppingBag className="h-4.5 w-4.5 text-red-600 stroke-[1.5]" />
            <span>{dict.cart.title}</span>
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
              <ShoppingBag className="h-10 w-10 text-slate-300 stroke-[1.2]" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{dict.cart.empty}</p>
              <button
                onClick={onClose}
                className="text-xs font-black text-red-650 hover:underline uppercase tracking-wider cursor-pointer"
              >
                {dict.cart.backToCatalog}
              </button>
            </div>
          ) : (
            items.map((item) => {
              const sizeLabel = sizeStringMap[item.productVariant.size] || "M";
              
              // Handle image URL
              const imageUrl = item.product.mainImageUrl || null;

              return (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 border border-slate-100 rounded-xl bg-white hover:border-slate-200 transition-all"
                >
                  {/* Product image */}
                  <div className="relative h-20 w-20 bg-slate-50/50 rounded-lg overflow-hidden border border-slate-100 shrink-0 flex items-center justify-center">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={item.product.name || "Jersey"}
                        fill
                        sizes="80px"
                        className="object-contain p-2"
                      />
                    ) : (
                      <span className="text-[9px] font-bold text-slate-400 uppercase text-center leading-none">Нет фото</span>
                    )}
                  </div>

                  {/* Info details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-2">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeItem(item.product.id, sizeLabel)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        <span>{item.product.brand || "JERSEYSHOP"}</span>
                        <span>•</span>
                        <span>{dict.cart.sizeLabel}{sizeLabel}</span>
                      </div>
                    </div>

                    {/* Quantity & price rows */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-slate-200 rounded-md bg-white">
                        <button
                          onClick={() => updateQuantity(item.product.id, sizeLabel, item.quantity - 1)}
                          className="p-1 hover:text-red-600 transition-colors text-slate-500 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                        <span className="px-2 text-xs font-black text-slate-800 min-w-6 text-center font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, sizeLabel, item.quantity + 1)}
                          disabled={item.quantity >= item.productVariant.stockQuantity}
                          className="p-1 hover:text-red-650 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-slate-500 transition-colors text-slate-500 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                      
                      <span className="text-xs font-black text-slate-900 font-mono">
                        {item.totalPrice.toFixed(2)} ₼
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        {items.length > 0 && (
          <div className="p-6 border-t border-slate-100 space-y-4 bg-slate-50/50">
            <div className="flex items-center justify-between text-slate-900">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{dict.cart.subtotal}</span>
              <span className="text-lg font-black font-mono text-slate-900">
                {subtotal.toFixed(2)} ₼
              </span>
            </div>

            <button
              onClick={() => {
                onClose();
                router.push(`/${locale}/checkout`);
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-900 hover:bg-red-650 text-white text-xs font-bold uppercase tracking-widest rounded-md transition-colors cursor-pointer"
            >
              <span>{dict.cart.checkoutBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
