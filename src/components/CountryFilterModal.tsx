import React, { useState } from 'react';
import { Search, X, Globe, Check } from 'lucide-react';
import { CountryInfo } from '../types';
import { COUNTRIES } from '../data/countries';

interface CountryFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCountry: CountryInfo;
  onSelectCountry: (country: CountryInfo) => void;
}

export const CountryFilterModal: React.FC<CountryFilterModalProps> = ({
  isOpen,
  onClose,
  selectedCountry,
  onSelectCountry,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tab, setTab] = useState<'all' | 'arab' | 'world'>('all');

  if (!isOpen) return null;

  const filtered = COUNTRIES.filter((c) => {
    const matchSearch =
      c.nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchSearch) return false;
    if (tab === 'arab') return c.region === 'arab' || c.code === 'ALL';
    if (tab === 'world') return c.region !== 'arab';
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg max-h-[85vh] bg-slate-900 border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-orange-400" />
            <h3 className="text-base md:text-lg font-black text-white">اختر الدولة للمطابقة 🌍</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 bg-slate-900/50 border-b border-white/5 flex flex-col gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن اسم الدولة أو الرمز..."
              className="w-full bg-slate-950 text-white placeholder-gray-500 text-xs md:text-sm pr-10 pl-4 py-2.5 rounded-xl border border-white/10 focus:border-orange-500 focus:outline-none"
            />
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setTab('all')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
                tab === 'all' ? 'bg-orange-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              الكل 🌐
            </button>
            <button
              onClick={() => setTab('arab')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
                tab === 'arab' ? 'bg-orange-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              الدول العربية 🇸🇦
            </button>
            <button
              onClick={() => setTab('world')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
                tab === 'world' ? 'bg-orange-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              دول العالم ✈️
            </button>
          </div>
        </div>

        {/* List of Countries */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-white/5">
          {filtered.map((c) => {
            const isSelected = selectedCountry.code === c.code;
            return (
              <button
                key={c.code}
                onClick={() => {
                  onSelectCountry(c);
                  onClose();
                }}
                className={`w-full p-3 rounded-2xl flex items-center justify-between transition-all text-right ${
                  isSelected
                    ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                    : 'hover:bg-white/5 text-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{c.flag}</span>
                  <div>
                    <span className="font-bold text-sm text-white block leading-tight">{c.nameAr}</span>
                    <span className="text-xs text-gray-400">{c.nameEn}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 font-semibold font-mono">
                    {c.activeUsers.toLocaleString()} متصل
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-orange-400" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
