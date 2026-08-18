import React, { useState } from 'react';
import { Globe, X, Users, MapPin, Sparkles, Navigation } from 'lucide-react';
import { CountryInfo } from '../types';
import { COUNTRIES } from '../data/countries';

interface WorldMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCountry: (country: CountryInfo) => void;
  selectedCountry: CountryInfo;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  isOpen,
  onClose,
  onSelectCountry,
  selectedCountry,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<'all' | 'arab' | 'europe' | 'americas' | 'asia'>('all');

  if (!isOpen) return null;

  const filteredCountries = COUNTRIES.filter(c => {
    if (c.code === 'ALL') return false;
    if (selectedRegion === 'all') return true;
    return c.region === selectedRegion;
  });

  const totalActive = COUNTRIES.reduce((acc, c) => acc + (c.code !== 'ALL' ? c.activeUsers : 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <Globe className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black text-white flex items-center gap-2">
                <span>خريطة المستخدمين المباشرة 🌍</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  {totalActive.toLocaleString()} متصل الآن
                </span>
              </h2>
              <p className="text-xs text-gray-400">انقر على أي دولة للمطابقة الفورية مع مستخدميها</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Region Filter Chips */}
        <div className="px-6 py-2.5 bg-slate-950/60 border-b border-white/5 flex items-center gap-2 overflow-x-auto text-xs">
          {[
            { id: 'all', label: 'كافة المناطق 🌐' },
            { id: 'arab', label: 'الدول العربية 🇸🇦' },
            { id: 'europe', label: 'أوروبا 🇪🇺' },
            { id: 'americas', label: 'الأمريكتين 🇺🇸' },
            { id: 'asia', label: 'آسيا 🇯🇵' },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRegion(r.id as any)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                selectedRegion === r.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Visual Map Canvas / Interactive Hotspots Grid */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          
          {/* Stylized Visual World Heat Map Card */}
          <div className="relative w-full h-48 md:h-64 rounded-2xl bg-gradient-to-br from-blue-950/60 via-slate-950 to-indigo-950/60 border border-blue-500/20 flex items-center justify-center overflow-hidden">
            {/* SVG Background Grid & Glows */}
            <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
            
            {/* Live pulsating hotspots */}
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Arab Region Hotspot */}
              <div 
                onClick={() => onSelectCountry(COUNTRIES.find(c => c.code === 'SA')!)}
                className="absolute top-[48%] left-[56%] -translate-x-1/2 -translate-y-1/2 cursor-pointer group flex flex-col items-center"
              >
                <span className="relative flex h-5 w-5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-5 w-5 bg-emerald-500 border-2 border-white items-center justify-center text-[9px] font-bold text-white">🇸🇦</span>
                </span>
                <span className="text-[10px] font-bold text-emerald-300 bg-slate-900/80 px-1.5 py-0.5 rounded shadow mt-1">الخليج ومصر (78k)</span>
              </div>

              {/* Europe Hotspot */}
              <div 
                onClick={() => onSelectCountry(COUNTRIES.find(c => c.code === 'GB')!)}
                className="absolute top-[32%] left-[48%] -translate-x-1/2 -translate-y-1/2 cursor-pointer group flex flex-col items-center"
              >
                <span className="relative flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500 border-2 border-white items-center justify-center text-[8px] font-bold text-white">🇪🇺</span>
                </span>
                <span className="text-[10px] font-bold text-blue-300 bg-slate-900/80 px-1.5 py-0.5 rounded shadow mt-1">أوروبا (45k)</span>
              </div>

              {/* USA Hotspot */}
              <div 
                onClick={() => onSelectCountry(COUNTRIES.find(c => c.code === 'US')!)}
                className="absolute top-[38%] left-[28%] -translate-x-1/2 -translate-y-1/2 cursor-pointer group flex flex-col items-center"
              >
                <span className="relative flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 border-2 border-white items-center justify-center text-[8px] font-bold text-white">🇺🇸</span>
                </span>
                <span className="text-[10px] font-bold text-rose-300 bg-slate-900/80 px-1.5 py-0.5 rounded shadow mt-1">أمريكا (42k)</span>
              </div>

              {/* Asia Hotspot */}
              <div 
                onClick={() => onSelectCountry(COUNTRIES.find(c => c.code === 'JP')!)}
                className="absolute top-[42%] left-[78%] -translate-x-1/2 -translate-y-1/2 cursor-pointer group flex flex-col items-center"
              >
                <span className="relative flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 border-2 border-white items-center justify-center text-[8px] font-bold text-white">🇯🇵</span>
                </span>
                <span className="text-[10px] font-bold text-amber-300 bg-slate-900/80 px-1.5 py-0.5 rounded shadow mt-1">شرق آسيا (28k)</span>
              </div>
            </div>

            <div className="absolute bottom-2 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-lg text-[11px] text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <span>يتم تحديث الكثافة كل 10 ثوانٍ</span>
            </div>
          </div>

          {/* Detailed Country Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {filteredCountries.map((c) => {
              const isSelected = selectedCountry.code === c.code;
              return (
                <div
                  key={c.code}
                  onClick={() => {
                    onSelectCountry(c);
                    onClose();
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-blue-600/25 border-blue-500 ring-2 ring-blue-500/50'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl group-hover:scale-110 transition-transform">{c.flag}</span>
                    <div>
                      <h4 className="text-sm font-bold text-white leading-tight">{c.nameAr}</h4>
                      <span className="text-[11px] text-gray-400">{c.nameEn}</span>
                    </div>
                  </div>
                  <div className="text-left flex flex-col items-end">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {c.activeUsers.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-gray-500">متصل الآن</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={() => {
              onSelectCountry(COUNTRIES[0]); // Worldwide
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all flex items-center gap-2"
          >
            <Globe className="w-4 h-4" />
            <span>مطابقة عشوائية مع كافة دول العالم 🌍</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all"
          >
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
};
