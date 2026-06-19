"use client";

import React, { use, useEffect } from "react";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function PaymentSuccessPage({ params }: PageProps) {
  const { locale } = use(params);
  const clearCart = useCartStore((state) => state.clearCart);

  // Clear the shopping cart upon successful checkout landing
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="bg-white min-h-[75vh] flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Success Icon */}
        <div className="inline-flex p-4 rounded-full bg-slate-50 border border-slate-100 text-red-600">
          <CheckCircle className="h-10 w-10 stroke-[1.2]" />
        </div>

        {/* Text Details */}
        <div className="space-y-2">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest">
            Спасибо за заказ!
          </h1>
          <p className="text-slate-500 text-sm">
            Ваш заказ успешно принят и передан в службу сборки. В ближайшее время наш менеджер свяжется с вами для подтверждения доставки.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Link
            href={`/${locale}/catalog`}
            className="inline-block w-full py-4 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-red-600 transition-colors duration-300"
          >
            Вернуться на главную
          </Link>
        </div>

      </div>
    </div>
  );
}
