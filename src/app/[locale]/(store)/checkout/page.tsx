"use client";

import React, { use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useCartStore, useCartItems } from "@/store/useCartStore";
import { ShoppingBag, ChevronLeft, CreditCard } from "lucide-react";
import { ProductSize, CreateOrderDto, CreateOrderItemDto, CreateShippingAddressDto, ShippingAddressDto, PaymentSessionResultDto } from "@/types/api.generated";
import apiClient from "@/lib/api/client";
import ordersApi from "@/lib/api/orders";
import toast from "react-hot-toast";
import { ApiResponse } from "@/types/api.generated";
import { getDictionary } from "@/lib/dictionary";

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
  const dict = getDictionary(locale);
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
      country: locale === "az" ? "Azərbaycan" : locale === "en" ? "Azerbaijan" : "Азербайджан",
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

      let addressId: string | null = null;
      try {
        const addressResponse = await apiClient.post<ApiResponse<ShippingAddressDto>>("/Addresses", addressDto);
        addressId = addressResponse.data?.data?.id || null;
      } catch (addrErr) {
        console.warn("Could not save address to profile, using inline address instead:", addrErr);
      }

      // 1.5 Sync local Zustand cart with database cart to avoid "Cannot checkout with an empty cart"
      try {
        await apiClient.delete("/Cart");
        for (const item of items) {
          await apiClient.post("/Cart", {
            productVariantId: item.productVariant.id,
            quantity: item.quantity,
          });
        }
      } catch (syncErr: any) {
        console.error("Cart database synchronization failed:", syncErr);
        throw new Error(syncErr.message || (locale === "az" ? "Səbəti serverlə sinxronlaşdırmaq mümkün olmadı. Zəhmət olmasa yenidən cəhd edin." : locale === "en" ? "Failed to synchronize cart with the server. Please try again." : "Не удалось синхронизировать корзину с сервером. Пожалуйста, попробуйте еще раз."));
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
        notes: locale === "az" ? "Sifariş Next.js səbəti vasitəsilə rəsmiləşdirilib" : locale === "en" ? "Order placed via Next.js cart" : "Заказ оформлен через Next.js корзину",
        items: orderItems,
      };

      const orderResponse = await ordersApi.create(orderDto);
      
      if (orderResponse.success && orderResponse.data?.id) {
        const orderId = orderResponse.data.id;
        toast.success(dict.checkout.successToast);

        // Generate a unique idempotency key for payment session creation
        const idempotencyKey = typeof window !== "undefined" && window.crypto?.randomUUID 
          ? window.crypto.randomUUID() 
          : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
        
        // Call the backend to create a Stripe checkout session
        const sessionResponse = await apiClient.post<ApiResponse<PaymentSessionResultDto>>(
          "/Payments/checkout-session",
          {
            orderId,
            successUrl: `${origin}/${locale}/payment-success`,
            cancelUrl: `${origin}/${locale}/payment-cancel`,
          },
          {
            headers: {
              "X-Idempotency-Key": idempotencyKey,
            },
          }
        );

        const checkoutUrl = sessionResponse.data?.data?.checkoutUrl;

        if (checkoutUrl) {
          window.location.href = checkoutUrl;
        } else {
          throw new Error(locale === "az" ? "Ödəniş xidmətindən ödəniş linki alınmadı." : locale === "en" ? "Failed to obtain payment link from the payment service." : "Не удалось получить ссылку на оплату от платежного сервиса");
        }
      } else {
        throw new Error(orderResponse.message || (locale === "az" ? "Sifariş yaradılarkən xəta baş verdi" : locale === "en" ? "Error creating the order" : "Ошибка при создании заказа"));
      }
    } catch (err: any) {
      console.error("Checkout submission failed:", err);
      toast.error(err.message || (locale === "az" ? "Sifarişi rəsmiləşdirmək mümkün olmadı. Yenidən cəhd edin." : locale === "en" ? "Failed to place the order. Please try again." : "Не удалось оформить заказ. Попробуйте еще раз."));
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
              {dict.checkout.emptyTitle}
            </h1>
            <p className="text-slate-500 text-sm">
              {dict.checkout.emptyDesc}
            </p>
          </div>
          <Link
            href={`/${locale}/catalog`}
            className="inline-block w-full py-4 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-red-600 transition-colors duration-300"
          >
            {dict.checkout.backToCatalog}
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
            <span>{dict.checkout.backToCatalogLink}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Side: Delivery Details Form */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-4 sm:p-6 md:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest">
                {dict.checkout.title}
              </h2>
              <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
                {dict.checkout.subtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              {/* Name field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  {dict.checkout.fullNameLabel}
                </label>
                <input
                  type="text"
                  placeholder={dict.checkout.fullNamePlaceholder}
                  className={`w-full text-sm p-3 md:p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("name", {
                    required: dict.checkout.fullNameRequired,
                    minLength: {
                      value: 3,
                      message: dict.checkout.fullNameMin,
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
                  {dict.checkout.phoneLabel}
                </label>
                <input
                  type="tel"
                  placeholder={dict.checkout.phonePlaceholder}
                  className={`w-full text-sm p-3 md:p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.phone
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("phone", {
                    required: dict.checkout.phoneRequired,
                    pattern: {
                      value: /^[\d\s()+-]{7,20}$/,
                      message: dict.checkout.phonePattern,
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
                  {dict.checkout.cityLabel}
                </label>
                <input
                  type="text"
                  placeholder={dict.checkout.cityPlaceholder}
                  className={`w-full text-sm p-3 md:p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.city
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("city", {
                    required: dict.checkout.cityRequired,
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
                  {dict.checkout.countryLabel}
                </label>
                <input
                  type="text"
                  placeholder={dict.checkout.countryPlaceholder}
                  className={`w-full text-sm p-3 md:p-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.country
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("country", {
                    required: dict.checkout.countryRequired,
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
                  {dict.checkout.addressLabel}
                </label>
                <textarea
                  rows={3}
                  placeholder={dict.checkout.addressPlaceholder}
                  className={`w-full text-sm p-3 md:p-3.5 border rounded-xl bg-white outline-hidden transition-all resize-none ${
                    errors.address
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("address", {
                    required: dict.checkout.addressRequired,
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
                <span>
                  {isSubmitting 
                    ? (locale === "az" ? "Gözləyin..." : locale === "en" ? "Processing..." : "Обработка...") 
                    : dict.checkout.submitBtn}
                </span>
              </button>
            </form>
          </div>

          {/* Right Side: Order Summary */}
          <div className="lg:col-span-5 bg-slate-50/50 border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
              {dict.checkout.yourOrder}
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
                          {dict.checkout.sizeLabel}: {sizeLabel} • {dict.checkout.qtyLabel}: {item.quantity} {dict.checkout.pcs}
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
                <span className="font-bold text-slate-400 uppercase tracking-wider">{dict.checkout.subtotal}</span>
                <span className="font-black text-slate-850 font-mono">{subtotal.toFixed(2)} ₼</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider">{dict.checkout.delivery}</span>
                <span className="font-black text-slate-850 uppercase tracking-wider">{dict.checkout.free}</span>
              </div>
              <div className="h-px bg-slate-150 my-2" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">{dict.checkout.total}</span>
                <span className="text-lg font-black text-slate-950 font-mono">{subtotal.toFixed(2)} ₼</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
