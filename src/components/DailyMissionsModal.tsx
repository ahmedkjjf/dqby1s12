import React from 'react';
import { Award, X, CheckCircle, Sparkles, Flame, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DailyMission } from '../types';

interface DailyMissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  missions: DailyMission[];
  onClaimMission: (missionId: string, xpReward: number) => void;
  userLevel: number;
}

export const DailyMissionsModal: React.FC<DailyMissionsModalProps> = ({
  isOpen,
  onClose,
  missions,
  onClaimMission,
  userLevel,
}) => {
  if (!isOpen) return null;

  const handleClaim = (m: DailyMission) => {
    onClaimMission(m.id, m.rewardXp);
    try {
      confetti({ particleCount: 70, spread: 60 });
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white flex items-center gap-1.5">
                <span>المهام اليومية والـXP 🏆</span>
              </h3>
              <p className="text-xs text-gray-400">أنجز المهام وارفع مستواك لفتح شارات وميزات حصرية</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Missions List */}
        <div className="p-4 md:p-6 space-y-3">
          {missions.map((m) => {
            const isReadyToClaim = m.progress >= m.target && !m.completed;
            const progressPercent = Math.min(100, Math.round((m.progress / m.target) * 100));

            return (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border transition-all ${
                  m.completed
                    ? 'bg-white/5 border-white/5 opacity-60'
                    : isReadyToClaim
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-lg'
                    : 'bg-slate-950 border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{m.icon}</span>
                    <div>
                      <h4 className="font-bold text-xs md:text-sm text-white">{m.titleAr}</h4>
                      <p className="text-[11px] text-gray-400 mt-0.5">{m.descriptionAr}</p>
                    </div>
                  </div>

                  <span className="text-xs font-bold font-mono text-amber-400 shrink-0">
                    +{m.rewardXp} XP
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-[10px] text-gray-400 font-bold mb-1">
                      <span>التقدم</span>
                      <span>{m.progress} / {m.target}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${progressPercent}%` }}
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                      />
                    </div>
                  </div>

                  {/* Claim Button */}
                  {isReadyToClaim ? (
                    <button
                      onClick={() => handleClaim(m)}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-md animate-bounce"
                    >
                      استلام 🎁
                    </button>
                  ) : m.completed ? (
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>مكتمل</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-gray-500 font-medium">جاري العمل</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
