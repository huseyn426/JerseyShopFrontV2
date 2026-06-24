"use client";

import React, { use, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAuth } from "@/store/useAuthStore";
import { Lock, Mail, ChevronLeft } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";
import toast from "react-hot-toast";

interface LoginFormInput {
  email: string;
  password: string;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function LoginPage({ params }: PageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  useEffect(() => {
    if (searchParams.get("expired") === "true") {
      toast.error(
        locale === "ru"
          ? "Время вашей сессии истекло. Пожалуйста, войдите в систему снова."
          : locale === "az"
          ? "Sessiyanızın müddəti bitdi. Zəhmət olmasa yenidən daxil olun."
          : "Your session has expired. Please log in again."
      );
      // Clean up the URL query parameter
      router.replace(`/${locale}/login`);
    }
  }, [searchParams, locale, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInput>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormInput) => {
    try {
      const authRes = await login({ email: data.email, password: data.password });
      toast.success(locale === "ru" ? "Вы успешно вошли!" : locale === "az" ? "Uğurla daxil oldunuz!" : "Logged in successfully!");
      
      const role = authRes.email?.toLowerCase().includes("admin") || authRes.email?.toLowerCase().includes("manager") ? "admin" : "user";
      if (role === "admin") {
        router.push(`/${locale}/admin/products`);
      } else {
        router.push(`/${locale}/profile`);
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      const status = err.statusCode || err.response?.status;
      if (status === 401 || status === 400) {
        if (locale === "az") {
          toast.error("E-mail və ya şifrə yanlışdır");
        } else if (locale === "ru") {
          toast.error("E-mail или пароль введены неверно");
        } else {
          toast.error("Incorrect e-mail or password");
        }
      } else {
        if (locale === "az") {
          toast.error("Sistem xətası baş verdi. Yenidən cəhd edin.");
        } else if (locale === "ru") {
          toast.error("Произошла системная ошибка. Пожалуйста, попробуйте позже.");
        } else {
          toast.error("A system error occurred. Please try again.");
        }
      }
    }
  };

  return (
    <div className="bg-white min-h-[75vh] flex flex-col items-center justify-center px-4 py-10">
      <div className="max-w-md w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Back Link */}
        <Link
          href={`/${locale}/catalog`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-wider transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{dict.auth.backToCatalog}</span>
        </Link>

        {/* Card Frame */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest">
              {dict.auth.loginTitle}
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              {dict.auth.loginSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {dict.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="email"
                  placeholder={dict.auth.emailPlaceholder}
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("email", {
                    required: dict.auth.errors.emailRequired,
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: dict.auth.errors.emailPattern,
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  {dict.auth.passwordLabel}
                </label>
                <Link
                  href={`/${locale}/forgot-password`}
                  className="text-[10px] font-bold text-slate-400 hover:text-red-655 transition-colors uppercase tracking-wider"
                >
                  {locale === "ru" ? "Забыли пароль?" : locale === "az" ? "Şifrəni unutmusunuz?" : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("password", {
                    required: dict.auth.errors.passwordRequired,
                    minLength: {
                      value: 6,
                      message: dict.auth.errors.passwordMin,
                    },
                  })}
                />
              </div>
              {errors.password && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-slate-900 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors duration-300 disabled:bg-slate-350 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? dict.auth.loggingIn : dict.auth.loginBtn}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center">
          <p className="text-xs text-slate-500">
            {dict.auth.noAccount}{" "}
            <Link
              href={`/${locale}/register`}
              className="font-bold text-slate-900 hover:text-red-600 hover:underline transition-colors"
            >
              {dict.auth.registerLink}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
