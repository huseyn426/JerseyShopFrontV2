"use client";

import React, { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAuth } from "@/store/useAuthStore";
import { Lock, Mail, User, ChevronLeft } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";
import toast from "react-hot-toast";

interface RegisterFormInput {
  firstName: string;
  lastName: string;
  email: string;
  password:  string;
  confirmPassword: string;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function RegisterPage({ params }: PageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);
  const router = useRouter();
  const { register: registerUser } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordVal = watch("password");

  const onSubmit = async (data: RegisterFormInput) => {
    try {
      await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        address: null,
        city: null,
        country: null,
      });
      toast.success(locale === "ru" ? "Регистрация прошла успешно!" : locale === "az" ? "Qeydiyyat uğurla tamamlandı!" : "Registration successful!");
      router.push(`/${locale}/profile`);
    } catch (err: any) {
      console.error("Registration failed:", err);
      const status = err.statusCode || err.response?.status;
      if (status === 400 || status === 409) {
        if (locale === "az") {
          toast.error("Bu e-mail artıq istifadə olunur və ya məlumatlar yanlışdır");
        } else if (locale === "ru") {
          toast.error("Этот e-mail уже зарегистрирован или введены неверные данные");
        } else {
          toast.error("This e-mail is already in use or details are invalid");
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
    <div className="bg-white min-h-[85vh] flex flex-col items-center justify-center px-4 py-10">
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
              {dict.auth.registerTitle}
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              {dict.auth.registerSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* First Name Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {dict.auth.firstNameLabel}
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="text"
                  placeholder={dict.auth.firstNamePlaceholder}
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.firstName
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("firstName", {
                    required: dict.auth.errors.firstNameRequired,
                  })}
                />
              </div>
              {errors.firstName && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            {/* Last Name Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {dict.auth.lastNameLabel}
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="text"
                  placeholder={dict.auth.lastNamePlaceholder}
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.lastName
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("lastName", {
                    required: dict.auth.errors.lastNameRequired,
                  })}
                />
              </div>
              {errors.lastName && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.lastName.message}
                </p>
              )}
            </div>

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
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {dict.auth.passwordLabel}
              </label>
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

            {/* Confirm Password Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {dict.auth.confirmPasswordLabel}
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.confirmPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("confirmPassword", {
                    required: dict.auth.errors.confirmRequired,
                    validate: (val) => val === passwordVal || dict.auth.errors.confirmMatch,
                  })}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-slate-900 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors duration-300 disabled:bg-slate-350 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? dict.auth.registering : dict.auth.registerBtn}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center">
          <p className="text-xs text-slate-500">
            {dict.auth.haveAccount}{" "}
            <Link
              href={`/${locale}/login`}
              className="font-bold text-slate-900 hover:text-red-600 hover:underline transition-colors"
            >
              {dict.auth.loginLink}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
