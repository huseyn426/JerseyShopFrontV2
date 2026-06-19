"use client";

import React, { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ordersApi from "@/lib/api/orders";
import { OrderStatus, PaymentStatus, OrderDto } from "@/types/api.generated";
import { ShoppingBag, RefreshCw, Eye, Check, X, Ban, Truck } from "lucide-react";
import toast from "react-hot-toast";

interface PageProps {
  params: Promise<{ locale: string }>;
}

const orderStatusLabels: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: "В ожидании",
  [OrderStatus.Approved]: "Подтвержден",
  [OrderStatus.Processing]: "В обработке",
  [OrderStatus.Shipped]: "Отправлен",
  [OrderStatus.Delivered]: "Доставлен",
  [OrderStatus.Cancelled]: "Отменен",
  [OrderStatus.Refunded]: "Возвращен",
};

const orderStatusColors: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: "bg-amber-50 text-amber-700 border-amber-200",
  [OrderStatus.Approved]: "bg-blue-50 text-blue-700 border-blue-200",
  [OrderStatus.Processing]: "bg-indigo-50 text-indigo-700 border-indigo-200",
  [OrderStatus.Shipped]: "bg-purple-50 text-purple-700 border-purple-200",
  [OrderStatus.Delivered]: "bg-emerald-50 text-emerald-700 border-emerald-200",
  [OrderStatus.Cancelled]: "bg-rose-50 text-rose-700 border-rose-200",
  [OrderStatus.Refunded]: "bg-slate-50 text-slate-700 border-slate-200",
};

const paymentStatusLabels: Record<PaymentStatus, string> = {
  [PaymentStatus.Pending]: "Не оплачен",
  [PaymentStatus.Paid]: "Оплачен",
  [PaymentStatus.Failed]: "Ошибка",
  [PaymentStatus.Refunded]: "Возвращен",
};

const paymentStatusColors: Record<PaymentStatus, string> = {
  [PaymentStatus.Pending]: "bg-amber-50 text-amber-700 border-amber-200",
  [PaymentStatus.Paid]: "bg-emerald-50 text-emerald-700 border-emerald-200",
  [PaymentStatus.Failed]: "bg-rose-50 text-rose-700 border-rose-200",
  [PaymentStatus.Refunded]: "bg-slate-50 text-slate-700 border-slate-200",
};

export default function AdminOrdersPage({ params }: PageProps) {
  const { locale } = use(params);
  const queryClient = useQueryClient();

  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [activeOrder, setActiveOrder] = useState<OrderDto | null>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);

  // Fetch orders
  const { data: ordersResponse, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "orders", selectedStatus],
    queryFn: () => {
      const statusParam = selectedStatus === "all" ? undefined : Number(selectedStatus) as OrderStatus;
      return ordersApi.adminGetAll({ status: statusParam });
    },
  });

  const orders = ordersResponse?.data?.items || [];

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ordersApi.adminUpdateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("Статус заказа успешно обновлен");
      if (activeOrder) {
        // Refresh active order details
        refetch();
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Ошибка при обновлении статуса");
    },
  });

  const cancelOrderMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      ordersApi.adminCancel(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("Заказ успешно отменен");
      setIsCancelModalOpen(false);
      setCancelReason("");
      setCancelOrderId(null);
      refetch();
    },
    onError: (err: any) => {
      toast.error(err.message || "Ошибка при отмене заказа");
    },
  });

  const handleUpdateStatus = (id: string, status: OrderStatus) => {
    updateStatusMutation.mutate({ id, status });
  };

  const handleCancelClick = (id: string) => {
    setCancelOrderId(id);
    setIsCancelModalOpen(true);
  };

  const handleCancelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelOrderId || !cancelReason.trim()) return;
    cancelOrderMutation.mutate({ id: cancelOrderId, reason: cancelReason });
  };

  return (
    <div className="bg-white min-h-screen py-10 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-slate-900" />
              <span>Управление заказами</span>
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              Просмотр, обработка статусов и отмена клиентских заказов
            </p>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 hover:border-slate-950 text-slate-700 text-xs font-bold uppercase tracking-widest rounded-xl transition-all bg-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span>Обновить</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between bg-slate-50/50 border border-slate-100 rounded-2xl p-4 gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedStatus("all")}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                selectedStatus === "all"
                  ? "bg-slate-950 text-white border-slate-950"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
              }`}
            >
              Все
            </button>
            {Object.entries(OrderStatus)
              .filter(([key, val]) => typeof val === "number")
              .map(([key, val]) => (
                <button
                  key={val}
                  onClick={() => setSelectedStatus(val.toString())}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                    selectedStatus === val.toString()
                      ? "bg-slate-950 text-white border-slate-950"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                  }`}
                >
                  {orderStatusLabels[val as OrderStatus]}
                </button>
              ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Orders Table Panel */}
          <div className={`border border-slate-100 rounded-2xl overflow-hidden bg-white ${activeOrder ? "lg:col-span-2" : "lg:col-span-3"}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-455 uppercase tracking-widest">
                    <th className="py-4 px-6">Заказ ID</th>
                    <th className="py-4 px-6">Дата</th>
                    <th className="py-4 px-6">Покупатель</th>
                    <th className="py-4 px-6">Оплата</th>
                    <th className="py-4 px-6">Статус</th>
                    <th className="py-4 px-6 text-right">Сумма</th>
                    <th className="py-4 px-6 text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-bold uppercase tracking-wider animate-pulse">
                        Загрузка заказов...
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-bold uppercase tracking-wider">
                        Заказы не найдены
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => setActiveOrder(order)}
                        className={`hover:bg-slate-50/20 transition-colors cursor-pointer ${
                          activeOrder?.id === order.id ? "bg-slate-50/50" : ""
                        }`}
                      >
                        <td className="py-4 px-6 font-mono font-bold text-slate-800">
                          #{order.id.substring(0, 8)}
                        </td>
                        <td className="py-4 px-6 text-slate-500">
                          {new Date(order.orderDate).toLocaleDateString(locale, {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-800">
                            {order.shippingSnapshot?.recipientName || "Guest User"}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {order.shippingSnapshot?.phoneNumber || ""}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex px-2 py-1 border rounded-md text-[10px] font-black uppercase tracking-wider ${paymentStatusColors[order.paymentStatus]}`}>
                            {paymentStatusLabels[order.paymentStatus]}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex px-2 py-1 border rounded-md text-[10px] font-black uppercase tracking-wider ${orderStatusColors[order.status]}`}>
                            {orderStatusLabels[order.status]}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right font-black font-mono text-slate-900">
                          {(order.totalAmount || 0).toFixed(2)} ₼
                        </td>
                        <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => setActiveOrder(order)}
                              className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg transition-colors cursor-pointer"
                              title="Просмотр деталей"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {order.status !== OrderStatus.Cancelled && order.status !== OrderStatus.Delivered && (
                              <button
                                onClick={() => handleCancelClick(order.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 rounded-lg transition-colors cursor-pointer"
                                title="Отменить заказ"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details Sidebar Panel */}
          {activeOrder && (
            <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/10 space-y-6 lg:col-span-1 animate-in fade-in duration-300">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-950 uppercase tracking-wider">Детали заказа</h3>
                  <span className="text-[9px] font-mono text-slate-400 block font-bold">ID: {activeOrder.id}</span>
                </div>
                <button
                  onClick={() => setActiveOrder(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status Actions */}
              {activeOrder.status !== OrderStatus.Cancelled && activeOrder.status !== OrderStatus.Delivered && (
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Изменить статус:</span>
                  <div className="grid grid-cols-2 gap-2">
                    {activeOrder.status === OrderStatus.Pending && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, OrderStatus.Approved)}
                        className="w-full py-2 bg-slate-950 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer text-center"
                      >
                        Подтвердить
                      </button>
                    )}
                    {activeOrder.status === OrderStatus.Approved && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, OrderStatus.Processing)}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer text-center"
                      >
                        В обработку
                      </button>
                    )}
                    {activeOrder.status === OrderStatus.Processing && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, OrderStatus.Shipped)}
                        className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Отправить</span>
                      </button>
                    )}
                    {activeOrder.status === OrderStatus.Shipped && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, OrderStatus.Delivered)}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors cursor-pointer text-center"
                      >
                        Доставлен
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="space-y-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Содержимое заказа:</span>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {activeOrder.items?.map((item) => (
                    <div key={item.id} className="flex justify-between items-start text-xs border-b border-slate-50/50 pb-2">
                      <div className="space-y-0.5 max-w-[75%]">
                        <span className="font-bold text-slate-850 block line-clamp-2">{item.productName}</span>
                        <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider font-mono">
                          Размер: {item.productSize} • {item.quantity} шт.
                        </span>
                      </div>
                      <span className="font-mono font-bold text-slate-900">
                        {((item.unitPrice || 0) * item.quantity).toFixed(2)} ₼
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Address details */}
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] font-black text-slate-450 uppercase tracking-wider block">Адрес доставки:</span>
                <div className="text-[11px] text-slate-650 space-y-1">
                  <div className="font-bold text-slate-800">{activeOrder.shippingSnapshot?.recipientName}</div>
                  <div>тел. {activeOrder.shippingSnapshot?.phoneNumber}</div>
                  <div className="leading-relaxed">
                    {[
                      activeOrder.shippingSnapshot?.country,
                      activeOrder.shippingSnapshot?.city,
                      activeOrder.shippingSnapshot?.street,
                      activeOrder.shippingSnapshot?.houseNumber ? `д. ${activeOrder.shippingSnapshot.houseNumber}` : null,
                      activeOrder.shippingSnapshot?.apartment ? `кв. ${activeOrder.shippingSnapshot.apartment}` : null,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                </div>
              </div>

              {/* Order Notes */}
              {activeOrder.notes && (
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Комментарий:</span>
                  <p className="text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
                    "{activeOrder.notes}"
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* Cancel Order Reason Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-950 uppercase tracking-wider">Отмена заказа</h3>
              <p className="text-xs text-slate-455">
                Пожалуйста, укажите причину отмены. Клиент получит уведомление об отмене.
              </p>
            </div>
            <form onSubmit={handleCancelSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Причина отмены *
                </label>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Например: Товар отсутствует на складе, или ошибка оплаты"
                  className="w-full text-xs p-3 border border-slate-300 text-slate-950 placeholder-slate-400 focus:border-slate-950 outline-hidden rounded-xl resize-none font-medium"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:border-slate-950 text-slate-600 hover:text-slate-950 text-xs font-bold uppercase tracking-wider rounded-xl transition-all bg-white cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={cancelOrderMutation.isPending}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer disabled:bg-slate-350 disabled:cursor-not-allowed"
                >
                  {cancelOrderMutation.isPending ? "Отмена..." : "Отменить заказ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
