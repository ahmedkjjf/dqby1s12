import React from 'react';
import { Flame, X, Users, Clock, Sparkles, ArrowLeft } from 'lucide-react';
import { LIVE_EVENTS } from '../data/missions';
import { LiveEvent } from '../types';

interface EventsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoinEvent: (event: LiveEvent) => void;
}

export const EventsModal: React.FC<EventsModalProps> = ({
  isOpen,
  onClose,
  onJoinEvent,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-xl max-h-[85vh] bg-slate-900 border border-purple-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-rose-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Flame className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white flex items-center gap-1.5">
                <span>الفعاليات والغرف المباشرة 🎉</span>
              </h3>
              <p className="text-xs text-gray-400">انضم للغرف المتخصصة لمقابلة أشخاص يشاركونك نفس الحدث</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Events List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {LIVE_EVENTS.map((ev) => (
            <div
              key={ev.id}
              style={{ background: ev.banner }}
              className="p-5 rounded-3xl border border-white/15 shadow-xl relative overflow-hidden flex flex-col justify-between gap-4 group"
            >
              <div className="flex items-start justify-between">
                <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-bold text-white border border-white/20">
                  {ev.badge}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-300 bg-black/40 px-2.5 py-1 rounded-full">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{ev.timeRemaining}</span>
                </span>
              </div>

              <div>
                <h4 className="text-base md:text-lg font-black text-white">{ev.titleAr}</h4>
                <p className="text-xs text-gray-200 mt-1 leading-relaxed">{ev.descriptionAr}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/15">
                <span className="flex items-center gap-1.5 text-xs text-gray-300 font-semibold">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <span>{ev.participants.toLocaleString()} متصل في الغرفة</span>
                </span>

                <button
                  onClick={() => {
                    onJoinEvent(ev);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-white text-slate-950 font-black text-xs shadow-lg hover:bg-orange-400 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <span>دخول الغرفة</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
