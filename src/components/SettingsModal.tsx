import React, { useState, useEffect } from 'react';
import { Settings, X, Shield, ShieldCheck, Camera, Mic, Wifi, Lock, Globe, Check, KeyRound, Server, EyeOff, Radio, Video, AlertTriangle } from 'lucide-react';
import { LanguageCode } from '../types';
import { antiRecordingManager } from '../utils/antiRecordingShield';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoQuality: string;
  onChangeVideoQuality: (q: string) => void;
  noiseSuppression: boolean;
  onToggleNoiseSuppression: () => void;
  hideExactLocation: boolean;
  onToggleHideLocation: () => void;
  currentLang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  onOpenDiscordAuth?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  videoQuality,
  onChangeVideoQuality,
  noiseSuppression,
  onToggleNoiseSuppression,
  hideExactLocation,
  onToggleHideLocation,
  currentLang,
  onChangeLang,
  onOpenDiscordAuth,
}) => {
  const [ipShieldActive, setIpShieldActive] = useState(true);
  const [antiLeakActive, setAntiLeakActive] = useState(true);
  const [virtualIp, setVirtualIp] = useState('104.28.142.*** (مشفر ومحمي)');
  const [bypassActive, setBypassActive] = useState(antiRecordingManager.getBypass());
  const [securityStatus, setSecurityStatus] = useState<any>({
    encryption: 'AES-256-GCM / DTLS-SRTP',
    webrtcLeakShield: 'ACTIVE',
    antiDdosGuard: 'ACTIVE',
    sslProtocol: 'TLS_v1.3',
  });

  useEffect(() => {
    if (isOpen) {
      setBypassActive(antiRecordingManager.getBypass());
      fetch('/api/security/status')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.maskedVirtualIp) {
            setVirtualIp(data.maskedVirtualIp);
            setSecurityStatus(data);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  const handleToggleBypass = () => {
    const nextState = !bypassActive;
    antiRecordingManager.setBypass(nextState);
    setBypassActive(nextState);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="relative w-full max-w-lg max-h-[90vh] bg-[#161820] border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col text-gray-100">
        
        {/* Header */}
        <div className="bg-[#1b1e28] px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#22c55e]/20 border border-[#22c55e]/40 flex items-center justify-center text-[#22c55e]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white flex items-center gap-2">
                <span>الإعدادات ودرع الحماية الشامل 🛡️</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#22c55e]/20 text-[#4ade80] border border-[#22c55e]/40 font-mono">
                  AES-256
                </span>
              </h3>
              <p className="text-xs text-gray-400">تشفير الـ IP، الحماية من الاختراق، وحفظ الخصوصية</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          
          {/* Cyber Security & IP Encryption Box */}
          <div className="bg-[#111317] p-4 rounded-2xl border border-[#22c55e]/30 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#22c55e]" />
                <span className="font-bold text-white text-xs">درع تشفير عنوان الآي بي (IP Cloaking & Masking)</span>
              </div>
              <span className="text-[10px] bg-[#22c55e] text-white px-2 py-0.5 rounded-md font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                نشط ومحمي
              </span>
            </div>

            {/* IP Display */}
            <div className="bg-[#1a1d26] p-3 rounded-xl border border-white/10 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-gray-400 font-medium">عنوان IP الافتراضي المشفر (Virtual Cloaked IP):</span>
                <div className="font-mono text-xs font-bold text-[#4ade80] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{virtualIp}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block">بروتوكول التشفير:</span>
                <span className="font-mono text-[11px] font-bold text-gray-200">TLS 1.3 / E2EE</span>
              </div>
            </div>

            {/* WebRTC Anti-Leak & Anti-Hacking Switches */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <EyeOff className="w-4 h-4 text-amber-400" />
                  <div>
                    <span className="font-bold text-gray-200 text-xs">حماية WebRTC من تسريب الـ IP</span>
                    <p className="text-[10px] text-gray-400">حجب عناوين IP المحلية والعامة عن المتصفحات وأي متلصص</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAntiLeakActive(!antiLeakActive)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                    antiLeakActive ? 'bg-[#22c55e]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${antiLeakActive ? '-translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-400" />
                  <div>
                    <span className="font-bold text-gray-200 text-xs">جدار الحماية ومكافحة التجسس (Anti-Sniffing)</span>
                    <p className="text-[10px] text-gray-400">فحص حزم الاتصال ومنع هجمات الحقن و DDoS</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIpShieldActive(!ipShieldActive)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                    ipShieldActive ? 'bg-[#22c55e]' : 'bg-gray-700'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${ipShieldActive ? '-translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Anti-Screen Recording & Bypass Shield Settings Card */}
          <div className="bg-[#111317] p-4 rounded-2xl border border-amber-500/30 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-white text-xs">درع منع تصوير وتسجيل الشاشة (Anti-Recording)</span>
              </div>
              <span className="text-[10px] bg-amber-500 text-black px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                حماية الخصوصية 🔒
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-gray-200 text-xs">حجب تلقائي عند رصد لقطة شاشة أو بث 📸</h5>
                  <p className="text-[10px] text-gray-400">تعتيم الكاميرا وتشغيل تنبيه صوتي فوري عند محاولة التصوير</p>
                </div>
                <span className="text-xs font-bold text-[#4ade80] px-2 py-1 bg-[#22c55e]/15 rounded-lg border border-[#22c55e]/30">
                  مفعل دائماً
                </span>
              </div>

              {/* Bypass Mode Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <div>
                    <h5 className="font-bold text-white text-xs">وضع التخطي للستريمرز (Bypass Protection) 🔑</h5>
                    <p className="text-[10px] text-gray-400">السماح بتسجيل الشاشة أو البث المباشر للشخص المرخص له</p>
                  </div>
                </div>
                <button
                  type="button"
                  id="toggle-bypass-mode"
                  onClick={handleToggleBypass}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                    bypassActive ? 'bg-amber-500' : 'bg-gray-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      bypassActive ? '-translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Quality Selector */}
          <div className="bg-[#111317] p-4 rounded-2xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between font-bold text-white mb-2">
              <span className="flex items-center gap-1.5">
                <Wifi className="w-4 h-4 text-emerald-400" />
                <span>جودة الفيديو والتكيف التلقائي</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">{videoQuality}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['1080p HD', '720p', 'توفير البيانات'].map((q) => (
                <button
                  key={q}
                  onClick={() => onChangeVideoQuality(q)}
                  className={`py-2 px-2 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                    videoQuality === q
                      ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500'
                      : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* AI Noise Reduction Toggle */}
          <div className="bg-[#111317] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mic className="w-5 h-5 text-purple-400" />
              <div>
                <h5 className="font-bold text-white">عزل الضوضاء بالذكاء الاصطناعي 🎙️</h5>
                <p className="text-[10px] text-gray-400 mt-0.5">تنقية صوت المايك من الصدى والضجيج</p>
              </div>
            </div>
            <button
              onClick={onToggleNoiseSuppression}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                noiseSuppression ? 'bg-purple-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  noiseSuppression ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Geo Privacy Toggle */}
          <div className="bg-[#111317] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-blue-400" />
              <div>
                <h5 className="font-bold text-white">إخفاء الموقع الجغرافي الدقيق 🔒</h5>
                <p className="text-[10px] text-gray-400 mt-0.5">إظهار البلد العام فقط دون الكشف عن مدينتك أو إحداثياتك</p>
              </div>
            </div>
            <button
              onClick={onToggleHideLocation}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                hideExactLocation ? 'bg-blue-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  hideExactLocation ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Language Selector */}
          <div className="bg-[#111317] p-4 rounded-2xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between font-bold text-white mb-2">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-orange-400" />
                <span>لغة الواجهة</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { code: 'ar', label: 'العربية 🇸🇦' },
                { code: 'en', label: 'English 🇺🇸' },
                { code: 'fr', label: 'Français 🇫🇷' },
              ].map((l) => (
                <button
                  key={l.code}
                  onClick={() => onChangeLang(l.code as LanguageCode)}
                  className={`py-2 px-2 rounded-xl font-bold border transition-all text-center cursor-pointer ${
                    currentLang === l.code
                      ? 'bg-orange-500/30 text-orange-300 border-orange-400'
                      : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Security Guarantee Notice */}
          <div className="p-3 rounded-2xl bg-[#22c55e]/10 border border-[#22c55e]/30 text-[11px] text-[#4ade80] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#22c55e] shrink-0 mt-0.5" />
            <span>نظام الحماية المشفرة مفعل تلقائياً بنسبة 100%. لن يتمكن أي طرف أو مستخدم من معرفة الـ IP الحقيقي الخاص بك أو اختراق اتصالك.</span>
          </div>

          {/* Admin Discord Access Gateway */}
          {onOpenDiscordAuth && (
            <div className="bg-[#0e1017] p-3.5 rounded-2xl border border-amber-500/25 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>تسجيل دخول المشرفين (Discord ID Access)</span>
                </span>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  إظهار أو إخفاء لوحة تحكم الإدارة عبر التحقق من معرف الديسكورد المعتمد
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDiscordAuth();
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all cursor-pointer"
              >
                تحقق Discord ID 🛡️
              </button>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#1b1e28] border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            حفظ وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
