"use client";

import React, { use } from "react";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";

interface ContactsPageProps {
  params: Promise<{ locale: string }>;
}

export default function ContactsPage({ params }: ContactsPageProps) {
  const { locale } = use(params);
  const dict = getDictionary(locale);

  const getMapLabel = () => {
    if (locale === "ru") return "Наш офис на карте";
    if (locale === "en") return "Our Office on the Map";
    return "Ofisimizin xəritədə yeri"; // default "az"
  };

  const getMapDirectionLabel = () => {
    if (locale === "ru") return "Проложить маршрут";
    if (locale === "en") return "Get Directions";
    return "Marşrutu planlaşdırın"; // default "az"
  };

  const contactItems = [
    {
      icon: <Phone className="h-6 w-6 stroke-[1.2] transition-colors" />,
      label: dict.contacts.phoneLabel,
      value: "+994 (50) 123-45-67",
      href: "tel:+994501234567",
    },
    {
      icon: <Mail className="h-6 w-6 stroke-[1.2] transition-colors" />,
      label: dict.contacts.emailLabel,
      value: "support@jerseyshop.az",
      href: "mailto:support@jerseyshop.az",
    },
    {
      icon: <MapPin className="h-6 w-6 stroke-[1.2] transition-colors" />,
      label: dict.contacts.addressLabel,
      value: dict.contacts.addressValue || "ул. Низами 142, Баку, Азербайджан",
      href: "https://maps.google.com/?q=Nizami+St+142,+Baku,+Azerbaijan",
      target: "_blank"
    },
    {
      icon: <Clock className="h-6 w-6 stroke-[1.2] transition-colors" />,
      label: dict.contacts.hoursLabel,
      value: dict.contacts.hoursValue || "Hər gün: 10:00 - 21:00",
    },
  ];

  return (
    <div className="bg-white min-h-[75vh] py-16 px-6 md:px-12">
      <div className="max-w-6xl mx-auto w-full space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Title Block */}
        <div className="space-y-3 pb-8 border-b border-slate-100 text-center">
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-widest">
            {dict.contacts.title}
          </h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            {dict.contacts.subtitle}
          </p>
        </div>

        {/* 4 Premium Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {contactItems.map((item, idx) => {
            const CardContent = (
              <>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-800 shrink-0 group-hover:bg-red-655 group-hover:text-white group-hover:border-red-655 transition-all duration-350 shadow-xs">
                  {item.icon}
                </div>
                <div className="space-y-1.5 text-center mt-3">
                  <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    {item.label}
                  </span>
                  <span className="block text-sm font-bold text-slate-900 group-hover:text-red-655 transition-colors duration-300 px-2 leading-relaxed">
                    {item.value}
                  </span>
                </div>
              </>
            );

            if (item.href) {
              return (
                <a
                  key={idx}
                  href={item.href}
                  target={item.target}
                  rel={item.target ? "noopener noreferrer" : undefined}
                  className="group flex flex-col items-center p-6 border border-slate-100 hover:border-red-650/20 rounded-3xl bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-350 cursor-pointer min-h-[180px] justify-center"
                >
                  {CardContent}
                </a>
              );
            }

            return (
              <div
                key={idx}
                className="group flex flex-col items-center p-6 border border-slate-100 rounded-3xl bg-white min-h-[180px] justify-center"
              >
                {CardContent}
              </div>
            );
          })}
        </div>

        {/* Interactive Map Section */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              {getMapLabel()}
            </h2>
            <a 
              href="https://maps.google.com/?q=Nizami+St+142,+Baku,+Azerbaijan"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-black text-red-650 hover:underline uppercase tracking-wider"
            >
              {getMapDirectionLabel()}
            </a>
          </div>
          
          <div className="relative w-full overflow-hidden rounded-3xl border border-slate-100 shadow-sm bg-slate-50 h-[350px] md:h-[450px]">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3039.3663675005886!2d49.84276727656965!3d40.378546158428586!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40307dbccf67cc5f%3A0x6b49e6d0a793a52e!2s142%20Nizami%20St%2C%20Baku%201000!5e0!3m2!1sen!2saz!4v1718872000000!5m2!1sen!2saz" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full"
            ></iframe>
          </div>
        </div>

      </div>
    </div>
  );
}
