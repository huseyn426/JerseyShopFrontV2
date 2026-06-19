import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getDictionary } from "@/lib/dictionary";

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      {/* Customer navigation navbar */}
      <Navbar locale={locale} />

      {/* Page content */}
      <div className="flex-1 flex flex-col">{children}</div>

      {/* Footer */}
      <Footer locale={locale} />
    </div>
  );
}
