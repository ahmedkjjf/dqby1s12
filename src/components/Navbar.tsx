import React from 'react';
import { 
  Globe, 
  Crown, 
  Volume2, 
  VolumeX, 
  Settings, 
  MessageCircle, 
  Award, 
  Sparkles,
  Gamepad2,
  ShieldCheck
} from 'lucide-react';
import { UserProfile, LanguageCode, MatchMode } from '../types';
import { OmeTvLogo } from './OmeTvLogo';

interface NavbarProps {
  userProfile: UserProfile;
  onlineCount: number;
  currentMode: MatchMode;
  onSelectMode: (mode: MatchMode) => void;
  onOpenMap: () => void;
  onOpenProfile: () => void;
  onOpenMessages: () => void;
  onOpenMissions: () => void;
  onOpenEvents: () => void;
  onOpenVIP: () => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onOpenGames?: () => void;
  onOpenAdmin?: () => void;
  isAdminVisible?: boolean;
  onOpenDiscordAuth?: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isAmbientPlaying: boolean;
  onToggleAmbient: () => void;
  currentLang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userProfile,
  onlineCount,
  currentMode,
  onSelectMode,
  onOpenMap,
  onOpenProfile,
  onOpenMessages,
  onOpenMissions,
  onOpenVIP,
  onOpenSettings,
  onOpenGames,
  onOpenAdmin,
  isAdminVisible = false,
  onOpenDiscordAuth,
  soundEnabled,
  onToggleSound,
  currentLang,
}) => {
  const isRtl = currentLang === 'ar';
  const [logoClickCount, setLogoClickCount] = React.useState(0);

  const handleLogoClick = () => {
    const nextCount = logoClickCount + 1;
    setLogoClickCount(nextCount);
    if (nextCount >= 5) {
      setLogoClickCount(0);
      if (onOpenDiscordAuth) onOpenDiscordAuth();
    }
  };

  return (
    <header className="w-full bg-[#0d0e12] border-b border-white/10 px-3 md:px-6 py-2 flex items-center justify-between z-30 sticky top-0 text-gray-100 select-none shadow-md">
      
      {/* Left: OmeTV Brand & Online Count (Always LTR) */}
      <div dir="ltr" className="flex items-center gap-3 md:gap-4">
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={handleLogoClick} title="OmeTV Pro">
          <OmeTvLogo size="sm" className="group-hover:scale-105 transition-transform drop-shadow" />
          <div className="flex flex-col">
            <span className="font-extrabold text-sm md:text-base tracking-tight text-white flex items-center gap-1.5 leading-none">
              OmeTV <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f15a24]/25 text-[#ff6b35] border border-[#f15a24]/40 font-bold uppercase">PRO</span>
            </span>
            <div className="flex items-center gap-1.5 text-[10px] md:text-[11px] text-[#22c55e] font-semibold mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
              <span>{onlineCount.toLocaleString()} {isRtl ? 'متصل' : 'online'}</span>
            </div>
          </div>
        </div>

        {/* Encrypted IP Shield Badge */}
        <button
          id="nav-btn-ip-shield"
          type="button"
          onClick={onOpenSettings}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#4ade80] border border-[#22c55e]/35 text-[11px] font-bold transition-all cursor-pointer shadow-xs active:scale-95"
          title="درع الحماية وتشفير الـ IP مفعل بنجاح"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#22c55e]" />
          <span>IP مشفر 🔒</span>
        </button>

        {/* 👑 Admin Moderation Dashboard Button (ONLY visible when Discord ID is verified & authorized) */}
        {isAdminVisible && onOpenAdmin && (
          <button
            id="nav-btn-admin-dashboard"
            type="button"
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-rose-500/20 hover:from-amber-500/30 hover:to-rose-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-black transition-all cursor-pointer shadow-sm active:scale-95 animate-in fade-in"
            title="لوحة تحكم الإدارة (مفعلة بحساب Discord ID المعتمد)"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>لوحة الإدارة 🛡️</span>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          </button>
        )}
      </div>

      {/* Right: Sound, Settings & Profile */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Direct Messages */}
        <button
          id="nav-btn-messages"
          onClick={onOpenMessages}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition-all cursor-pointer"
          title="الرسائل الخاصة 💬"
        >
          <MessageCircle className="w-4 h-4" />
        </button>

        {/* Sound Toggle */}
        <button
          id="nav-btn-sound"
          onClick={onToggleSound}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition-all cursor-pointer"
          title={soundEnabled ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-[#22c55e]" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
        </button>

        {/* Settings */}
        <button
          id="nav-btn-settings"
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 transition-all cursor-pointer"
          title="الإعدادات ⚙️"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* User Profile */}
        <button
          id="nav-btn-profile"
          onClick={onOpenProfile}
          className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
        >
          <img
            src={userProfile.avatar}
            alt={userProfile.name}
            className="w-6 h-6 rounded-full object-cover border border-white/20"
            referrerPolicy="no-referrer"
          />
          <span className="text-xs font-bold text-white hidden md:inline">{userProfile.name}</span>
        </button>
      </div>

    </header>
  );
};
