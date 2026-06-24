"use client";

import React, { use } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useProfile } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import ordersApi from "@/lib/api/orders";
import { OrderDto, OrderStatus, PaymentStatus } from "@/types/api.generated";
import { User, Mail, Phone, MapPin, Package, Calendar, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function ProfilePage({ params }: PageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);
  const router = useRouter();
  
  const { user: profile, isLoading: isProfileLoading, logout, isAdmin } = useProfile();

  const { data: ordersData, isLoading: isOrdersLoading } = useQuery({
    queryKey: ["orders", "my"],
    queryFn: () => ordersApi.getMyOrders(),
    enabled: !!profile,
  });

  // Protect client-side page
  React.useEffect(() => {
    if (!isProfileLoading && !profile) {
      router.push(`/${locale}/login`);
    }
  }, [profile, isProfileLoading, router, locale]);

  // Status labels helpers
  const getOrderStatusLabel = (status: OrderStatus) => {
    if (locale === "ru") {
      switch (status) {
        case OrderStatus.Pending: return "В ожидании";
        case OrderStatus.Approved: return "Подтвержден";
        case OrderStatus.Processing: return "В обработке";
        case OrderStatus.Shipped: return "Отправлен";
        case OrderStatus.Delivered: return "Доставлен";
        case OrderStatus.Cancelled: return "Отменен";
        case OrderStatus.Refunded: return "Возвращен";
        default: return "Неизвестно";
      }
    } else if (locale === "en") {
      switch (status) {
        case OrderStatus.Pending: return "Pending";
        case OrderStatus.Approved: return "Approved";
        case OrderStatus.Processing: return "Processing";
        case OrderStatus.Shipped: return "Shipped";
        case OrderStatus.Delivered: return "Delivered";
        case OrderStatus.Cancelled: return "Cancelled";
        case OrderStatus.Refunded: return "Refunded";
        default: return "Unknown";
      }
    } else { // default "az"
      switch (status) {
        case OrderStatus.Pending: return "Gözləmədə";
        case OrderStatus.Approved: return "Təsdiqlənib";
        case OrderStatus.Processing: return "Emal olunur";
        case OrderStatus.Shipped: return "Göndərilib";
        case OrderStatus.Delivered: return "Çatdırılıb";
        case OrderStatus.Cancelled: return "Ləğv edilib";
        case OrderStatus.Refunded: return "Geri qaytarılıb";
        default: return "Naməlum";
      }
    }
  };

  const getPaymentStatusLabel = (status: PaymentStatus) => {
    if (locale === "ru") {
      switch (status) {
        case PaymentStatus.Pending: return "Ожидает оплаты";
        case PaymentStatus.Paid: return "Оплачен";
        case PaymentStatus.Failed: return "Ошибка оплаты";
        case PaymentStatus.Refunded: return "Возвращен";
        default: return "Неизвестно";
      }
    } else if (locale === "en") {
      switch (status) {
        case PaymentStatus.Pending: return "Pending Payment";
        case PaymentStatus.Paid: return "Paid";
        case PaymentStatus.Failed: return "Payment Failed";
        case PaymentStatus.Refunded: return "Refunded";
        default: return "Unknown";
      }
    } else { // default "az"
      switch (status) {
        case PaymentStatus.Pending: return "Ödəniş gözlənilir";
        case PaymentStatus.Paid: return "Ödənilib";
        case PaymentStatus.Failed: return "Ödəniş xətası";
        case PaymentStatus.Refunded: return "Geri qaytarılıb";
        default: return "Naməlum";
      }
    }
  };

  // Status badges helpers
  const getOrderStatusBadge = (status: OrderStatus) => {
    const label = getOrderStatusLabel(status);
    let colorClasses = "text-slate-700 bg-slate-50 border-slate-100";
    let Icon = Clock;

    if (status === OrderStatus.Delivered) {
      colorClasses = "text-emerald-700 bg-emerald-50 border-emerald-100";
      Icon = CheckCircle2;
    } else if (status === OrderStatus.Processing || status === OrderStatus.Approved || status === OrderStatus.Shipped) {
      colorClasses = "text-blue-700 bg-blue-50 border-blue-100";
      Icon = Clock;
    } else if (status === OrderStatus.Pending) {
      colorClasses = "text-amber-700 bg-amber-50 border-amber-100";
      Icon = Clock;
    } else if (status === OrderStatus.Cancelled || status === OrderStatus.Refunded) {
      colorClasses = "text-red-700 bg-red-50 border-red-100";
      Icon = AlertTriangle;
    }

    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-black border rounded-md px-2.5 py-1 uppercase tracking-wider ${colorClasses}`}>
        <Icon className="h-3 w-3" />
        <span>{label}</span>
      </span>
    );
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    const label = getPaymentStatusLabel(status);
    let colorClasses = "text-slate-700 bg-slate-50 border-slate-100";

    if (status === PaymentStatus.Paid) {
      colorClasses = "text-emerald-700 bg-emerald-50 border-emerald-100";
    } else if (status === PaymentStatus.Pending) {
      colorClasses = "text-amber-700 bg-amber-50 border-amber-100";
    } else if (status === PaymentStatus.Failed || status === PaymentStatus.Refunded) {
      colorClasses = "text-red-700 bg-red-50 border-red-100";
    }

    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-black border rounded-md px-2.5 py-1 uppercase tracking-wider ${colorClasses}`}>
        <span>{label}</span>
      </span>
    );
  };

  const resolveProductImageUrl = (url: string | null | undefined) => {
    if (!url) return "/images/jersey-placeholder.png";
    if (url.startsWith("http") || url.startsWith("data:")) return url;
    if (url.startsWith("/uploads")) {
      return url;
    }
    if (url.startsWith("uploads")) {
      return `/${url}`;
    }
    return url;
  };

  if (isProfileLoading || isOrdersLoading) {
    return (
      <div className="bg-white min-h-screen py-12 px-4 md:px-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const orders = ordersData?.data?.items || [];

  const profileName = profile
    ? `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || profile.email?.split("@")[0] || ""
    : dict.profile.roleGuest;
  const profileRole = isAdmin ? dict.profile.roleAdmin : dict.profile.roleUser;
  const profileEmail = profile?.email || "";

  return (
    <div className="bg-white min-h-screen py-12 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-widest">
            {dict.profile.title}
          </h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            {dict.profile.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Personal Information Card */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-800">
                <User className="h-5 w-5 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                  {profileName.toUpperCase()}
                </h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {profileRole}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              
              {/* Email */}
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">{dict.profile.email}</span>
                  <span className="text-xs text-slate-800">{profileEmail || (locale === "ru" ? "Не указан" : "Qeyd olunmayıb")}</span>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">{dict.profile.phone}</span>
                  <span className="text-xs text-slate-800">{profile.phoneNumber || (locale === "ru" ? "Не указан" : "Qeyd olunmayıb")}</span>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <span className="block text-[10px] font-black text-slate-400 uppercase tracking-wider">{dict.profile.defaultAddress}</span>
                  <span className="text-xs text-slate-850">
                    {profile.country || profile.city || profile.address
                      ? [profile.country, profile.city, profile.address].filter(Boolean).join(", ")
                      : (locale === "ru" ? "Адрес не указан" : "Ünvan qeyd olunmayıb")}
                  </span>
                </div>
              </div>

            </div>

            {/* Logout button */}
            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  logout();
                }}
                className="w-full text-center py-3 border border-slate-200 hover:border-red-655 hover:text-red-655 rounded-xl text-xs font-bold text-slate-700 uppercase tracking-wider transition-colors cursor-pointer"
              >
                {dict.profile.logoutBtn}
              </button>
            </div>
          </div>

          {/* Right Column: Order History */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Package className="h-4.5 w-4.5 text-red-600 stroke-[1.5]" />
              <span>{dict.profile.ordersTitle} ({orders.length})</span>
            </h2>

            {orders.length === 0 ? (
              <div className="border border-slate-100 rounded-2xl p-10 text-center space-y-3 bg-slate-50/20">
                <Package className="h-8 w-8 text-slate-350 mx-auto stroke-[1.2]" />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{dict.profile.noOrders}</p>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => {
                  const formattedDate = new Date(order.orderDate).toLocaleDateString(
                    locale === "az" ? "az-AZ" : locale === "ru" ? "ru-RU" : "en-US",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  );

                  return (
                    <div key={order.id} className="border border-slate-100 bg-white rounded-2xl overflow-hidden hover:border-slate-200 transition-colors">
                      
                      {/* Order Header Info */}
                      <div className="bg-slate-50/50 p-4 md:p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-slate-900 font-mono">
                              {dict.profile.orderNum}{order.id ? order.id.replace(/-/g, "").slice(0, 8).toUpperCase() : ""}
                            </span>
                            {getOrderStatusBadge(order.status)}
                            {getPaymentStatusBadge(order.paymentStatus)}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-450 font-bold uppercase tracking-wider">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{formattedDate}</span>
                            {order.trackingNumber && (
                              <>
                                <span>•</span>
                                <span>{dict.profile.orderTracking}{order.trackingNumber}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dict.profile.orderTotal}</span>
                          <span className="text-sm font-black font-mono text-slate-900">{order.totalAmount.toFixed(2)} ₼</span>
                        </div>
                      </div>

                      {/* Order Items list */}
                      <div className="p-4 md:p-6 divide-y divide-slate-100">
                        {order.items?.map((item) => (
                          <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                            <div className="relative h-12 w-12 bg-slate-50 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-slate-100">
                              <Image
                                src={resolveProductImageUrl(item.productImageUrl)}
                                alt={item.productName || "Jersey"}
                                fill
                                sizes="48px"
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="flex-1 flex flex-wrap justify-between items-center gap-2">
                              <div className="space-y-0.5">
                                <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                                  {item.productName}
                                </h4>
                                <div className="flex items-center gap-2 text-[10px] text-slate-450 font-bold uppercase tracking-wider">
                                  <span>{dict.profile.sizeLabel}{item.productSize}</span>
                                  <span>•</span>
                                  <span>{dict.profile.quantityLabel}{item.quantity} {dict.profile.pcs}</span>
                                </div>
                              </div>
                              <span className="text-xs font-black text-slate-900 font-mono">
                                {item.unitPrice.toFixed(2)} ₼
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
