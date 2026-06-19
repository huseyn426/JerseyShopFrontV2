import React from "react";
import { HelpCircle } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HelpPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <div className="bg-white min-h-[70vh] py-12 px-4 md:px-6">
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Title */}
        <div className="space-y-2 pb-6 border-b border-slate-100">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-red-650" />
            <span>{dict.help.title}</span>
          </h1>
          <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
            {dict.help.subtitle}
          </p>
        </div>

        {/* FAQ list */}
        <div className="space-y-6 text-slate-700">
          
          <div className="space-y-2">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {dict.help.faq1Title}
            </h3>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-medium">
              {dict.help.faq1Answer}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {dict.help.faq2Title}
            </h3>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-medium">
              {dict.help.faq2Answer}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {dict.help.faq3Title}
            </h3>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-medium">
              {dict.help.faq3Answer}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
