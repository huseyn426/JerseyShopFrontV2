"use client";

import React, { useState, use } from "react";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";

interface ContactsPageProps {
  params: Promise<{ locale: string }>;
}

export default function ContactsPage({ params }: ContactsPageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && message) {
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  return (
    <div className="bg-white min-h-[75vh] py-16 px-6 md:px-12 flex items-center">
      <div className="max-w-4xl mx-auto w-full space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Title Block */}
        <div className="space-y-3 pb-8 border-b border-slate-100 text-center md:text-left">
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-widest">
            {dict.contacts.title}
          </h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            {dict.contacts.subtitle}
          </p>
        </div>

        {/* Info & Form Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
          
          {/* Column 1: Baku Office Info details */}
          <div className="space-y-8">
            
            {/* Phone */}
            <div className="flex items-start gap-4 transition-transform hover:translate-x-1 duration-350">
              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 shrink-0">
                <Phone className="h-5 w-5 stroke-[1.2]" />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">{dict.contacts.phoneLabel}</span>
                <span className="text-base font-bold text-slate-900 hover:text-red-650 transition-colors">
                  +994 (50) 123-45-67
                </span>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4 transition-transform hover:translate-x-1 duration-350">
              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 shrink-0">
                <Mail className="h-5 w-5 stroke-[1.2]" />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">{dict.contacts.emailLabel}</span>
                <span className="text-base font-bold text-slate-900 hover:text-red-650 transition-colors">
                  support@jerseyshop.az
                </span>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-4 transition-transform hover:translate-x-1 duration-350">
              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 shrink-0">
                <MapPin className="h-5 w-5 stroke-[1.2]" />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">{dict.contacts.addressLabel}</span>
                <span className="text-base font-bold text-slate-900 leading-relaxed">
                  {dict.contacts.addressValue || "ул. Низами 142, Баку, Азербайджан"}
                </span>
              </div>
            </div>

            {/* Hours */}
            <div className="flex items-start gap-4 transition-transform hover:translate-x-1 duration-350">
              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 shrink-0">
                <Clock className="h-5 w-5 stroke-[1.2]" />
              </div>
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">{dict.contacts.hoursLabel}</span>
                <span className="text-base font-bold text-slate-900">
                  {dict.contacts.hoursValue || "Ежедневно: с 10:00 до 21:00 (GMT+4)"}
                </span>
              </div>
            </div>

          </div>

          {/* Column 2: Feedback Form with text-base inputs */}
          <div className="bg-slate-50/40 border border-slate-100 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                {dict.contacts.formTitle}
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {dict.contacts.formSubtitle}
              </p>
            </div>

            {submitted ? (
              <div className="py-8 text-center space-y-3 animate-in zoom-in-95 duration-350">
                <div className="inline-flex items-center justify-center p-3 bg-green-50 text-green-650 rounded-full">
                  <CheckCircle className="h-8 w-8 stroke-[1.5]" />
                </div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  {dict.contacts.sentTitle}
                </h4>
                <p className="text-[11px] text-slate-450 font-bold uppercase tracking-wider max-w-xs mx-auto">
                  {dict.contacts.sentSubtitle}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest">{dict.contacts.formName}</label>
                  <input
                    type="text"
                    required
                    placeholder={dict.contacts.formNamePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-base px-4 py-3 border border-slate-200 focus:border-slate-900 bg-white outline-hidden rounded-xl transition-all placeholder-slate-350 placeholder:text-base"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest">{dict.contacts.formEmail}</label>
                  <input
                    type="email"
                    required
                    placeholder={dict.contacts.formEmailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-base px-4 py-3 border border-slate-200 focus:border-slate-900 bg-white outline-hidden rounded-xl transition-all placeholder-slate-350 placeholder:text-base"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest">{dict.contacts.formMessage}</label>
                  <textarea
                    rows={4}
                    required
                    placeholder={dict.contacts.formMessagePlaceholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-base px-4 py-3 border border-slate-200 focus:border-slate-900 bg-white outline-hidden rounded-xl transition-all resize-none placeholder-slate-350 placeholder:text-base"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-slate-900 hover:bg-red-650 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-colors duration-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{dict.contacts.submitBtn}</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
