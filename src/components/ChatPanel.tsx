import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Smile, 
  Gift, 
  Languages, 
  Sparkles, 
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ChatMessage, VirtualGift, PartnerUser, UserProfile } from '../types';
import { VIRTUAL_GIFTS } from '../data/mockUsers';
import { OmeTvLogo } from './OmeTvLogo';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onSendGift: (gift: VirtualGift) => void;
  currentPartner: PartnerUser | null;
  isConnected: boolean;
  smartReplies: string[];
  onSelectSmartReply: (reply: string) => void;
  autoTranslate: boolean;
  onToggleAutoTranslate: () => void;
  userProfile: UserProfile;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  onSendMessage,
  onSendGift,
  currentPartner,
  isConnected,
  smartReplies,
  onSelectSmartReply,
  autoTranslate,
  onToggleAutoTranslate,
  userProfile,
}) => {
  const [inputText, setInputText] = useState('');
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleSelectGift = (gift: VirtualGift) => {
    onSendGift(gift);
    setShowGiftModal(false);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {}
  };

  const emojis = ['😀', '😂', '😍', '🔥', '👍', '👋', '❤️', '🌹', '✨', '😎', '🥳', '🙌'];

  return (
    <div dir="ltr" className="relative w-full h-[145px] sm:h-[165px] md:h-[185px] flex flex-col bg-[#121316] rounded-2xl overflow-hidden border border-white/10 shadow-xl select-none">
      
      {/* Top Disclaimer Speech Bubble Banner (Dark theme) */}
      <div className="bg-[#181a20] px-3 py-2 border-b border-white/10 flex items-center gap-2.5 shrink-0">
        {/* Little OmeTV Logo Icon */}
        <OmeTvLogo size="sm" className="shrink-0 scale-90" />

        {/* Speech Bubble with Rules */}
        <div className="relative flex-1 bg-[#22252e] px-3 py-1.5 rounded-xl border border-white/10 text-[11px] md:text-xs text-gray-300 leading-tight shadow-xs">
          {/* Arrow Triangle for Speech bubble */}
          <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[6px] border-r-[#22252e] border-l-0" />
          
          <span>
            By using this videochat you agree with our{' '}
            <button 
              onClick={() => setShowRulesModal(true)} 
              className="text-[#60a5fa] hover:text-[#93c5fd] hover:underline font-bold cursor-pointer"
            >
              rules
            </button>
            . Rules violators will be banned. Try to keep your face visible in camera frame.
          </span>
        </div>

        {/* Translation Switch Badge */}
        <button
          onClick={onToggleAutoTranslate}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 transition-all border cursor-pointer ${
            autoTranslate 
              ? 'bg-[#22c55e]/20 text-[#4ade80] border-[#22c55e]/40 shadow-xs' 
              : 'bg-white/5 hover:bg-white/10 text-gray-400 border-white/10'
          }`}
          title="ترجمة تلقائية للرسائل"
        >
          <Languages className="w-3 h-3 inline mr-1" />
          {autoTranslate ? 'Auto Translate ON' : 'Translate'}
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 bg-[#0e0f13] text-xs">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500 text-center text-[11px] italic">
            <span>لا توجد رسائل بعد... اكتب رسالة للبدء!</span>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === userProfile.id || msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs ${
                    isMe
                      ? 'bg-[#22c55e] text-white rounded-br-xs shadow-xs font-medium'
                      : 'bg-[#1e2129] text-gray-200 rounded-bl-xs border border-white/10 font-medium'
                  }`}
                >
                  {/* Gift display */}
                  {msg.gift && (
                    <div className="flex items-center gap-1.5 py-0.5 font-bold">
                      <span className="text-xl">{msg.gift.icon}</span>
                      <span>{msg.gift.nameAr}</span>
                    </div>
                  )}

                  {/* Message text */}
                  {msg.text && <p className="leading-snug break-words">{msg.text}</p>}

                  {/* Auto translation */}
                  {autoTranslate && msg.translatedText && msg.translatedText !== msg.text && (
                    <p className={`mt-1 text-[10px] italic pt-1 border-t ${isMe ? 'border-white/30 text-white/90' : 'border-white/10 text-gray-400'}`}>
                      {msg.translatedText}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Smart Reply Quick Suggestions */}
      {smartReplies.length > 0 && isConnected && (
        <div className="px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto bg-[#15171d] border-t border-white/10 text-[11px] shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#22c55e] shrink-0" />
          {smartReplies.map((reply, idx) => (
            <button
              key={idx}
              onClick={() => onSelectSmartReply(reply)}
              className="px-3 py-1 rounded-full bg-[#20232c] hover:bg-[#22c55e] text-gray-300 hover:text-white border border-white/10 whitespace-nowrap transition-all shadow-xs font-semibold cursor-pointer text-[11px]"
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Emoji Picker Popover */}
      {showEmojiBar && (
        <div className="px-2.5 py-2 flex items-center gap-2.5 bg-[#181a22] border-t border-white/10 overflow-x-auto shrink-0">
          {emojis.map((em) => (
            <button
              key={em}
              onClick={() => {
                setInputText((prev) => prev + em);
                setShowEmojiBar(false);
              }}
              className="text-lg hover:scale-125 transition-transform cursor-pointer"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input Bar */}
      <form
        onSubmit={handleSend}
        className="p-2 bg-[#14161c] border-t border-white/10 flex items-center gap-2 shrink-0"
      >
        {/* Gift Button */}
        <button
          type="button"
          onClick={() => setShowGiftModal(!showGiftModal)}
          className="p-1.5 text-gray-400 hover:text-amber-400 rounded-lg hover:bg-white/5 transition-all shrink-0 cursor-pointer"
          title="Virtual Gifts 🎁"
        >
          <Gift className="w-5 h-5" />
        </button>

        {/* Text Input with Emoji Button inside/beside */}
        <div className="relative flex-1 flex items-center">
          <input
            id="input-chat-message"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message here and press Enter"
            className="w-full bg-[#1e212a] text-gray-100 placeholder-gray-500 text-xs md:text-sm pl-3.5 pr-9 py-2 rounded-xl border border-white/10 focus:border-[#22c55e] focus:bg-[#232733] focus:outline-none transition-all"
          />

          {/* Emoji Trigger Icon at right of input */}
          <button
            type="button"
            onClick={() => setShowEmojiBar(!showEmojiBar)}
            className="absolute right-2.5 text-gray-400 hover:text-gray-200 transition-colors cursor-pointer"
          >
            <Smile className="w-5 h-5" />
          </button>
        </div>

        {/* Send Button */}
        <button
          id="btn-send-message"
          type="submit"
          disabled={!inputText.trim()}
          className="p-2 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-40 text-white transition-all shrink-0 active:scale-95 cursor-pointer shadow-xs"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Rules Modal (Dark Theme) */}
      {showRulesModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-[#161820] rounded-2xl p-5 max-w-md w-full shadow-2xl text-gray-100 border border-white/15">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-bold text-base flex items-center gap-2 text-white">
                <OmeTvLogo size="sm" />
                <span>شروط وقواعد المحادثة (OmeTV Rules)</span>
              </h3>
              <button onClick={() => setShowRulesModal(false)} className="text-gray-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-2.5 text-xs md:text-sm text-gray-300 leading-relaxed">
              <p className="flex items-start gap-2">
                <span className="text-[#22c55e] font-bold">✓</span>
                <span>يجب الحفاظ على ظهور وجهك بوضوح داخل إطار الكاميرا.</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">✗</span>
                <span>يُحظر تماماً أي محتوى غير لائق أو مسيء أو التحرش وسيتم حظر المخالف فوراً.</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-[#22c55e] font-bold">✓</span>
                <span>استمتع بالتواصل والتعرف على أصدقاء جدد باحترام متبادل.</span>
              </p>
            </div>
            <button
              onClick={() => setShowRulesModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#22c55e] text-white font-bold text-sm shadow-md hover:bg-[#16a34a] transition-all cursor-pointer"
            >
              موافق وفهمت القواعد
            </button>
          </div>
        </div>
      )}

      {/* Gifts Modal (Dark Theme) */}
      {showGiftModal && (
        <div className="absolute inset-x-2 bottom-14 bg-[#181a22]/98 backdrop-blur-md border border-white/15 p-3 rounded-2xl shadow-2xl z-30 animate-in fade-in">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-amber-400" />
              <span>إرسال هدية افتراضية (+XP)</span>
            </span>
            <button onClick={() => setShowGiftModal(false)} className="text-gray-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {VIRTUAL_GIFTS.map((g) => (
              <button
                key={g.id}
                onClick={() => handleSelectGift(g)}
                className="flex flex-col items-center justify-center p-2 rounded-xl bg-[#20232c] hover:bg-[#2c313d] border border-white/10 hover:border-amber-400/40 transition-all group cursor-pointer"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{g.icon}</span>
                <span className="text-[10px] font-bold text-gray-200 mt-1">{g.nameAr}</span>
                <span className="text-[9px] text-amber-400 font-mono">+{g.xpValue} XP</span>
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
