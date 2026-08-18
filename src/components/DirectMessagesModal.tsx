import React, { useState } from 'react';
import { MessageCircle, X, Heart, Send, Search, CheckCheck } from 'lucide-react';
import { MatchHistoryItem } from '../types';

interface DirectMessagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: MatchHistoryItem[];
  onSendMessageToMatch: (matchId: string, text: string) => void;
}

export const DirectMessagesModal: React.FC<DirectMessagesModalProps> = ({
  isOpen,
  onClose,
  matches,
  onSendMessageToMatch,
}) => {
  const [selectedMatch, setSelectedMatch] = useState<MatchHistoryItem | null>(matches[0] || null);
  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});
  const [chatLogs, setChatLogs] = useState<Record<string, { id: string; sender: 'me' | 'them'; text: string; time: string }[]>>({
    'user-sa-1': [
      { id: '1', sender: 'them', text: 'هلا والله، تشرفت بالحديث معك في المكالمة! 🇸🇦', time: '10:15' },
      { id: '2', sender: 'me', text: 'أهلاً بك سلطان، كانت محادثة رائعة جداً ✨', time: '10:16' }
    ]
  });

  if (!isOpen) return null;

  const currentLog = selectedMatch ? chatLogs[selectedMatch.partnerId] || [] : [];
  const currentText = selectedMatch ? chatInputs[selectedMatch.partnerId] || '' : '';

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch || !currentText.trim()) return;

    const newMsg = {
      id: Date.now().toString(),
      sender: 'me' as const,
      text: currentText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatLogs(prev => ({
      ...prev,
      [selectedMatch.partnerId]: [...(prev[selectedMatch.partnerId] || []), newMsg]
    }));

    setChatInputs(prev => ({ ...prev, [selectedMatch.partnerId]: '' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl h-[80vh] bg-slate-900 border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
        
        {/* Left/Right Sidebar: Matches List */}
        <div className="w-full md:w-80 bg-slate-950 border-b md:border-b-0 md:border-l border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <h3 className="font-black text-white text-sm">المطابقات والرسائل ({matches.length})</h3>
            </div>
            <button onClick={onClose} className="md:hidden text-gray-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {matches.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-xs">
                لا توجد مطابقات بعد. عندما تضغط على ❤️ ويضغط الطرف الآخر، ستظهر المحادثة هنا!
              </div>
            ) : (
              matches.map((m) => {
                const isSelected = selectedMatch?.partnerId === m.partnerId;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMatch(m)}
                    className={`w-full p-3 rounded-2xl flex items-center gap-3 transition-all text-right ${
                      isSelected
                        ? 'bg-rose-600/20 text-rose-300 border border-rose-500/40'
                        : 'hover:bg-white/5 text-gray-200'
                    }`}
                  >
                    <img
                      src={m.partnerAvatar}
                      alt={m.partnerName}
                      className="w-11 h-11 rounded-xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white truncate">{m.partnerName}</span>
                        <span className="text-[10px] text-gray-400">{m.countryCode}</span>
                      </div>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {m.lastMessage || 'تم الإعجاب المتبادل ❤️'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-900">
          {selectedMatch ? (
            <>
              {/* Header */}
              <div className="p-4 bg-slate-950/60 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedMatch.partnerAvatar}
                    alt={selectedMatch.partnerName}
                    className="w-9 h-9 rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-white">{selectedMatch.partnerName}</h4>
                    <span className="text-[10px] text-emerald-400">متصل الآن • {selectedMatch.country}</span>
                  </div>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {currentLog.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-col ${item.sender === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs ${
                        item.sender === 'me'
                          ? 'bg-rose-600 text-white rounded-br-none'
                          : 'bg-slate-800 text-gray-200 border border-white/10 rounded-bl-none'
                      }`}
                    >
                      <p>{item.text}</p>
                    </div>
                    <span className="text-[9px] text-gray-500 mt-0.5 px-1">{item.time}</span>
                  </div>
                ))}
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="p-3 bg-slate-950 border-t border-white/10 flex items-center gap-2">
                <input
                  type="text"
                  value={currentText}
                  onChange={(e) => setChatInputs({ ...chatInputs, [selectedMatch.partnerId]: e.target.value })}
                  placeholder="اكتب رسالة مباشرة..."
                  className="flex-1 bg-slate-900 text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10 focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!currentText.trim()}
                  className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-bold text-xs transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-500">
              <MessageCircle className="w-12 h-12 mb-2 text-gray-600" />
              <p className="text-sm font-bold text-gray-400">اختر محادثة للبدء في الدردشة المباشرة</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
