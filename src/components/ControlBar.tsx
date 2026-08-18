import React from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  Flame, 
  SlidersHorizontal, 
  ShieldAlert
} from 'lucide-react';
import { Gender, CountryInfo } from '../types';

interface ControlBarProps {
  isStreaming: boolean;
  onStart: () => void;
  onNext: () => void;
  onStop: () => void;
  selectedCountry: CountryInfo;
  onOpenCountryModal: () => void;
  selectedGender: Gender;
  onToggleGender: () => void;
  onOpenInterestsModal: () => void;
  onTriggerIcebreaker: () => void;
  onTriggerSmartNext: () => void;
  onOpenEmergencyModal: () => void;
  isAiMatchActive: boolean;
  onToggleAiMatch: () => void;
  isSmartNextLoading: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  isStreaming,
  onStart,
  onNext,
  onStop,
  selectedCountry,
  onOpenCountryModal,
  selectedGender,
  onToggleGender,
  onOpenInterestsModal,
  onTriggerIcebreaker,
  onTriggerSmartNext,
  onOpenEmergencyModal,
  isAiMatchActive,
  onToggleAiMatch,
  isSmartNextLoading,
}) => {
  const getGenderEmoji = () => {
    switch (selectedGender) {
      case 'male':
        return '👦';
      case 'female':
        return '👧';
      default:
        return '🧑';
    }
  };

  return (
    <div dir="ltr" className="w-full select-none">
      {/* 4 ICONIC OMETV TACTILE 3D BUTTONS (STRICT LTR ORDER: [START/NEXT | STOP | COUNTRY | I AM]) */}
      <div className="grid grid-cols-4 gap-2 md:gap-3 h-[115px] sm:h-[135px] md:h-[155px]">
        
        {/* BUTTON 1: START / NEXT (SOLID GREEN 3D) */}
        <button
          id="btn-start-next"
          onClick={isStreaming ? onNext : onStart}
          className="relative h-full rounded-2xl bg-[#22c55e] hover:bg-[#16a34a] active:translate-y-1 active:shadow-none text-white font-extrabold text-xl sm:text-2xl md:text-3xl flex items-center justify-center shadow-[0_6px_0_0_#15803d] transition-all cursor-pointer border border-[#16a34a]/60"
        >
          <span>{isStreaming ? 'Next' : 'Start'}</span>
        </button>

        {/* BUTTON 2: STOP (SALMON RED 3D) */}
        <button
          id="btn-stop"
          onClick={onStop}
          disabled={!isStreaming}
          className={`relative h-full rounded-2xl bg-[#f87171] hover:bg-[#ef4444] active:translate-y-1 active:shadow-none text-white font-extrabold text-xl sm:text-2xl md:text-3xl flex items-center justify-center shadow-[0_6px_0_0_#b91c1c] transition-all cursor-pointer border border-[#ef4444]/60 ${
            !isStreaming ? 'opacity-40 cursor-not-allowed shadow-[0_6px_0_0_#7f1d1d]' : ''
          }`}
        >
          <span>Stop</span>
        </button>

        {/* BUTTON 3: COUNTRY (CRISP WHITE CARD WITH EMBEDDED FLAG) */}
        <button
          id="btn-country-filter"
          onClick={onOpenCountryModal}
          className="relative h-full rounded-2xl bg-white hover:bg-[#f8fafc] active:translate-y-1 active:shadow-none text-[#1e293b] font-bold text-sm sm:text-base md:text-lg flex flex-col items-center justify-center gap-1 shadow-[0_6px_0_0_#cbd5e1] transition-all cursor-pointer border border-[#e2e8f0] px-1 group"
        >
          <span className="text-xs sm:text-sm text-gray-500 font-semibold tracking-wide">Country:</span>
          <span className="text-2xl sm:text-3xl group-hover:scale-110 transition-transform">
            {selectedCountry.flag || '🌍'}
          </span>
        </button>

        {/* BUTTON 4: I AM (GENDER SELECTOR) */}
        <button
          id="btn-gender-filter"
          onClick={onToggleGender}
          className="relative h-full rounded-2xl bg-white hover:bg-[#f8fafc] active:translate-y-1 active:shadow-none text-[#1e293b] font-bold text-sm sm:text-base md:text-lg flex flex-col items-center justify-center gap-1 shadow-[0_6px_0_0_#cbd5e1] transition-all cursor-pointer border border-[#e2e8f0] px-1 group"
        >
          <span className="text-xs sm:text-sm text-gray-500 font-semibold tracking-wide">I am:</span>
          <span className="text-2xl sm:text-3xl group-hover:scale-110 transition-transform">
            {getGenderEmoji()}
          </span>
        </button>

      </div>

    </div>
  );
};
