import React, { useState, useEffect } from 'react';
import { Gamepad2, X, Zap, HelpCircle, Trophy, Sparkles, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { InCallGame, PartnerUser } from '../types';

interface MiniGamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPartner: PartnerUser | null;
  onRewardXp: (amount: number) => void;
}

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  isOpen,
  onClose,
  currentPartner,
  onRewardXp,
}) => {
  const [selectedGameType, setSelectedGameType] = useState<'trivia' | 'would_you_rather' | 'reaction' | 'tictactoe'>('trivia');
  const [isLoading, setIsLoading] = useState(false);

  // Trivia state
  const [triviaData, setTriviaData] = useState<{
    question: string;
    options: string[];
    correctIndex: number;
    funFact?: string;
  }>({
    question: 'ما هو أسرع كائن حي على وجه الأرض؟',
    options: ['الفهد الصياد', 'صقر الشاهين', 'سمكة الشراع', 'النمر العربي'],
    correctIndex: 1,
    funFact: 'صقر الشاهين تصل سرعته أثناء الانقضاض إلى أكثر من 380 كم/ساعة!'
  });
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [partnerAnswer, setPartnerAnswer] = useState<number | null>(null);

  // Would you rather state
  const [wyrData, setWyrData] = useState<{
    question: string;
    options: string[];
    myVote: number | null;
    partnerVote: number | null;
  }>({
    question: 'لو خيروك لمدى الحياة:',
    options: ['تسافر مجاناً لأي دولة في العالم ✈️', 'تتناول طعامك المفضل مجاناً في أي وقت 🍕'],
    myVote: null,
    partnerVote: null
  });

  // Reaction game state
  const [reactionState, setReactionState] = useState<'idle' | 'waiting' | 'ready' | 'finished'>('idle');
  const [startTime, setStartTime] = useState<number>(0);
  const [myReactionTime, setMyReactionTime] = useState<number | null>(null);
  const [partnerReactionTime, setPartnerReactionTime] = useState<number | null>(null);

  // Tic-tac-toe state
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isMyTurn, setIsMyTurn] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);

  // Fetch AI Question from server
  const fetchNewAiGame = async (category: string) => {
    setIsLoading(true);
    setSelectedAnswer(null);
    setPartnerAnswer(null);
    try {
      const res = await fetch('/api/gemini/trivia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, language: 'ar' })
      });
      const data = await res.json();
      if (data.game) {
        if (data.game.type === 'trivia' || selectedGameType === 'trivia') {
          setTriviaData({
            question: data.game.question,
            options: data.game.options || ['خيار 1', 'خيار 2', 'خيار 3', 'خيار 4'],
            correctIndex: data.game.correctIndex ?? 0,
            funFact: data.game.funFact
          });
        } else if (data.game.type === 'would_you_rather' || selectedGameType === 'would_you_rather') {
          setWyrData({
            question: data.game.question,
            options: data.game.options || ['الخيار الأول', 'الخيار الثاني'],
            myVote: null,
            partnerVote: null
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);

    // Simulate partner answering too after 1s
    setTimeout(() => {
      setPartnerAnswer(triviaData.correctIndex);
      if (idx === triviaData.correctIndex) {
        onRewardXp(100);
        try {
          confetti({ particleCount: 50, spread: 60 });
        } catch {}
      }
    }, 900);
  };

  const handleVoteWyr = (idx: number) => {
    if (wyrData.myVote !== null) return;
    setWyrData(prev => ({ ...prev, myVote: idx }));
    setTimeout(() => {
      setWyrData(prev => ({ ...prev, partnerVote: Math.random() > 0.5 ? idx : (idx === 0 ? 1 : 0) }));
      onRewardXp(50);
    }, 700);
  };

  // Start Reaction Game
  const startReactionChallenge = () => {
    setReactionState('waiting');
    setMyReactionTime(null);
    setPartnerReactionTime(null);

    const delay = Math.floor(Math.random() * 2500) + 1500;
    setTimeout(() => {
      setReactionState('ready');
      setStartTime(Date.now());
    }, delay);
  };

  const handleReactionClick = () => {
    if (reactionState === 'waiting') {
      alert('ضغطت مبكراً جداً! انتظر حتى يصبح الزر أخضر ⚠️');
      setReactionState('idle');
      return;
    }
    if (reactionState === 'ready') {
      const elapsed = Date.now() - startTime;
      setMyReactionTime(elapsed);
      setReactionState('finished');

      // Simulate partner reaction time (240ms - 420ms)
      const simulatedPartnerTime = Math.floor(Math.random() * 180) + 240;
      setPartnerReactionTime(simulatedPartnerTime);

      if (elapsed < simulatedPartnerTime) {
        onRewardXp(150);
        try {
          confetti({ particleCount: 60, spread: 70 });
        } catch {}
      }
    }
  };

  // Tic-Tac-Toe check winner
  const checkWinner = (squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    if (squares.every(s => s !== null)) return 'تعادل';
    return null;
  };

  const handleCellClick = (idx: number) => {
    if (board[idx] || winner || !isMyTurn) return;
    const newBoard = [...board];
    newBoard[idx] = 'X';
    setBoard(newBoard);
    setIsMyTurn(false);

    const win = checkWinner(newBoard);
    if (win) {
      setWinner(win);
      if (win === 'X') onRewardXp(200);
      return;
    }

    // Partner moves after 800ms
    setTimeout(() => {
      const available = newBoard.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
      if (available.length > 0) {
        const randomPick = available[Math.floor(Math.random() * available.length)];
        newBoard[randomPick] = 'O';
        setBoard(newBoard);
        setIsMyTurn(true);

        const winPartner = checkWinner(newBoard);
        if (winPartner) {
          setWinner(winPartner);
        }
      }
    }, 700);
  };

  const resetTicTacToe = () => {
    setBoard(Array(9).fill(null));
    setIsMyTurn(true);
    setWinner(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-xl max-h-[85vh] bg-slate-900 border border-indigo-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-white flex items-center gap-2">
                <span>تحديات وألعاب أثناء المكالمة 🎮</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  +XP
                </span>
              </h3>
              <p className="text-xs text-gray-400">
                العب وتنافس مباشرة مع {currentPartner?.name || 'الطرف الآخر'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Game Mode Tabs */}
        <div className="px-4 py-2 bg-slate-950/70 border-b border-white/5 grid grid-cols-4 gap-1.5 text-xs font-bold">
          {[
            { id: 'trivia', label: 'أسئلة تريفيا 🎯', icon: HelpCircle },
            { id: 'would_you_rather', label: 'لو خيروك 🤔', icon: Sparkles },
            { id: 'reaction', label: 'تحدي السرعة ⚡', icon: Zap },
            { id: 'tictactoe', label: 'إكس أو ❌⭕', icon: Trophy },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedGameType(t.id as any)}
              className={`py-2 px-1 rounded-xl transition-all text-center ${
                selectedGameType === t.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white/5 hover:bg-white/10 text-gray-400'
              }`}
            >
              <span className="truncate block">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Game Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          
          {/* ================= 1. TRIVIA GAME ================= */}
          {selectedGameType === 'trivia' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-white/10">
                <div className="flex items-center justify-between text-xs text-indigo-300 font-bold mb-2">
                  <span>سؤال ذكاء وثقافة عامة 💡</span>
                  <button
                    onClick={() => fetchNewAiGame('ثقافة عامة')}
                    disabled={isLoading}
                    className="flex items-center gap-1 text-gray-400 hover:text-white"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>سؤال جديد</span>
                  </button>
                </div>
                <h4 className="text-sm md:text-base font-bold text-white leading-relaxed">
                  {triviaData.question}
                </h4>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {triviaData.options.map((opt, i) => {
                  const isCorrect = i === triviaData.correctIndex;
                  const isChosenByMe = selectedAnswer === i;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectAnswer(i)}
                      disabled={selectedAnswer !== null}
                      className={`p-3.5 rounded-xl border text-right font-bold text-xs md:text-sm transition-all flex items-center justify-between ${
                        selectedAnswer === null
                          ? 'bg-white/5 hover:bg-white/15 border-white/10 text-gray-100'
                          : isCorrect
                          ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200'
                          : isChosenByMe
                          ? 'bg-rose-600/30 border-rose-500 text-rose-200'
                          : 'bg-white/5 border-white/5 text-gray-500 opacity-50'
                      }`}
                    >
                      <span>{opt}</span>
                      {selectedAnswer !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      {selectedAnswer !== null && isChosenByMe && !isCorrect && <XCircle className="w-4 h-4 text-rose-400" />}
                    </button>
                  );
                })}
              </div>

              {/* Feedback */}
              {selectedAnswer !== null && (
                <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 text-xs text-emerald-300">
                  <p className="font-bold mb-1">
                    {selectedAnswer === triviaData.correctIndex ? '🎉 إجابة صحيحة! حصلت على +100 XP' : '❌ إجابة خاطئة، حظ أوفر في السؤال التالي!'}
                  </p>
                  {triviaData.funFact && <p className="text-gray-400 text-[11px]">{triviaData.funFact}</p>}
                </div>
              )}
            </div>
          )}

          {/* ================= 2. WOULD YOU RATHER ================= */}
          {selectedGameType === 'would_you_rather' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-white/10 text-center">
                <span className="text-xs text-purple-300 font-bold block mb-1">تحدي الخيارات الصعبة 🤔</span>
                <h4 className="text-base font-bold text-white">{wyrData.question}</h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {wyrData.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleVoteWyr(i)}
                    disabled={wyrData.myVote !== null}
                    className={`p-5 rounded-2xl border font-bold text-sm transition-all flex flex-col items-center justify-center text-center gap-2 ${
                      wyrData.myVote === i
                        ? 'bg-purple-600 text-white border-purple-400 ring-2 ring-purple-400/50 shadow-lg'
                        : 'bg-white/5 hover:bg-white/15 border-white/10 text-gray-200'
                    }`}
                  >
                    <span>{opt}</span>
                    {wyrData.myVote !== null && (
                      <span className="text-xs text-purple-200 mt-2 font-mono">
                        {wyrData.myVote === i ? '✓ اختيارك' : ''}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {wyrData.partnerVote !== null && (
                <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/30 text-xs text-purple-200 text-center">
                  <span>
                    {wyrData.myVote === wyrData.partnerVote 
                      ? '✨ اتفقتما في نفس الخيار! توافق رائع!' 
                      : `اختلفتما! ${currentPartner?.name || 'الطرف الآخر'} اختار الخيار ${wyrData.partnerVote + 1}`}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ================= 3. REACTION TEST ================= */}
          {selectedGameType === 'reaction' && (
            <div className="space-y-4 text-center">
              <p className="text-xs text-gray-300">
                عندما يتحول الصندوق إلى <strong className="text-emerald-400">اللون الأخضر</strong>، اضغط بأسرع ما يمكن!
              </p>

              <div
                onClick={handleReactionClick}
                className={`w-full h-44 rounded-3xl cursor-pointer flex flex-col items-center justify-center font-black text-lg transition-all select-none shadow-2xl ${
                  reactionState === 'idle'
                    ? 'bg-slate-800 hover:bg-slate-750 text-white border border-white/10'
                    : reactionState === 'waiting'
                    ? 'bg-rose-600 text-white animate-pulse'
                    : reactionState === 'ready'
                    ? 'bg-emerald-500 text-white shadow-emerald-500/50 scale-102'
                    : 'bg-indigo-900 text-white'
                }`}
              >
                {reactionState === 'idle' && (
                  <>
                    <Zap className="w-10 h-10 text-yellow-400 mb-2" />
                    <span>اضغط لبدء التحدي ⚡</span>
                  </>
                )}
                {reactionState === 'waiting' && <span>انتظر اللون الأخضر... 🔴</span>}
                {reactionState === 'ready' && <span className="text-2xl font-black">اضغط الحين!! 🟢⚡</span>}
                {reactionState === 'finished' && (
                  <div>
                    <span className="text-2xl">{myReactionTime} ms</span>
                    <span className="block text-xs font-normal text-indigo-200 mt-1">
                      وقت {currentPartner?.name || 'المنافس'}: {partnerReactionTime} ms
                    </span>
                  </div>
                )}
              </div>

              {reactionState === 'finished' && (
                <button
                  onClick={startReactionChallenge}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                >
                  إعادة التحدي 🔄
                </button>
              )}
            </div>
          )}

          {/* ================= 4. TIC TAC TOE ================= */}
          {selectedGameType === 'tictactoe' && (
            <div className="space-y-4 flex flex-col items-center">
              <div className="flex items-center justify-between w-full max-w-xs text-xs font-bold text-gray-300">
                <span className={isMyTurn ? 'text-emerald-400 font-extrabold' : ''}>أنت (X)</span>
                <span>{winner ? `النتيجة: ${winner === 'X' ? 'فوزك! 🎉' : winner === 'O' ? 'فوز المنافس!' : 'تعادل'}` : isMyTurn ? 'دورك الآن' : 'دور المنافس...'}</span>
                <span className={!isMyTurn ? 'text-orange-400 font-extrabold' : ''}>{currentPartner?.name || 'المنافس'} (O)</span>
              </div>

              <div className="grid grid-cols-3 gap-2 w-64 h-64 bg-slate-950 p-2 rounded-2xl border border-white/10">
                {board.map((cell, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleCellClick(idx)}
                    disabled={!isMyTurn || cell !== null || winner !== null}
                    className="w-full h-full bg-white/5 hover:bg-white/15 rounded-xl text-3xl font-black flex items-center justify-center transition-all disabled:cursor-not-allowed"
                  >
                    <span className={cell === 'X' ? 'text-cyan-400' : 'text-rose-400'}>
                      {cell}
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={resetTicTacToe}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
              >
                لعبة جديدة 🔄
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
