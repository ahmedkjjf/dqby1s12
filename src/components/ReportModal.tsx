import React, { useState } from 'react';
import { ShieldAlert, X, AlertTriangle, UserX, Flag, CheckCircle2 } from 'lucide-react';
import { PartnerUser } from '../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  partner: PartnerUser | null;
  onReportAndBlock: (reason: string, block: boolean) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  partner,
  onReportAndBlock,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>('محتوى غير لائق أو سلوك مزعج');
  const [blockUser, setBlockUser] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const reasons = [
    'محتوى غير لائق أو مخالف للآداب العامة 🚫',
    'مضايقة أو إساءة لفظية 🤬',
    'كاميرا وهمية / روبوت مزعج 🤖',
    'انتحال شخصية أو احتيال ⚠️',
    'مستخدم يبدو قاصراً دون 18 عاماً 🔞',
    'إعلانات وروابط مشبوهة 📢'
  ];

  const handleSubmit = () => {
    onReportAndBlock(selectedReason, blockUser);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-rose-500/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-rose-950/80 px-6 py-4 border-b border-rose-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white">التبليغ والحظر الفوري 🚨</h3>
              <p className="text-xs text-rose-300">حماية فورية وإنهاء المكالمة الحالية</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {submitted ? (
            <div className="py-8 flex flex-col items-center justify-center text-center gap-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce" />
              <h4 className="text-base font-bold text-white">تم إرسال التبليغ وحظر المستخدم بنجاح</h4>
              <p className="text-xs text-gray-400">شكراً لمساعدتك في إبقاء المجتمع آمناً!</p>
            </div>
          ) : (
            <>
              <p className="text-gray-300">
                يرجى تحديد سبب التبليغ عن <strong className="text-white">{partner?.name || 'المستخدم'}</strong>:
              </p>

              <div className="space-y-2">
                {reasons.map((r) => (
                  <button
                    key={r}
                    onClick={() => setSelectedReason(r)}
                    className={`w-full p-3 rounded-2xl font-bold text-right transition-all flex items-center justify-between border ${
                      selectedReason === r
                        ? 'bg-rose-600/20 border-rose-500 text-rose-200'
                        : 'bg-white/5 hover:bg-white/10 border-white/5 text-gray-300'
                    }`}
                  >
                    <span>{r}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedReason === r ? 'border-rose-400 bg-rose-500' : 'border-white/20'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Block checkbox */}
              <label className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={blockUser}
                  onChange={(e) => setBlockUser(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-500"
                />
                <span className="font-bold text-gray-200">
                  حظر هذا المستخدم نهائياً وعدم مقابلته مجدداً 🚫
                </span>
              </label>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-lg transition-all"
                >
                  إرسال البلاغ وإنهاء المكالمة 🚨
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-gray-300 font-bold text-xs"
                >
                  إلغاء
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
