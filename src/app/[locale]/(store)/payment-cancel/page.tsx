"use client";

import React, { use } from "react";
import Link from "next/link";
import { XCircle } from "lucide-react";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function PaymentCancelPage({ params }: PageProps) {
  const { locale } = use(params);

  return (
    <div className="bg-white min-h-[75vh] flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Cancel/Error Icon */}
        <div className="inline-flex p-4 rounded-full bg-slate-50 border border-slate-100 text-slate-500">
          <XCircle className="h-10 w-10 stroke-[1.2]" />
        </div>

        {/* Text Details */}
        <div className="space-y-2">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest">
            Оплата отменена
          </h1>
          <p className="text-slate-500 text-sm">
            Процесс оформления заказа или оплаты был прерван. Вы можете попробовать оформить заказ заново, проверив корзину.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col gap-3">
          <Link
            href={`/${locale}/checkout`}
            className="inline-block w-full py-4 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-red-650 transition-colors duration-300"
          >
            Вернуться к оформлению
          </Link>
          <Link
            href={`/${locale}/catalog`}
            className="inline-block w-full py-4 bg-white border border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-colors duration-300"
          >
            В каталог
          </Link>
        </div>

      </div>
    </div>
  );
}
