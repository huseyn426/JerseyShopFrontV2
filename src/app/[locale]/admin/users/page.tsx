"use client";

import React, { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import usersApi from "@/lib/api/users";
import dashboardApi from "@/lib/api/dashboard";
import { Users, Shield, RefreshCw, UserCheck } from "lucide-react";
import toast from "react-hot-toast";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function AdminUsersPage({ params }: PageProps) {
  const { locale } = use(params);
  const queryClient = useQueryClient();

  // Fetch users list
  const { data: usersResponse, isLoading: isUsersLoading, refetch: refetchUsers, isFetching: isUsersFetching } = useQuery({
    queryKey: ["admin", "users-list"],
    queryFn: () => usersApi.adminGetAll(),
  });

  // Fetch dashboard stats for customer counters
  const { data: statsResponse } = useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: () => dashboardApi.getStats(),
  });

  const users = usersResponse?.data || [];
  const customerStats = statsResponse?.data?.customers;

  // Change Role Mutation
  const changeRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      usersApi.adminChangeRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users-list"] });
      toast.success("Роль пользователя успешно изменена");
    },
    onError: (err: any) => {
      toast.error(err.message || "Ошибка при изменении роли");
    },
  });

  const handleRoleChange = (userId: string, newRole: string) => {
    if (confirm(`Вы уверены, что хотите изменить роль пользователя на "${newRole}"?`)) {
      changeRoleMutation.mutate({ userId, role: newRole });
    }
  };

  const handleRefresh = () => {
    refetchUsers();
  };

  return (
    <div className="bg-white min-h-screen py-10 px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Users className="h-5 w-5 text-slate-900" />
              <span>Управление пользователями</span>
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
              Просмотр списка зарегистрированных пользователей и управление их правами доступа
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isUsersFetching}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 hover:border-slate-950 text-slate-700 text-xs font-bold uppercase tracking-widest rounded-xl transition-all bg-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isUsersFetching ? "animate-spin" : ""}`} />
            <span>Обновить</span>
          </button>
        </div>

        {/* Stats Summary Widgets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Всего клиентов</span>
              <div className="p-2 bg-white border border-slate-100 rounded-xl text-slate-700">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {customerStats?.totalCustomers || 0}
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                Зарегистрированные пользователи с ролью Customer
              </p>
            </div>
          </div>

          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Новые за месяц</span>
              <div className="p-2 bg-white border border-slate-100 rounded-xl text-slate-700">
                <UserCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {customerStats?.newCustomersThisMonth || 0}
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                Прирост клиентов в текущем календарном месяце
              </p>
            </div>
          </div>

          <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/20">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Права администрирования</span>
              <div className="p-2 bg-white border border-slate-100 rounded-xl text-slate-700">
                <Shield className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-950 font-mono">
                {users.filter(u => u.role === "Admin" || u.role === "Manager").length}
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                Пользователи с ролями Admin или Manager
              </p>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-450 uppercase tracking-widest">
                  <th className="py-4 px-6">Имя / Фамилия</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6">Телефон</th>
                  <th className="py-4 px-6">Дата регистрации</th>
                  <th className="py-4 px-6">Роль в системе</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isUsersLoading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-bold uppercase tracking-wider animate-pulse">
                      Загрузка списка пользователей...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-bold uppercase tracking-wider">
                      Пользователи не найдены
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/20 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-800">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                          ID: {user.id}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-slate-700">
                        {user.email}
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-mono">
                        {user.phoneNumber || "—"}
                      </td>
                      <td className="py-4 px-6 text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString(locale, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="bg-white border border-slate-250 text-slate-900 text-[10px] font-bold uppercase tracking-wider rounded-lg p-2 focus:border-slate-900 outline-hidden transition-all cursor-pointer font-sans"
                        >
                          <option value="Customer">Customer</option>
                          <option value="Manager">Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
