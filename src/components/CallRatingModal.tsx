import React, { useState } from 'react';
import { Star, X, Sparkles, Heart, ThumbsUp } from 'lucide-react';
import { PartnerUser } from '../types';

interface CallRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  partner: PartnerUser | null;
  onSubmitRating: (rating: number, tags: string[]) => void;
}

export const CallRatingModal: React.FC<CallRatingModalProps> = ({
  isOpen,
  onClose,
  partner,
  onSubmitRating,
}) => {
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['محترم جداً 🌟', 'محادثة ممتعة 🗣️']);

  if (!isOpen || !partner) return null;

  const tags = [
    'محترم جداً 🌟',
    'محادثة ممتعة 🗣️',
    'طريف ومرح 😂',
    'لاعب ماهر 🎮',
    'مثقف ومفيد 📚',
    'صوت واضح 🎙️'
  ];

  const toggleTag = (t: string) => {
    if (selectedTags.includes(t)) {
      setSelectedTags(selectedTags.filter(item => item !== t));
    } else {
      setSelectedTags([...selectedTags, t]);
    }
  };

  const handleSend = () => {
    onSubmitRating(rating, selectedTags);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-sm bg-slate-900 border border-orange-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col text-center p-6">
        
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-gray-400 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-16 h-16 rounded-2xl mx-auto overflow-hidden border-2 border-orange-500 shadow-lg mb-3">
          <img
            src={partner.avatar}
            alt={partner.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <h3 className="text-base font-black text-white">كيف كانت محادثتك مع {partner.name}؟</h3>
        <p className="text-xs text-gray-400 mt-1">تقييمك يساعدنا في تحسين جودة المطابقة والمجتمع</p>

        {/* 5-Star Rating */}
        <div className="flex items-center justify-center gap-2 my-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className="p-1 hover:scale-125 transition-transform"
            >
              <Star
                className={`w-8 h-8 ${
                  star <= rating
                    ? 'text-amber-400 fill-amber-400 drop-shadow-md'
                    : 'text-gray-600'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Compliment Tags */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-5">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => toggleTag(t)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all border ${
                selectedTags.includes(t)
                  ? 'bg-orange-500/20 text-orange-300 border-orange-400'
                  : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <button
          onClick={handleSend}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-extrabold text-xs shadow-lg hover:from-orange-600 hover:to-rose-600 transition-all"
        >
          إرسال التقييم (+25 XP) ✨
        </button>
      </div>
    </div>
  );
};
