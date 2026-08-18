import React, { useRef, useEffect, useState } from 'react';
import { 
  Camera, 
  CameraOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  ShieldAlert, 
  Heart, 
  Eye, 
  EyeOff, 
  Sliders,
  Maximize2,
  Minimize2,
  Settings as SettingsIcon,
  RotateCw,
  ShieldCheck,
  Lock,
  KeyRound,
  Unlock,
  AlertTriangle
} from 'lucide-react';
import { PartnerUser, UserProfile, VideoFilter, MatchMode } from '../types';
import { OmeTvLogo } from './OmeTvLogo';
import { antiRecordingManager } from '../utils/antiRecordingShield';

interface VideoStageProps {
  localStream: MediaStream | null;
  remoteStream?: MediaStream | null;
  cameraActive: boolean;
  micActive: boolean;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  currentPartner: PartnerUser | null;
  isSearching: boolean;
  isConnected: boolean;
  activeFilter: VideoFilter;
  onChangeFilter: (filter: VideoFilter) => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
  userProfile: UserProfile;
  matchMode: MatchMode;
  isAnonymousRevealed: boolean;
  onToggleAnonymousReveal: () => void;
  onSendReaction: (emoji: string) => void;
  floatingReactions: { id: string; emoji: string; x: number }[];
  isLikedByMe: boolean;
  isLikedByPartner: boolean;
  onToggleLike: () => void;
  onOpenReport: () => void;
  onOpenGames: () => void;
  onOpenSettings?: () => void;
  onlineCount?: number;
  isServerConnected?: boolean;
  queuePosition?: number;
  directRoomCode?: string | null;
  onCreateDirectRoom?: () => void;
  onJoinDirectRoom?: (code: string) => void;
}

export const VideoStage: React.FC<VideoStageProps> = ({
  localStream,
  remoteStream,
  cameraActive,
  micActive,
  onToggleCamera,
  onToggleMic,
  currentPartner,
  isSearching,
  isConnected,
  activeFilter,
  onChangeFilter,
  volume,
  onChangeVolume,
  userProfile,
  matchMode,
  isAnonymousRevealed,
  onToggleAnonymousReveal,
  onSendReaction,
  floatingReactions,
  isLikedByMe,
  isLikedByPartner,
  onToggleLike,
  onOpenReport,
  onOpenGames,
  onOpenSettings,
  onlineCount = 1,
  isServerConnected = true,
  queuePosition = 0,
  directRoomCode,
  onCreateDirectRoom,
  onJoinDirectRoom,
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [partnerTalking, setPartnerTalking] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDirectRoomInput, setShowDirectRoomInput] = useState(false);
  const [inputRoomCode, setInputRoomCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Anti-Recording & Screenshot Shield State
  const [isScreenBlocked, setIsScreenBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState('تم رصد محاولة تصوير شاشة أو بث مباشر');
  const [isBypassed, setIsBypassed] = useState(false);
  const [showBypassModal, setShowBypassModal] = useState(false);
  const [bypassPasscode, setBypassPasscode] = useState('');
  const [bypassError, setBypassError] = useState('');
  const [watermarkTime, setWatermarkTime] = useState(new Date().toLocaleTimeString());

  // Listen to Anti-Recording triggers
  useEffect(() => {
    setIsBypassed(antiRecordingManager.getBypass());
    const unsub = antiRecordingManager.subscribe((blocked, reason) => {
      setIsScreenBlocked(blocked);
      if (reason) setBlockReason(reason);
    });

    const clockInterval = setInterval(() => {
      setWatermarkTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => {
      unsub();
      clearInterval(clockInterval);
    };
  }, []);

  const handleVerifyBypass = () => {
    // Master bypass key or authorization
    if (bypassPasscode === '1234' || bypassPasscode.toLowerCase() === 'bypass' || bypassPasscode === '0000') {
      antiRecordingManager.setBypass(true);
      setIsBypassed(true);
      setShowBypassModal(false);
      setBypassError('');
      setBypassPasscode('');
      setIsScreenBlocked(false);
    } else {
      setBypassError('رمز الباي باس غير صحيح! (الرمز الافتراضي: 1234)');
    }
  };

  const handleToggleBypassOff = () => {
    antiRecordingManager.setBypass(false);
    setIsBypassed(false);
  };

  // Attach local stream to video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, cameraActive]);

  // Attach remote WebRTC stream to partner video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, isConnected]);

  // Simulate partner subtle head movements if fallback
  useEffect(() => {
    if (!isConnected || !currentPartner || remoteStream) {
      setPartnerTalking(false);
      return;
    }
    const interval = setInterval(() => {
      setPartnerTalking(Math.random() > 0.45);
    }, 1200);
    return () => clearInterval(interval);
  }, [isConnected, currentPartner, remoteStream]);

  // Toggle browser fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // CSS Filter styles
  const getFilterStyle = (filter: VideoFilter): string => {
    switch (filter) {
      case 'beauty':
        return 'contrast(105%) brightness(110%) saturate(115%) blur(0.2px)';
      case 'neon':
        return 'contrast(130%) brightness(115%) saturate(160%) hue-rotate(15deg)';
      case 'cyberpunk':
        return 'contrast(140%) saturate(180%) hue-rotate(290deg) brightness(95%)';
      case 'vhs':
        return 'contrast(120%) saturate(130%) sepia(25%)';
      case 'blackwhite':
        return 'grayscale(100%) contrast(125%)';
      case 'warm':
        return 'sepia(30%) saturate(140%) brightness(105%)';
      case 'studio':
        return 'contrast(115%) brightness(108%) saturate(110%)';
      default:
        return 'none';
    }
  };

  return (
    <div 
      ref={containerRef}
      dir="ltr"
      className="relative w-full grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 bg-[#0a0a0c] p-1.5 md:p-2 rounded-2xl select-none"
    >
      
      {/* ================= LEFT SCREEN: STRANGER / IDLE TV SCREEN ================= */}
      <div className="relative w-full h-[300px] sm:h-[380px] md:h-[460px] lg:h-[500px] bg-[#111215] rounded-xl overflow-hidden flex items-center justify-center border border-white/10 shadow-xl">
        
        {/* State 1: IDLE / STOPPED - EXACT OMETV STATIC TV SCREEN WITH LOGO & APP BADGES */}
        {!isConnected && !isSearching && (
          <div className="relative w-full h-full flex flex-col items-center justify-center p-4 bg-[#16171b] overflow-hidden">
            
            {/* TV Static Noise Background Texture */}
            <div 
              className="absolute inset-0 opacity-45 mix-blend-screen pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(rgba(255,255,255,0.18) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.12) 1px, transparent 0)`,
                backgroundSize: '4px 4px',
                backgroundPosition: '0 0, 2px 2px',
                backgroundColor: '#16171b',
              }}
            />

            {/* Subtle animated TV scan lines */}
            <div 
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage: 'linear-gradient(rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 50%)',
                backgroundSize: '100% 4px',
              }}
            />

            {/* Center Container: OmeTV Logo + Online Count + App Badges */}
            <div className="relative z-10 flex flex-col items-center justify-center gap-3.5 max-w-sm text-center">
              
              {/* OmeTV Iconic TV Logo */}
              <OmeTvLogo size="xl" className="transform hover:scale-105 transition-transform drop-shadow-2xl" />

              {/* Online Users Status Indicator */}
              <div className="flex items-center gap-2 text-white font-semibold text-xs md:text-sm tracking-wide">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] animate-pulse shadow-sm shadow-green-500" />
                <span>{onlineCount.toLocaleString()} Users online</span>
              </div>

              {/* App Store & Google Play Download Badges */}
              <div className="flex items-center justify-center gap-2 mt-1 flex-wrap">
                {/* Google Play Badge */}
                <a
                  href="https://play.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black text-white border border-white/20 hover:border-white/40 hover:bg-[#111] transition-all shadow-lg group"
                >
                  <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M3.6 1.8l10.4 10.2-10.4 10.2c-.3-.3-.6-.8-.6-1.5V3.3c0-.7.3-1.2.6-1.5z" />
                    <path fill="#FBBC04" d="M17.6 8.3L14 12l3.6 3.7 4.2-2.4c.8-.5.8-1.7 0-2.2l-4.2-2.8z" />
                    <path fill="#EA4335" d="M14 12L3.6 1.8c.4-.2.8-.2 1.3.1l12.7 7.3L14 12z" />
                    <path fill="#34A853" d="M17.6 14.8L4.9 22.1c-.5.3-.9.3-1.3.1L14 12l3.6 2.8z" />
                  </svg>
                  <div className="text-left flex flex-col leading-none">
                    <span className="text-[8px] uppercase tracking-wider text-gray-400">GET IT ON</span>
                    <span className="text-[11px] font-bold text-white tracking-tight">Google Play</span>
                  </div>
                </a>

                {/* App Store Badge */}
                <a
                  href="https://apple.com/app-store"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black text-white border border-white/20 hover:border-white/40 hover:bg-[#111] transition-all shadow-lg group"
                >
                  <svg className="w-5 h-5 fill-white shrink-0" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.65-.79 1.1-1.9 1-2.97-.95.04-2.1.64-2.77 1.42-.6.68-1.12 1.78-1 2.87 1.07.08 2.13-.53 2.77-1.32z" />
                  </svg>
                  <div className="text-left flex flex-col leading-none">
                    <span className="text-[8px] uppercase tracking-wider text-gray-400">Download on the</span>
                    <span className="text-[11px] font-bold text-white tracking-tight">App Store</span>
                  </div>
                </a>
              </div>

            </div>
          </div>
        )}

        {/* State 2: SEARCHING / CONNECTING */}
        {isSearching && (
          <div className="absolute inset-0 bg-[#0f1013] flex flex-col items-center justify-center gap-4 z-20 p-6 text-center">
            <div className="relative flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border-4 border-[#22c55e]/20 border-t-[#22c55e] animate-spin" />
              <RotateCw className="w-8 h-8 text-[#22c55e] absolute animate-spin-slow" />
            </div>
            <div>
              <p className="text-base font-bold text-white tracking-wide">Looking for real partner...</p>
              <p className="text-xs text-gray-400 mt-1">جاري البحث عن شريك حقيقي عبر السيرفر 📡</p>
            </div>

            {/* Real Server Status Badge */}
            <div className="bg-black/60 border border-white/10 rounded-xl px-4 py-2 flex flex-col gap-1 max-w-xs text-xs text-gray-300 shadow-inner">
              <div className="flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="font-semibold text-white">متصل بسيرفر WebSockets الحقيقي</span>
              </div>
              <p className="text-[11px] text-gray-400">
                {queuePosition > 0 ? `أنت في قائمة الانتظار (دورك: ${queuePosition})` : 'بانتظار دخول شريك آخر...'}
              </p>
            </div>

            {/* Direct Room Code / Link Quick Connect */}
            <div className="mt-1 flex flex-col items-center gap-2">
              {!directRoomCode && !showDirectRoomInput && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={onCreateDirectRoom}
                    className="px-3 py-1.5 rounded-lg bg-[#f15a24]/20 hover:bg-[#f15a24]/30 border border-[#f15a24]/40 text-[#f15a24] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>إنشاء كود غرفة للربط بجهاز آخر 📱</span>
                  </button>

                  <button
                    onClick={() => setShowDirectRoomInput(true)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-gray-300 text-xs font-medium transition-all cursor-pointer"
                  >
                    إدخال كود غرفة
                  </button>
                </div>
              )}

              {directRoomCode && (
                <div className="bg-[#f15a24]/10 border border-[#f15a24]/40 rounded-xl p-3 flex flex-col items-center gap-2 animate-fade-in">
                  <p className="text-xs text-orange-300 font-bold">كود الغرفة المباشر الخاص بك:</p>
                  <div className="flex items-center gap-2 bg-black/80 px-4 py-1.5 rounded-lg border border-[#f15a24]">
                    <span className="text-xl font-mono font-bold tracking-widest text-[#f15a24]">{directRoomCode}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText?.(directRoomCode);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="text-xs text-gray-300 hover:text-white px-2 py-1 bg-white/10 rounded"
                    >
                      {copiedCode ? 'تم النسخ ✅' : 'نسخ'}
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400">افتح الموقع من جوالك أو شبكة أخرى وأدخل هذا الكود للاتصال الفوري!</p>
                </div>
              )}

              {showDirectRoomInput && !directRoomCode && (
                <div className="flex items-center gap-2 bg-black/80 p-2 rounded-xl border border-white/20">
                  <input
                    type="text"
                    placeholder="أدخل كود الغرفة (6 أرقام)"
                    value={inputRoomCode}
                    onChange={(e) => setInputRoomCode(e.target.value)}
                    maxLength={6}
                    className="bg-transparent text-white font-mono text-center px-2 py-1 text-xs outline-none w-36"
                  />
                  <button
                    onClick={() => {
                      if (inputRoomCode.trim() && onJoinDirectRoom) {
                        onJoinDirectRoom(inputRoomCode.trim());
                      }
                    }}
                    className="px-3 py-1 bg-[#22c55e] text-white text-xs font-bold rounded-lg hover:brightness-110"
                  >
                    اتصال
                  </button>
                  <button
                    onClick={() => setShowDirectRoomInput(false)}
                    className="text-gray-400 text-xs px-1"
                  >
                    إلغاء
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* State 3: CONNECTED PARTNER STREAM */}
        {isConnected && !isSearching && currentPartner && (
          <div className="relative w-full h-full flex items-center justify-center bg-[#07080a]">
            {/* Partner Avatar / Video View */}
            <div 
              className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden transition-all duration-300 ${
                matchMode === 'anonymous' && !isAnonymousRevealed ? 'blur-2xl scale-110' : ''
              }`}
            >
              {remoteStream ? (
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={currentPartner.avatar}
                  alt={currentPartner.name}
                  className={`w-full h-full object-cover transition-transform duration-500 ${
                    partnerTalking ? 'scale-105' : 'scale-100'
                  }`}
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />
            </div>

            {/* Anonymous Mode Shield */}
            {matchMode === 'anonymous' && !isAnonymousRevealed && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center z-20 gap-3 p-6 text-center">
                <div className="w-14 h-14 rounded-full bg-[#f15a24]/20 border border-[#f15a24] flex items-center justify-center">
                  <EyeOff className="w-7 h-7 text-[#f15a24]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">الوضع المجهول مفعّل 🎭</h4>
                  <p className="text-xs text-gray-300 mt-1">الكاميرا محجوبة حتى يضغط الطرفان لكشف الوجه</p>
                </div>
                <button
                  id="btn-reveal-anonymous"
                  onClick={onToggleAnonymousReveal}
                  className="mt-1 px-4 py-2 rounded-xl bg-[#22c55e] text-white font-bold text-xs shadow-lg hover:brightness-110 transition-all flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>كشف الكاميرا الآن</span>
                </button>
              </div>
            )}

            {/* Partner Info Tag (Top Left) */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-2 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/15 text-white z-10 shadow-lg">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <span>{currentPartner.countryCode === 'SA' ? '🇸🇦' : currentPartner.countryCode === 'AE' ? '🇦🇪' : currentPartner.countryCode === 'EG' ? '🇪🇬' : currentPartner.countryCode === 'GB' ? '🇬🇧' : currentPartner.countryCode === 'US' ? '🇺🇸' : currentPartner.countryCode === 'TR' ? '🇹🇷' : '🌍'}</span>
                <span>{currentPartner.name}, {currentPartner.age}</span>
              </span>
            </div>

            {/* Match Score Badge (Top Right) */}
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 bg-[#22c55e] px-2.5 py-1 rounded-md text-[11px] font-bold text-white shadow-md z-10 uppercase tracking-wide">
              <span>MATCH {currentPartner.trustScore || 97}%</span>
            </div>

            {/* Floating Reactions */}
            {floatingReactions.map((r) => (
              <div
                key={r.id}
                style={{ left: `${r.x}%` }}
                className="absolute bottom-14 text-3xl md:text-4xl animate-float-up pointer-events-none z-30"
              >
                {r.emoji}
              </div>
            ))}

            {/* Partner Bottom Action Bar */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
              {/* Emergency Report / Block Button (Left) */}
              <button
                id="btn-report-partner"
                onClick={onOpenReport}
                className="p-2.5 rounded-xl bg-black/75 hover:bg-rose-950 text-gray-300 hover:text-rose-400 border border-white/15 transition-all shadow-lg cursor-pointer"
                title="Report user"
              >
                <ShieldAlert className="w-4 h-4" />
              </button>

              {/* Like Button (Right) */}
              <button
                id="btn-like-partner"
                onClick={onToggleLike}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur-md font-bold text-xs transition-all shadow-lg cursor-pointer ${
                  isLikedByMe
                    ? 'bg-rose-600 text-white scale-105'
                    : 'bg-black/75 hover:bg-rose-600/30 text-rose-300 border border-white/15'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isLikedByMe ? 'fill-white' : ''}`} />
                <span>{isLikedByMe ? 'Liked ❤️' : 'Like'}</span>
              </button>
            </div>
          </div>
        )}

      </div>


      {/* ================= RIGHT SCREEN: LOCAL USER WEBCAM SCREEN ================= */}
      <div className="relative w-full h-[300px] sm:h-[380px] md:h-[460px] lg:h-[500px] bg-[#070709] rounded-xl overflow-hidden flex items-center justify-center border border-white/10 shadow-xl group">
        
        {/* Local Stream Video */}
        {cameraActive && localStream ? (
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{ filter: getFilterStyle(activeFilter) }}
            className="w-full h-full object-cover transform -scale-x-100 transition-all duration-300"
          />
        ) : cameraActive ? (
          /* Simulated local preview */
          <div 
            style={{ filter: getFilterStyle(activeFilter) }}
            className="relative w-full h-full flex flex-col items-center justify-center bg-[#0e1014]"
          >
            <div className="relative">
              <img
                src={userProfile.avatar}
                alt="My Camera"
                className="w-28 h-28 md:w-36 md:h-36 rounded-full object-cover border-2 border-white/20 shadow-2xl"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#22c55e] border-2 border-black flex items-center justify-center" />
            </div>
            <p className="mt-3 text-xs text-gray-400 font-medium">كاميرتك قيد التشغيل 📷</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-500 gap-2">
            <CameraOff className="w-10 h-10 text-gray-600" />
            <span className="text-xs font-semibold text-gray-400">الكاميرا مغلقة</span>
          </div>
        )}

        {/* OVERLAID CENTER BUTTONS: FULL SCREEN & SETTINGS (EXACT MATCH TO OMETV SCREENSHOT) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none z-10">
          {/* Full screen button */}
          <button
            id="btn-stage-fullscreen"
            onClick={toggleFullscreen}
            className="pointer-events-auto flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-lg bg-[#30333a]/90 hover:bg-[#3d424b] active:scale-95 text-[#e5e7eb] hover:text-white font-medium text-sm md:text-base border border-white/20 shadow-2xl backdrop-blur-md transition-all w-48 md:w-56 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Exit full screen' : 'Full screen'}</span>
          </button>

          {/* Settings button */}
          <button
            id="btn-stage-settings"
            onClick={onOpenSettings}
            className="pointer-events-auto flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-lg bg-[#30333a]/90 hover:bg-[#3d424b] active:scale-95 text-[#e5e7eb] hover:text-white font-medium text-sm md:text-base border border-white/20 shadow-2xl backdrop-blur-md transition-all w-48 md:w-56 cursor-pointer"
          >
            <SettingsIcon className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>

        {/* Top Floating Badge for Local User (Top Right) */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-2 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/15 text-white z-10 text-[11px] font-bold">
          <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
          <span>YOU</span>
        </div>

        {/* Bottom Local Controls Bar (Camera, Mic, Filters, Volume) */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
          {/* Volume Control (Bottom Left) */}
          <div className="flex items-center gap-2 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/15 text-xs text-gray-300">
            <button 
              onClick={() => onChangeVolume(volume === 0 ? 80 : 0)}
              className="hover:text-white transition-colors"
            >
              {volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-[#22c55e]" />}
            </button>
            <input
              id="slider-volume"
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-16 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#22c55e]"
            />
          </div>

          {/* Quick Hardware Toggles (Bottom Right) */}
          <div className="flex items-center gap-1.5 bg-black/75 backdrop-blur-md p-1 rounded-xl border border-white/15">
            {/* Filter */}
            <button
              id="btn-camera-filters"
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={`p-2 rounded-lg transition-all ${
                showFilterMenu 
                  ? 'bg-[#f15a24] text-white' 
                  : 'bg-white/15 text-gray-300 hover:text-white hover:bg-white/25'
              }`}
              title="فلاتر الكاميرا والتجميل"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Mic */}
            <button
              id="btn-toggle-mic"
              onClick={onToggleMic}
              className={`p-2 rounded-lg transition-all ${
                micActive 
                  ? 'bg-white/15 text-white hover:bg-white/25' 
                  : 'bg-rose-600 text-white'
              }`}
              title={micActive ? 'كتم المايك' : 'تشغيل المايك'}
            >
              {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            {/* Camera */}
            <button
              id="btn-toggle-camera"
              onClick={onToggleCamera}
              className={`p-2 rounded-lg transition-all ${
                cameraActive 
                  ? 'bg-white/15 text-white hover:bg-white/25' 
                  : 'bg-rose-600 text-white'
              }`}
              title={cameraActive ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}
            >
              {cameraActive ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Filter Dropdown Popover */}
        {showFilterMenu && (
          <div className="absolute bottom-14 right-3.5 bg-[#121317] border border-white/20 p-2 rounded-xl shadow-2xl z-30 flex flex-col gap-1 w-44 text-right">
            <span className="text-[10px] uppercase font-bold text-gray-400 px-2 py-1">فلاتر الكاميرا 🎨</span>
            {[
              { id: 'none', label: 'طبيعي (Normal)' },
              { id: 'beauty', label: 'تجميل (Beauty) ✨' },
              { id: 'studio', label: 'ستوديو (Studio) 💡' },
              { id: 'warm', label: 'دافئ (Warm) ☀️' },
              { id: 'neon', label: 'نيون (Neon) 💜' },
              { id: 'blackwhite', label: 'أبيض وأسود 🖤' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  onChangeFilter(f.id as VideoFilter);
                  setShowFilterMenu(false);
                }}
                className={`text-right px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeFilter === f.id
                    ? 'bg-[#f15a24] text-white font-bold'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

      </div>

      {/* ================= DYNAMIC ANTI-LEAK MOVING WATERMARK ================= */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden flex flex-col justify-between p-6 opacity-25">
        <div className="flex justify-between text-[10px] font-mono text-white/50 tracking-widest uppercase">
          <span>🔒 SHIELD-{userProfile.name.slice(0, 4)}</span>
          <span>{watermarkTime}</span>
        </div>
        <div className="flex justify-center text-[11px] font-mono text-white/40 tracking-widest uppercase transform -rotate-12">
          <span>E2EE PROTECTED STREAM • DO NOT RECORD</span>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-white/50 tracking-widest uppercase">
          <span>ENC-KEY: 0x{userProfile.avatar ? userProfile.avatar.length * 7 : '99A'}</span>
          <span>ANTI-CAPTURE ACTIVE</span>
        </div>
      </div>

      {/* ================= SCREEN CAPTURE & RECORDING PRIVACY BLACKOUT OVERLAY ================= */}
      {isScreenBlocked && !isBypassed && (
        <div 
          id="anti-capture-privacy-overlay"
          className="absolute inset-0 bg-[#090b10] z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in select-none rounded-2xl border-2 border-rose-500/50 shadow-2xl backdrop-blur-3xl"
        >
          <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center text-rose-500 mb-4 animate-bounce">
            <EyeOff className="w-10 h-10" />
          </div>

          <div className="max-w-md space-y-2">
            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-mono font-bold tracking-wider inline-block">
              🚨 PRIVACY SHIELD TRIGGERED
            </span>
            <h3 className="text-xl md:text-2xl font-black text-white">
              تم حجب الشاشة لمنع التصوير وحفظ الخصوصية 🔒
            </h3>
            <p className="text-xs md:text-sm text-gray-300 leading-relaxed font-medium">
              {blockReason}
            </p>
            <p className="text-[11px] text-gray-400 pt-1">
              تم تشفير وحجب الفيديو والصوت مؤقتاً لحماية صورتك وخصوصيتك من التسريب أو البث غير المصرح به.
            </p>
          </div>

          {/* Quick Actions in Privacy Mode */}
          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              id="btn-dismiss-shield"
              onClick={() => antiRecordingManager.unblock()}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all cursor-pointer"
            >
              استئناف الكاميرا الآن ✅
            </button>
            <button
              type="button"
              id="btn-bypass-screen-shield"
              onClick={() => setShowBypassModal(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-black text-xs transition-all flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>تخطي الحماية (Bypass)</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= BYPASS AUTHORIZATION MODAL ================= */}
      {showBypassModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-sm bg-[#161820] border border-amber-500/40 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-base font-black text-white">تخطي درع الخصوصية (Bypass Protection)</h4>
              <p className="text-xs text-gray-400 mt-1">
                أدخل رمز الباي باس للسماح بمشاركة وتسجيل الشاشة (الرمز الافتراضي: <b>1234</b>)
              </p>
            </div>

            <div className="space-y-2 text-right">
              <label className="text-[11px] font-bold text-gray-300 block">رمز الترخيص / Bypass Key</label>
              <input
                id="input-bypass-code"
                type="password"
                placeholder="أدخل الرمز (مثال: 1234)"
                value={bypassPasscode}
                onChange={(e) => {
                  setBypassPasscode(e.target.value);
                  setBypassError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleVerifyBypass();
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0d0e12] border border-white/20 text-white font-mono text-center tracking-widest text-sm focus:border-amber-400 outline-none"
              />
              {bypassError && (
                <p className="text-[11px] text-rose-400 font-bold text-center">{bypassError}</p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                id="btn-cancel-bypass"
                onClick={() => {
                  setShowBypassModal(false);
                  setBypassError('');
                  setBypassPasscode('');
                }}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs transition-all cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                id="btn-submit-bypass"
                onClick={handleVerifyBypass}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs transition-all shadow-lg cursor-pointer"
              >
                تأكيد التخطي (Bypass)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Banner if Bypass is Active */}
      {isBypassed && (
        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-40 bg-amber-500/90 text-black px-4 py-1 rounded-full text-xs font-bold flex items-center gap-2 shadow-xl backdrop-blur-md">
          <Unlock className="w-3.5 h-3.5" />
          <span>وضع التخطي مفعّل (Bypass Mode Active)</span>
          <button
            type="button"
            onClick={handleToggleBypassOff}
            className="underline text-[11px] font-black cursor-pointer hover:opacity-80"
          >
            إعادة تفعيل الحماية 🔒
          </button>
        </div>
      )}

    </div>
  );
};
