"use client";

import React, { use } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Lock, Mail, ChevronLeft, Eye, EyeOff, Hash } from "lucide-react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api/client";

interface ResetPasswordFormInput {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function ResetPasswordPage({ params }: PageProps) {
  const { locale } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Pre-populate email if it is present in the URL parameters
  const initialEmail = searchParams.get("email") || "";

  const [showPassword, setShowPassword] = React.useState(false);

  const getPageLabels = () => {
    switch (locale) {
      case "ru":
        return {
          title: "Сброс пароля",
          subtitle: "Введите код из письма и ваш новый пароль",
          emailLabel: "Email *",
          emailPlaceholder: "name@example.com",
          codeLabel: "Код сброса пароля *",
          codePlaceholder: "Код из письма",
          passwordLabel: "Новый пароль *",
          confirmLabel: "Подтвердите новый пароль *",
          submitBtn: "Сбросить пароль",
          resetting: "Сброс...",
          backToLogin: "Вернуться к входу",
          success: "Пароль успешно изменен! Вы будете перенаправлены на страницу входа.",
          passwordRequired: "Пожалуйста, введите пароль",
          passwordMin: "Пароль должен быть не менее 6 символов",
          confirmRequired: "Пожалуйста, подтвердите пароль",
          confirmMatch: "Пароли не совпадают",
          emailRequired: "Пожалуйста, введите email",
          emailPattern: "Пожалуйста, введите корректный email",
          codeRequired: "Пожалуйста, введите код сброса пароля",
        };
      case "en":
        return {
          title: "Reset Password",
          subtitle: "Enter the code sent to your email and your new password",
          emailLabel: "Email *",
          emailPlaceholder: "name@example.com",
          codeLabel: "Reset Code *",
          codePlaceholder: "Code from email",
          passwordLabel: "New Password *",
          confirmLabel: "Confirm New Password *",
          submitBtn: "Reset Password",
          resetting: "Resetting...",
          backToLogin: "Back to login",
          success: "Password reset successfully! Redirecting you to login page.",
          passwordRequired: "Please enter your password",
          passwordMin: "Password must be at least 6 characters",
          confirmRequired: "Please confirm your password",
          confirmMatch: "Passwords do not match",
          emailRequired: "Please enter your email",
          emailPattern: "Please enter a valid email",
          codeRequired: "Please enter the reset code",
        };
      default: // default "az"
        return {
          title: "Şifrənin sıfırlanması",
          subtitle: "E-mailinizə göndərilmiş bərpa kodunu və yeni şifrənizi daxil edin",
          emailLabel: "E-mail *",
          emailPlaceholder: "name@example.com",
          codeLabel: "Bərpa kodu *",
          codePlaceholder: "E-maildəki kod",
          passwordLabel: "Yeni şifrə *",
          confirmLabel: "Yeni şifrənin təsdiqi *",
          submitBtn: "Şifrəni yenilə",
          resetting: "Sıfırlanır...",
          backToLogin: "Giriş səhifəsinə qayıt",
          success: "Şifrə uğurla dəyişdirildi! Giriş səhifəsinə yönləndirilirsiniz.",
          passwordRequired: "Zəhmət olmasa şifrəni daxil edin",
          passwordMin: "Şifrə ən azı 6 simvoldan ibarət olmalıdır",
          confirmRequired: "Zəhmət olmasa şifrəni təsdiqləyin",
          confirmMatch: "Şifrələr uyğun gəlmir",
          emailRequired: "Zəhmət olmasa e-mail daxil edin",
          emailPattern: "Zəhmət olmasa düzgün e-mail daxil edin",
          codeRequired: "Zəhmət olmasa bərpa kodunu daxil edin",
        };
    }
  };

  const labels = getPageLabels();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormInput>({
    defaultValues: {
      email: initialEmail,
      token: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordVal = watch("newPassword");

  const onSubmit = async (data: ResetPasswordFormInput) => {
    try {
      // POST строго по контракту Swagger ResetPasswordDto: { email, token, newPassword }
      await apiClient.post("/Auth/reset-password", {
        email: data.email.trim(),
        token: data.token.trim(),
        newPassword: data.newPassword,
      });

      toast.success(labels.success);
      setTimeout(() => {
        router.push(`/${locale}/login`);
      }, 2500);
    } catch (err: any) {
      console.error("Password reset failed:", err);
      const errMsg = err.message || (locale === "ru" ? "Не удалось сбросить пароль. Проверьте код." : locale === "az" ? "Şifrə sıfırlanmadı. Kodu yoxlayın." : "Failed to reset password. Please check the code.");
      toast.error(errMsg);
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
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-relaxed max-w-[290px] mx-auto">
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
                  placeholder={labels.emailPlaceholder}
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

            {/* Code Field (token) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {labels.codeLabel}
              </label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type="text"
                  placeholder={labels.codePlaceholder}
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.token
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("token", {
                    required: labels.codeRequired,
                  })}
                />
              </div>
              {errors.token && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.token.message}
                </p>
              )}
            </div>

            {/* New Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {labels.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`w-full text-base pl-12 pr-12 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.newPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("newPassword", {
                    required: labels.passwordRequired,
                    minLength: {
                      value: 6,
                      message: labels.passwordMin,
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-[10px] font-bold text-red-650 uppercase tracking-wide">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {labels.confirmLabel}
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[1.5]" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`w-full text-base pl-12 pr-4 py-3.5 border rounded-xl bg-white outline-hidden transition-all ${
                    errors.confirmPassword
                      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  {...register("confirmPassword", {
                    required: labels.confirmRequired,
                    validate: (val) => val === newPasswordVal || labels.confirmMatch,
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
              className="w-full py-4 bg-slate-900 hover:bg-red-655 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors duration-300 disabled:bg-slate-350 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? labels.resetting : labels.submitBtn}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
