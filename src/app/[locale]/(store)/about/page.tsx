import React from "react";
import { getDictionary } from "@/lib/dictionary";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);

  return (
    <div className="bg-white min-h-[70vh] py-12 px-4 md:px-6">
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Title */}
        <div className="space-y-2 pb-6 border-b border-slate-100">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-widest">
            {dict.about.title}
          </h1>
          <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
            {dict.about.subtitle}
          </p>
        </div>

        {/* Content */}
        <div className="text-slate-650 text-xs md:text-sm leading-relaxed space-y-6">
          <p>
            {dict.about.paragraph1}
          </p>
          <p>
            {dict.about.paragraph2}
          </p>
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider pt-4">
            {dict.about.valuesTitle}
          </h3>
          <ul className="list-disc pl-5 space-y-2 text-slate-600 font-medium">
            <li><strong>{dict.about.value1Title}</strong>{dict.about.value1Desc}</li>
            <li><strong>{dict.about.value2Title}</strong>{dict.about.value2Desc}</li>
            <li><strong>{dict.about.value3Title}</strong>{dict.about.value3Desc}</li>
          </ul>
        </div>

      </div>
    </div>
  );
}
