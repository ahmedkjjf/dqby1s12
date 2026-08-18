import React from 'react';
import { SlidersHorizontal, X, Sparkles, Check } from 'lucide-react';
import { ALL_INTERESTS } from '../data/mockUsers';

interface AIInterestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedInterests: string[];
  onToggleInterest: (interest: string) => void;
}

export const AIInterestsModal: React.FC<AIInterestsModalProps> = ({
  isOpen,
  onClose,
  selectedInterests,
  onToggleInterest,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg max-h-[85vh] bg-slate-900 border border-cyan-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white flex items-center gap-1.5">
                <span>تحديد الاهتمامات والمطابقة الذكية 🎯</span>
              </h3>
              <p className="text-xs text-gray-400">
                اختر المجالات التي تحبها ليقوم الـ AI باختيار أقرب شخص يشاركك نفس الشغف
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interests Grid */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-400 font-medium">
            <span>تم تحديد ({selectedInterests.length}) اهتمامات</span>
            <span className="text-cyan-400 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>مطابقة AI دقيقة 100%</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {ALL_INTERESTS.map((interest) => {
              const isSelected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  onClick={() => onToggleInterest(interest)}
                  className={`p-3 rounded-2xl font-bold text-xs md:text-sm text-right transition-all flex items-center justify-between border ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border-cyan-400 text-cyan-200 shadow-md ring-1 ring-cyan-400/50'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300'
                  }`}
                >
                  <span>{interest}</span>
                  {isSelected ? (
                    <div className="w-5 h-5 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-white/20" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-white/10 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-extrabold text-xs shadow-lg transition-all"
          >
            حفظ وتفعيل المطابقة الذكية 🚀
          </button>
        </div>
      </div>
    </div>
  );
};
