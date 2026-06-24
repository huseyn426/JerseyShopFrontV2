"use client";

import React, { useState, useEffect } from "react";
import { Filter, Trash2, ChevronDown } from "lucide-react";
import { CategoryDto, ProductSize } from "@/types/api.generated";
import { getDictionary } from "@/lib/dictionary";
import apiClient from "@/lib/api/client";

interface CatalogFiltersProps {
  categories: CategoryDto[];
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
  leagueVal: string;
  setLeagueVal: (val: string) => void;
  teamVal: string;
  setTeamVal: (val: string) => void;
  selectedSize: ProductSize | "";
  setSelectedSize: (size: ProductSize | "") => void;
  minPriceVal: number | "";
  setMinPriceVal: (val: number | "") => void;
  maxPriceVal: number | "";
  setMaxPriceVal: (val: number | "") => void;
  onReset: () => void;
  locale: string;
}

export default function CatalogFilters({
  categories,
  selectedCategory,
  setSelectedCategory,
  leagueVal,
  setLeagueVal,
  teamVal,
  setTeamVal,
  selectedSize,
  setSelectedSize,
  minPriceVal,
  setMinPriceVal,
  maxPriceVal,
  setMaxPriceVal,
  onReset,
  locale,
}: CatalogFiltersProps) {
  const dict = getDictionary(locale);

  const [leagues, setLeagues] = useState<string[]>([]);
  const [teams, setTeams] = useState<string[]>([]);
  const [isLeaguesOpen, setIsLeaguesOpen] = useState(false);
  const [isTeamsOpen, setIsTeamsOpen] = useState(false);

  useEffect(() => {
    apiClient.get("/leagues")
      .then((res) => {
        if (res.data?.data) {
          setLeagues(res.data.data);
        }
      })
      .catch((err) => console.error("Error loading leagues:", err));

    apiClient.get("/teams")
      .then((res) => {
        if (res.data?.data) {
          setTeams(res.data.data);
        }
      })
      .catch((err) => console.error("Error loading teams:", err));
  }, []);

  const sizesList = [
    { label: "S", value: ProductSize.S },
    { label: "M", value: ProductSize.M },
    { label: "L", value: ProductSize.L },
    { label: "XL", value: ProductSize.XL },
    { label: "XXL", value: ProductSize.XXL },
    { label: "XXXL", value: ProductSize.XXXL },
  ];

  return (
    <div className="space-y-6 text-slate-800 md:bg-slate-50/50 md:border md:border-slate-100 md:p-6 md:rounded-xl max-md:bg-transparent max-md:border-none max-md:p-0">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Filter className="h-4 w-4 text-red-600 stroke-[1.5]" />
          <span>{dict.catalog.filtersTitle}</span>
        </h3>
        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
          <span>{dict.catalog.resetBtn}</span>
        </button>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Leagues select dropdown */}
      <div className="space-y-2 relative">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dict.catalog.leagueLabel}</label>
        
        <button
          type="button"
          onClick={() => {
            setIsLeaguesOpen(!isLeaguesOpen);
            setIsTeamsOpen(false);
          }}
          className={`w-full bg-white border text-left rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between text-slate-800 transition-all duration-200 cursor-pointer ${
            isLeaguesOpen ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-400"
          }`}
        >
          <span>{leagueVal || dict.catalog.allLeagues}</span>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isLeaguesOpen ? "rotate-180" : ""}`} />
        </button>

        {isLeaguesOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsLeaguesOpen(false)} />
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-100 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                type="button"
                onClick={() => {
                  setLeagueVal("");
                  setIsLeaguesOpen(false);
                }}
                className={`w-full px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                  leagueVal === "" ? "bg-slate-50 text-slate-900 font-bold" : "text-slate-650 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {dict.catalog.allLeagues}
              </button>
              {leagues.map((lg) => (
                <button
                  key={lg}
                  type="button"
                  onClick={() => {
                    setLeagueVal(lg);
                    setIsLeaguesOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                    leagueVal === lg ? "bg-slate-50 text-slate-900 font-bold" : "text-slate-650 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {lg}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Teams select dropdown */}
      <div className="space-y-2 relative">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dict.catalog.teamLabel}</label>
        
        <button
          type="button"
          onClick={() => {
            setIsTeamsOpen(!isTeamsOpen);
            setIsLeaguesOpen(false);
          }}
          className={`w-full bg-white border text-left rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between text-slate-800 transition-all duration-200 cursor-pointer ${
            isTeamsOpen ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-400"
          }`}
        >
          <span>{teamVal || dict.catalog.allTeams}</span>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isTeamsOpen ? "rotate-180" : ""}`} />
        </button>

        {isTeamsOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsTeamsOpen(false)} />
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-100 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-slate-50 animate-in fade-in slide-in-from-top-2 duration-150 font-sans">
              <button
                type="button"
                onClick={() => {
                  setTeamVal("");
                  setIsTeamsOpen(false);
                }}
                className={`w-full px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                  teamVal === "" ? "bg-slate-50 text-slate-900 font-bold" : "text-slate-650 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {dict.catalog.allTeams}
              </button>
              {teams.map((tm) => (
                <button
                  key={tm}
                  type="button"
                  onClick={() => {
                    setTeamVal(tm);
                    setIsTeamsOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-left text-xs font-medium transition-colors ${
                    teamVal === tm ? "bg-slate-50 text-slate-900 font-bold" : "text-slate-650 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {tm}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Sizes Selection */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dict.catalog.sizeLabel}</label>
        <div className="grid grid-cols-4 gap-1.5">
          {sizesList.map((sz) => {
            const isSelected = selectedSize === sz.value;
            return (
              <button
                key={sz.value}
                type="button"
                onClick={() => setSelectedSize(isSelected ? "" : sz.value)}
                className={`py-2 rounded-md border text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-900"
                }`}
              >
                {sz.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price limiters */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dict.catalog.priceLabel}</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder={dict.catalog.priceMinPlaceholder}
            value={minPriceVal}
            onChange={(e) => setMinPriceVal(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-1/2 bg-white border border-slate-200 text-slate-800 rounded-md px-3 py-2 text-xs outline-none focus:border-slate-900 transition-colors"
          />
          <span className="text-slate-300">—</span>
          <input
            type="number"
            placeholder={dict.catalog.priceMaxPlaceholder}
            value={maxPriceVal}
            onChange={(e) => setMaxPriceVal(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-1/2 bg-white border border-slate-200 text-slate-800 rounded-md px-3 py-2 text-xs outline-none focus:border-slate-900 transition-colors"
          />
        </div>
      </div>

    </div>
  );
}
