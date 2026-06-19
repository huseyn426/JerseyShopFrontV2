"use client";

import React, { use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useCartStore, useCartItems } from "@/store/useCartStore";
import { ShoppingBag, ChevronLeft, CreditCard } from "lucide-react";
import { ProductSize, CreateOrderDto, CreateOrderItemDto, CreateShippingAddressDto, ShippingAddressDto } from "@/types/api.generated";
import apiClient from "@/lib/api/client";
import ordersApi from "@/lib/api/orders";
import toast from "react-hot-toast";
import { ApiResponse } from "@/types/api.generated";

interface CheckoutFormInput {
  name: string;
  phone: string;
  city: string;
  address: string;
  country: string;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

const sizeStringMap: Record<ProductSize, string> = {
  [ProductSize.S]: "S",
  [ProductSize.M]: "M",
  [ProductSize.L]: "L",
  [ProductSize.XL]: "XL",
  [ProductSize.XXL]: "XXL",
  [ProductSize.XXXL]: "XXXL",
};

export default function CheckoutPage({ params }: PageProps) {
  const { locale } = use(params);
  const router = useRouter();
  const items = useCartItems();
  const clearCart = useCartStore((state) => state.clearCart);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput>({
    defaultValues: {
      name: "",
      phone: "",
      city: "",
      address: "",
      country: "Azerbaijan",
    },
  });

  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);

  const onSubmit = async (data: CheckoutFormInput) => {
    try {
      // 1. Create shipping address via POST /api/v1/Addresses
      const addressDto: CreateShippingAddressDto = {
        country: data.country,
        city: data.city,
        regionState: "N/A",
        postalCode: "AZ1000",
        street: data.address,
        houseNumber: "N/A",
        apartment: "N/A",
        recipientName: data.name,
        phoneNumber: data.phone,
        isDefault: false,
      };

      const addressResponse = await apiClient.post<ApiResponse<ShippingAddressDto>>("/Addresses", addressDto);
      const addressId = addressResponse.data?.data?.id;

      if (!addressId) {
        throw new Error("Не удалось сохранить адрес доставки на сервере");
      }

      // 2. Create the order using ordersApi.create
      const orderItems: CreateOrderItemDto[] = items.map((item) => ({
        productVariantId: item.productVariant.id,
        quantity: item.quantity,
      }));

      const orderDto: CreateOrderDto = {
        shippingAddressId: addressId,
        shippingAddress: data.address,
        shippingCity: data.city,
        shippingCountry: data.country,
        notes: "Заказ оформлен через Next.js корзину",
        items: orderItems,
      };

      const orderResponse = await ordersApi.create(orderDto);
      
      if (orderResponse.success) {
        toast.success("Заказ успешно оформлен!");
        clearCart();
        router.push(`/${locale}/payment-success`);
      } else {
        throw new Error(orderResponse.message || "Ошибка при создании заказа");
      }
    } catch (err: any) {
      console.error("Checkout submission failed:", err);
      toast.error(err.message || "Не удалось оформить заказ. Попробуйте еще раз.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white min-h-[70vh] flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="inline-flex p-4 rounded-full bg-slate-50 border border-slate-100 text-slate-400">
            <ShoppingBag className="h-8 w-8 stroke-[1.2]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest">
              Ваша корзина пуста
            </h1>
            <p className="text-slate-500 text-sm">
              Пожалуйста, выберите хотя бы одну джерси в каталоге, чтобы приступить к оформлению заказа.
            </p>
          </div>
          <Link
            href={`/${locale}/catalog`}
            className="inline-block w-full py-4 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-red-600 transition-colors duration-300"
          >
            Вернуться к покупкам
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-12 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center">
          <Link
            href={`/${locale}/catalog`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-wider transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Вернуться в каталог</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Side: Delivery Details Form */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest">
                Оформление заказа
              </h2>
              <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
                Заполните адрес доставки и контактные данные
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              {/* Name field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Имя и фамилия *
                </label>
                <input
                  type="text"
                  placeholder="Иван Иванов"
                  className={`w-full text-sm p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("name", {
                    required: "Пожалуйста, введите имя и фамилию",
                    minLength: {
                      value: 3,
                      message: "Имя должно содержать не менее 3 символов",
                    },
                  })}
                />
                {errors.name && (
                  <p className="text-[11px] font-bold text-red-600 uppercase tracking-wide">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Phone field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Номер телефона *
                </label>
                <input
                  type="tel"
                  placeholder="+994 (50) 000-00-00"
                  className={`w-full text-sm p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.phone
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("phone", {
                    required: "Пожалуйста, введите номер телефона",
                    pattern: {
                      value: /^[\d\s()+-]{7,20}$/,
                      message: "Пожалуйста, введите корректный номер телефона",
                    },
                  })}
                />
                {errors.phone && (
                  <p className="text-[11px] font-bold text-red-600 uppercase tracking-wide">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* City field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Город *
                </label>
                <input
                  type="text"
                  placeholder="Баку / Сумгаит / Гянджа"
                  className={`w-full text-sm p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.city
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("city", {
                    required: "Пожалуйста, укажите город доставки",
                  })}
                />
                {errors.city && (
                  <p className="text-[11px] font-bold text-red-600 uppercase tracking-wide">
                    {errors.city.message}
                  </p>
                )}
              </div>

              {/* Country field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Страна *
                </label>
                <input
                  type="text"
                  placeholder="Азербайджан"
                  className={`w-full text-sm p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.country
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("country", {
                    required: "Пожалуйста, укажите страну доставки",
                  })}
                />
                {errors.country && (
                  <p className="text-[11px] font-bold text-red-600 uppercase tracking-wide">
                    {errors.country.message}
                  </p>
                )}
              </div>

              {/* Address field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Адрес доставки *
                </label>
                <textarea
                  rows={3}
                  placeholder="Улица, дом, квартира / офис"
                  className={`w-full text-sm p-3.5 border rounded-xl bg-white outline-hidden transition-all resize-none ${
                    errors.address
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("address", {
                    required: "Пожалуйста, введите точный адрес доставки",
                  })}
                />
                {errors.address && (
                  <p className="text-[11px] font-bold text-red-600 uppercase tracking-wide">
                    {errors.address.message}
                  </p>
                )}
              </div>

              {/* Pay button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors duration-300 disabled:bg-slate-300 disabled:cursor-not-allowed cursor-pointer"
              >
                <CreditCard className="h-4 w-4 stroke-[1.5]" />
                <span>{isSubmitting ? "Обработка..." : "Оплатить заказ"}</span>
              </button>
            </form>
          </div>

          {/* Right Side: Order Summary */}
          <div className="lg:col-span-5 bg-slate-50/50 border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
              Ваш заказ
            </h3>

            {/* List of items */}
            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto pr-2 space-y-4">
              {items.map((item) => {
                const sizeLabel = sizeStringMap[item.productVariant.size] || "M";
                const imageUrl = item.product.mainImageUrl || null;

                return (
                  <div key={item.id} className="flex gap-4 pt-4 first:pt-0">
                    <div className="relative h-16 w-16 bg-white border border-slate-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={item.product.name || "Jersey"}
                          fill
                          sizes="64px"
                          className="object-contain p-1.5"
                        />
                      ) : (
                        <span className="text-[8px] font-bold text-slate-400 uppercase text-center leading-none">Нет фото</span>
                      )}
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-2">
                          {item.product.name}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          Размер: {sizeLabel} • Кол-во: {item.quantity} шт.
                        </p>
                      </div>
                      <span className="text-xs font-black text-slate-900 font-mono mt-1 block">
                        {item.totalPrice.toFixed(2)} ₼
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Price breakdown */}
            <div className="pt-6 border-t border-slate-150 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Подитог</span>
                <span className="font-black text-slate-850 font-mono">{subtotal.toFixed(2)} ₼</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Доставка</span>
                <span className="font-black text-slate-850 uppercase tracking-wider">Бесплатно</span>
              </div>
              <div className="h-px bg-slate-150 my-2" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">Всего к оплате</span>
                <span className="text-lg font-black text-slate-950 font-mono">{subtotal.toFixed(2)} ₼</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
