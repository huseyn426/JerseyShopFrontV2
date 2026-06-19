import React from "react";
import { Scale } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function TermsPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <div className="bg-white min-h-[70vh] py-12 px-4 md:px-6">
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Title */}
        <div className="space-y-2 pb-6 border-b border-slate-100">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <Scale className="h-6 w-6 text-red-650" />
            <span>{dict.terms.title}</span>
          </h1>
          <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
            {dict.terms.subtitle}
          </p>
        </div>

        {/* Content */}
        <div className="text-slate-650 text-xs md:text-sm leading-relaxed space-y-6">
          <p>
            {dict.terms.intro}
          </p>
          
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider pt-2">
            {dict.terms.section1Title}
          </h3>
          <p>
            {dict.terms.section1Desc}
          </p>

          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider pt-2">
            {dict.terms.section2Title}
          </h3>
          <p>
            {dict.terms.section2Desc}
          </p>

          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider pt-2">
            {dict.terms.section3Title}
          </h3>
          <p>
            {dict.terms.section3Desc}
          </p>
        </div>

      </div>
    </div>
  );
}
