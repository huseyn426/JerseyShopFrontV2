"use client";

import React, { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Mail, ChevronLeft } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";
import toast from "react-hot-toast";
import apiClient from "@/lib/api/client";

interface ForgotPasswordFormInput {
  email: string;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function ForgotPasswordPage({ params }: PageProps) {
  const { locale } = use(params);
  const router = useRouter();
  const dict = getDictionary(locale);

  const getPageLabels = () => {
    switch (locale) {
      case "ru":
        return {
          title: "Восстановление пароля",
          subtitle: "Введите ваш e-mail для получения кода сброса пароля",
          placeholder: "name@example.com",
          emailLabel: "Email *",
          submitBtn: "Получить код",
          sending: "Отправка...",
          backToLogin: "Вернуться к входу",
          success: "Код для сброса пароля отправлен на ваш e-mail.",
          emailRequired: "Пожалуйста, введите email",
          emailPattern: "Пожалуйста, введите корректный email",
        };
      case "en":
        return {
          title: "Reset Password Request",
          subtitle: "Enter your email to receive a password reset code",
          placeholder: "name@example.com",
          emailLabel: "Email *",
          submitBtn: "Get Code",
          sending: "Sending...",
          backToLogin: "Back to login",
          success: "A password reset code has been sent to your email.",
          emailRequired: "Please enter your email",
          emailPattern: "Please enter a valid email",
        };
      default: // default "az"
        return {
          title: "Şifrənin bərpası",
          subtitle: "Şifrə sıfırlama kodunu əldə etmək üçün e-mail ünvanınızı daxil edin",
          placeholder: "name@example.com",
          emailLabel: "Email *",
          submitBtn: "Kodu əldə et",
          sending: "Göndərilir...",
          backToLogin: "Giriş səhifəsinə qayıt",
          success: "Şifrə sıfırlama kodu e-mail ünvanınıza göndərildi.",
          emailRequired: "Zəhmət olmasa e-mail daxil edin",
          emailPattern: "Zəhmət olmasa düzgün e-mail daxil edin",
        };
    }
  };

  const labels = getPageLabels();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormInput>({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordFormInput) => {
    try {
      await apiClient.post("/Auth/forgot-password", {
        email: data.email,
      });
      toast.success(labels.success);
      // Immediately redirect to reset password page pre-filling the email in query string
      router.push(`/${locale}/reset-password?email=${encodeURIComponent(data.email)}`);
    } catch (err: any) {
      console.error("Forgot password request failed:", err);
      // We still redirect to prevent user enumeration
      toast.success(labels.success);
      router.push(`/${locale}/reset-password?email=${encodeURIComponent(data.email)}`);
    }
  };

  return (
    <div className="bg-white min-h-[75vh] flex flex-col items-center justify-center px-4 py-10">
      <div className="max-w-md w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Back Link */}
        <Link
          href={`/${locale}/login`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-wider transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{labels.backToLogin}</span>
        </Link>

        {/* Card Frame */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-widest">
              {labels.title}
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider max-w-[280px] mx-auto leading-relaxed">
              {labels.subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {labels.emailLabel}
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="email"
                  placeholder={labels.placeholder}
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("email", {
                    required: labels.emailRequired,
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: labels.emailPattern,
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-slate-900 hover:bg-red-655 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors duration-300 disabled:bg-slate-350 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? labels.sending : labels.submitBtn}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
