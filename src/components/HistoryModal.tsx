import React from 'react';
import { Clock, X, Heart, Trash2, Globe, UserPlus, Sparkles } from 'lucide-react';
import { MatchHistoryItem } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: MatchHistoryItem[];
  onToggleFavorite: (id: string) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onToggleFavorite,
  onDeleteHistoryItem,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg max-h-[85vh] bg-slate-900 border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white">سجل المحادثات السابقة 🕒</h3>
              <p className="text-xs text-gray-400">قائمة بالأشخاص الذين قابلتهم في المنصة</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {history.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs">
              لا يوجد سجل محادثات حتى الآن. ابدأ بالدردشة لتسجيل مكالماتك!
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.partnerAvatar}
                    alt={item.partnerName}
                    className="w-12 h-12 rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-white">{item.partnerName}</h4>
                    <span className="text-xs text-gray-400">
                      {item.country} • مدة المكالمة: {Math.floor(item.durationSeconds / 60)}:{(item.durationSeconds % 60).toString().padStart(2, '0')}
                    </span>
                    <span className="text-[10px] text-gray-500 block mt-0.5">{item.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onToggleFavorite(item.id)}
                    className={`p-2 rounded-xl border transition-all ${
                      item.isLiked
                        ? 'bg-rose-600/30 text-rose-400 border-rose-500/50'
                        : 'bg-white/5 text-gray-400 hover:text-rose-400 border-white/10'
                    }`}
                    title="إضافة للمفضلة"
                  >
                    <Heart className={`w-4 h-4 ${item.isLiked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-rose-900/40 text-gray-400 hover:text-rose-400 border border-white/10 transition-all"
                    title="حذف من السجل"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="p-4 bg-slate-950 border-t border-white/10 flex justify-between items-center">
            <button
              onClick={onClearHistory}
              className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح السجل بالكامل</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-white/10 text-white text-xs font-bold"
            >
              إغلاق
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
