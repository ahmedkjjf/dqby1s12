import React from 'react';
import { Crown, X, Check, Sparkles, Zap, Shield, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

interface VIPModalProps {
  isOpen: boolean;
  onClose: () => void;
  isVip: boolean;
  onActivateVip: () => void;
}

export const VIPModal: React.FC<VIPModalProps> = ({
  isOpen,
  onClose,
  isVip,
  onActivateVip,
}) => {
  if (!isOpen) return null;

  const handleUpgrade = () => {
    onActivateVip();
    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } catch {}
  };

  const perks = [
    { title: 'فلترة غير محدودة حسب الجنس (شباب أو بنات)', desc: 'تحديد دقيق للجنس بدون أي قيود أو فترات انتظار' },
    { title: 'شارة التاج الذهبي الملكي والإطار المشع 👑', desc: 'ظهور مميز جداً يلفت الأنظار في كافة المكالمات' },
    { title: 'أولوية قصوى في سرعة المطابقة (Zero Wait)', desc: 'اتصال فوري بأفضل المستخدمين بدون أي تأخير' },
    { title: 'وضع التخفي والخصوصية الفائقة (Stealth Mode)', desc: 'إمكانية إخفاء معلوماتك الشخصية حتى توافق على كشفها' },
    { title: 'مضاعفة نقاط الـXP اليومية والهدايا 2X', desc: 'ترقية مستواك بسرعة البرق وفتح أندر الأوسمة' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-yellow-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Gold Header Banner */}
        <div className="relative bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 p-6 text-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-950 text-yellow-400 flex items-center justify-center shadow-xl border-2 border-yellow-300">
              <Crown className="w-7 h-7 fill-yellow-400" />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight">نظام VIP الملكي 👑</h3>
              <p className="text-xs font-bold text-slate-800">ميزات حصرية وتجربة استثنائية</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-black/10 hover:bg-black/20 text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Perks List */}
        <div className="p-6 space-y-3.5 flex-1 overflow-y-auto">
          {perks.map((p, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
              <div className="w-6 h-6 rounded-full bg-yellow-400/20 text-yellow-400 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <div>
                <h5 className="text-xs md:text-sm font-bold text-white leading-snug">{p.title}</h5>
                <p className="text-[11px] text-gray-400 mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Activation Button */}
        <div className="p-5 bg-slate-950 border-t border-white/10">
          <button
            onClick={handleUpgrade}
            className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
              isVip
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                : 'bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 shadow-amber-500/25 active:scale-95'
            }`}
          >
            <Crown className="w-5 h-5 fill-current" />
            <span>{isVip ? 'أنت عضو VIP مميز بالفعل ✨' : 'تفعيل عضوية VIP مجاناً الآن 🚀'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
