import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { VideoStage } from './components/VideoStage';
import { ControlBar } from './components/ControlBar';
import { ChatPanel } from './components/ChatPanel';

// Modals
import { WorldMapModal } from './components/WorldMapModal';
import { CountryFilterModal } from './components/CountryFilterModal';
import { MiniGamesModal } from './components/MiniGamesModal';
import { AIInterestsModal } from './components/AIInterestsModal';
import { ProfileModal } from './components/ProfileModal';
import { DirectMessagesModal } from './components/DirectMessagesModal';
import { DailyMissionsModal } from './components/DailyMissionsModal';
import { EventsModal } from './components/EventsModal';
import { VIPModal } from './components/VIPModal';
import { HistoryModal } from './components/HistoryModal';
import { SettingsModal } from './components/SettingsModal';
import { ReportModal } from './components/ReportModal';
import { CallRatingModal } from './components/CallRatingModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { AdminDiscordAuthModal } from './components/AdminDiscordAuthModal';

// Data & Utilities
import { COUNTRIES } from './data/countries';
import { DAILY_MISSIONS_INITIAL } from './data/missions';
import { INITIAL_BROADCAST } from './data/adminMockData';
import { isCurrentAdminAuthenticated } from './utils/adminAuth';
import { SoundEngine, AmbientMusic } from './utils/audio';
import { realtimeClient } from './utils/realtimeClient';
import {
  CountryInfo,
  Gender,
  PartnerUser,
  UserProfile,
  ChatMessage,
  VirtualGift,
  MatchHistoryItem,
  LiveEvent,
  LanguageCode,
  MatchMode,
  VideoFilter,
  GlobalBroadcast,
} from './types';

export const App: React.FC = () => {
  // App connection states
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [currentPartner, setCurrentPartner] = useState<PartnerUser | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [queuePosition, setQueuePosition] = useState<number>(0);
  const [isServerConnected, setIsServerConnected] = useState<boolean>(false);
  const [directRoomCode, setDirectRoomCode] = useState<string | null>(null);
  const [activePartnerIndex, setActivePartnerIndex] = useState<number>(0);
  const [currentMode, setCurrentMode] = useState<MatchMode>('classic');
  const [onlineCount, setOnlineCount] = useState<number>(1);

  // Filters & Matching Config
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo>(COUNTRIES[0]); // Worldwide default
  const [selectedGender, setSelectedGender] = useState<Gender>('all');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'ألعاب وفيديو 🎮',
    'سفر وسياحة ✈️',
    'تكنولوجيا وذكاء اصطناعي 🤖',
  ]);
  const [isAiMatchActive, setIsAiMatchActive] = useState<boolean>(true);
  const [isSmartNextLoading, setIsSmartNextLoading] = useState<boolean>(false);

  // Hardware states & Stage Video
  const [isCameraOn, setIsCameraOn] = useState<boolean>(true);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [activeVideoFilter, setActiveVideoFilter] = useState<VideoFilter>('none');
  const [callDurationSeconds, setCallDurationSeconds] = useState<number>(0);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [volume, setVolume] = useState<number>(85);
  const [isAnonymousRevealed, setIsAnonymousRevealed] = useState<boolean>(false);
  const [floatingReactions, setFloatingReactions] = useState<{ id: string; emoji: string; x: number }[]>([]);

  // Sound & SFX
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);

  // Chat & AI Features
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [smartReplies, setSmartReplies] = useState<string[]>([
    'أهلاً وسهلاً! 👋',
    'من أي مدينة أنت؟ 🌍',
    'كيف يومك حتى الآن؟ ✨',
  ]);
  const [autoTranslate, setAutoTranslate] = useState<boolean>(true);

  // User Profile & Gamification (Clean zero state)
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 'user-me',
    name: 'مستخدم OmeTV',
    bio: 'محب للتعرف على ثقافات جديدة 🌍',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
    gender: 'male',
    countryCode: 'SA',
    country: 'المملكة العربية السعودية 🇸🇦',
    age: 24,
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    isVip: false,
    trustScore: 100,
    totalCalls: 0,
    totalMinutes: 0,
    visitedCountries: ['SA'],
    favorites: [],
    blockedUserIds: [],
    streakDays: 0,
    badges: [
      { id: '1', title: 'مستكشف العالم 🌍', description: 'تحدثت مع أشخاص من أكثر من 5 دول مختلفة', icon: '🌍', unlocked: false, rarity: 'rare' },
      { id: '2', title: 'سفير الود ❤️', description: 'حصلت على أكثر من 30 إعجاب في المكالمات', icon: '❤️', unlocked: false, rarity: 'rare' },
      { id: '3', title: 'ملك الألعاب 🎮', description: 'فزت في 10 تحديات تريفيا مباشرة', icon: '🎮', unlocked: false, rarity: 'epic' },
      { id: '4', title: 'عضو VIP الملكي 👑', description: 'الاشتراك في الباقة الذهبية', icon: '👑', unlocked: false, rarity: 'legendary' },
    ],
    interests: ['ألعاب وفيديو 🎮', 'تكنولوجيا وذكاء اصطناعي 🤖', 'سفر وسياحة ✈️'],
  });

  // Daily Missions
  const [missions, setMissions] = useState(DAILY_MISSIONS_INITIAL);

  // Match History & DMs (Starts clean from 0)
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);

  // Settings
  const [videoQuality, setVideoQuality] = useState<string>('1080p HD');
  const [noiseSuppression, setNoiseSuppression] = useState<boolean>(true);
  const [hideExactLocation, setHideExactLocation] = useState<boolean>(false);
  const [currentLang, setCurrentLang] = useState<LanguageCode>('ar');

  // Modals visibility state
  const [isWorldMapOpen, setIsWorldMapOpen] = useState(false);
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [isMiniGamesOpen, setIsMiniGamesOpen] = useState(false);
  const [isInterestsModalOpen, setIsInterestsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isDMsModalOpen, setIsDMsModalOpen] = useState(false);
  const [isMissionsModalOpen, setIsMissionsModalOpen] = useState(false);
  const [isEventsModalOpen, setIsEventsModalOpen] = useState(false);
  const [isVIPModalOpen, setIsVIPModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Admin Discord ID Authentication & Button Visibility (Hidden by default unless authorized)
  const [isAdminVisible, setIsAdminVisible] = useState<boolean>(() => isCurrentAdminAuthenticated());
  const [isDiscordAuthModalOpen, setIsDiscordAuthModalOpen] = useState(false);

  // Global Broadcast & System Controls
  const [broadcast, setBroadcast] = useState<GlobalBroadcast>(INITIAL_BROADCAST);
  const [maintenanceState, setMaintenanceState] = useState({
    enabled: false,
    reason: 'جاري تحديث الخوادم وتحسين الحماية. سنعود قريباً!',
  });

  // Secret shortcut: Ctrl + Alt + A to toggle Discord Admin Verification prompt
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'a' || e.key === 'A' || e.key === 'ش')) {
        e.preventDefault();
        setIsDiscordAuthModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Online count fluctuation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineCount((prev) => prev + Math.floor(Math.random() * 11) - 5);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Safe sound trigger
  const playSound = (soundFn: () => void) => {
    if (soundEnabled) {
      soundFn();
    }
  };

  // Local camera stream initialization
  useEffect(() => {
    let active = true;
    async function initCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          if (active) {
            setLocalStream(stream);
          }
        }
      } catch (err) {
        console.warn('Camera/Mic permission fallback:', err);
      }
    }
    initCamera();

    return () => {
      active = false;
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Realtime WebRTC Client Initialization
  useEffect(() => {
    realtimeClient.init(
      {
        onConnectedToServer: (assignedUserId) => {
          setIsServerConnected(true);
          if (assignedUserId) {
            setUserProfile((prev) => ({ ...prev, id: assignedUserId }));
          }
        },
        onDisconnectedFromServer: () => {
          setIsServerConnected(false);
        },
        onWaitingInQueue: (position) => {
          setIsSearching(true);
          setQueuePosition(position);
          setCurrentPartner(null);
          setRemoteStream(null);
        },
        onMatchFound: (partner) => {
          setIsSearching(false);
          setCurrentPartner(partner);
          setDirectRoomCode(null);
          playSound(SoundEngine.playMatchFound);
          setMessages([]);
          if (partner.countryCode && !userProfile.visitedCountries.includes(partner.countryCode)) {
            setUserProfile((prev) => ({
              ...prev,
              visitedCountries: [...prev.visitedCountries, partner.countryCode],
            }));
          }
          progressMission('m1', 1);
          progressMission('m2', 1);
        },
        onRemoteStream: (stream) => {
          setRemoteStream(stream);
        },
        onChatMessage: (msg) => {
          const chatMsg: ChatMessage = {
            id: Date.now().toString(),
            senderId: msg.from,
            senderName: currentPartner ? currentPartner.name : 'الشريك',
            text: msg.text,
            gift: msg.gift,
            timestamp: msg.timestamp,
          };
          setMessages((prev) => [...prev, chatMsg]);
          playSound(SoundEngine.playMessagePop);
        },
        onReaction: (emoji) => {
          const id = Date.now().toString() + Math.random().toString();
          const x = Math.floor(Math.random() * 60) + 20;
          setFloatingReactions((prev) => [...prev, { id, emoji, x }]);
          setTimeout(() => {
            setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
          }, 2000);
        },
        onGameAction: () => {},
        onPartnerSkipped: () => {
          setCurrentPartner(null);
          setRemoteStream(null);
          setIsSearching(true);
          playSound(SoundEngine.playWhoosh);
          realtimeClient.searchMatch(userProfile, currentMode, selectedGender, selectedCountry.code);
        },
        onPartnerDisconnected: () => {
          setCurrentPartner(null);
          setRemoteStream(null);
          setIsSearching(true);
          realtimeClient.searchMatch(userProfile, currentMode, selectedGender, selectedCountry.code);
        },
        onServerStats: (stats) => {
          setOnlineCount(stats.onlineCount);
        },
        onDirectRoomCreated: (code) => {
          setDirectRoomCode(code);
        },
        onDirectRoomError: (err) => {
          alert(err);
        },
      },
      localStream
    );
  }, []);

  useEffect(() => {
    if (localStream) {
      realtimeClient.updateLocalStream(localStream);
    }
  }, [localStream]);

  // Call timer interval
  useEffect(() => {
    let interval: any = null;
    if (isStreaming && !isSearching && currentPartner) {
      interval = setInterval(() => {
        setCallDurationSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDurationSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isStreaming, isSearching, currentPartner]);

  // Request AI Smart replies on new message
  const fetchSmartReplies = async (lastMsgText: string) => {
    try {
      const res = await fetch('/api/gemini/smart-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lastMessage: lastMsgText, context: 'video_call', language: currentLang }),
      });
      const data = await res.json();
      if (data.replies && Array.isArray(data.replies) && data.replies.length > 0) {
        setSmartReplies(data.replies);
      }
    } catch (e) {
      console.warn('Smart replies fallback');
    }
  };

  // Start button action
  const handleStart = () => {
    playSound(SoundEngine.playClick);
    setIsStreaming(true);
    setIsSearching(true);
    setCurrentPartner(null);
    setRemoteStream(null);
    setDirectRoomCode(null);
    realtimeClient.searchMatch(userProfile, currentMode, selectedGender, selectedCountry.code);
  };

  // Next button action
  const handleNext = () => {
    if (currentPartner && callDurationSeconds > 3) {
      const newHist: MatchHistoryItem = {
        id: Date.now().toString(),
        partnerId: currentPartner.id,
        partnerName: currentPartner.name,
        partnerAvatar: currentPartner.avatar,
        country: currentPartner.country,
        countryCode: currentPartner.countryCode,
        durationSeconds: callDurationSeconds,
        date: 'الآن',
        isLiked: false,
        isMutualMatch: false,
        lastMessage: messages.length > 0 ? messages[messages.length - 1].text : undefined,
      };
      setHistory((prev) => [newHist, ...prev.slice(0, 30)]);
    }

    playSound(SoundEngine.playWhoosh);
    setIsSearching(true);
    setCurrentPartner(null);
    setRemoteStream(null);
    setDirectRoomCode(null);
    realtimeClient.skip();
    realtimeClient.searchMatch(userProfile, currentMode, selectedGender, selectedCountry.code);
  };

  // Stop button action
  const handleStop = () => {
    playSound(SoundEngine.playClick);
    if (currentPartner && callDurationSeconds > 4) {
      setIsRatingModalOpen(true);
    }
    setIsStreaming(false);
    setIsSearching(false);
    setCurrentPartner(null);
    setRemoteStream(null);
    setDirectRoomCode(null);
    realtimeClient.stopSearch();
  };

  // Smart Next
  const handleSmartNext = () => {
    setIsSmartNextLoading(true);
    playSound(SoundEngine.playClick);
    setTimeout(() => {
      setIsSmartNextLoading(false);
      handleNext();
    }, 400);
  };

  // Trigger AI Icebreaker (كاسر الصمت)
  const handleTriggerIcebreaker = async () => {
    playSound(SoundEngine.playClick);
    try {
      const res = await fetch('/api/gemini/icebreaker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedInterests[0] || 'تعارف وثقافة',
          partnerCountry: currentPartner?.country || 'العالم',
          interests: selectedInterests,
          language: currentLang,
        }),
      });
      const data = await res.json();
      if (data.icebreaker) {
        const icebreakerMsg: ChatMessage = {
          id: Date.now().toString(),
          senderId: 'ai-assistant',
          senderName: 'كاسر الصمت 🧠',
          text: `💡 موضوع مقترح للنقاش: "${data.icebreaker}"`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, icebreakerMsg]);
      }
    } catch (e) {
      const fallbackMsg: ChatMessage = {
        id: Date.now().toString(),
        senderId: 'ai-assistant',
        senderName: 'كاسر الصمت 🧠',
        text: '💡 ما هو المكان المفضل الذي زرتَه في حياتك وترشحه للآخرين؟ ✈️',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    }
  };

  // Send message
  const handleSendMessage = (text: string) => {
    playSound(SoundEngine.playClick);
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      senderId: userProfile.id,
      senderName: userProfile.name,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    realtimeClient.sendChatMessage(text);
  };

  // Send Gift
  const handleSendGift = (gift: VirtualGift) => {
    playSound(SoundEngine.playGift);
    const giftMsg: ChatMessage = {
      id: Date.now().toString(),
      senderId: userProfile.id,
      senderName: userProfile.name,
      text: '',
      gift,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, giftMsg]);
    rewardXp(gift.xpValue);
    progressMission('m3', 1);
    realtimeClient.sendChatMessage('', gift);
  };

  // Like / Heart Partner
  const handleLikePartner = () => {
    playSound(SoundEngine.playHeart);
    if (!currentPartner) return;

    const exists = history.find((h) => h.partnerId === currentPartner.id);
    if (exists) {
      setHistory((prev) =>
        prev.map((h) => (h.partnerId === currentPartner.id ? { ...h, isLiked: true } : h))
      );
    } else {
      const newMatch: MatchHistoryItem = {
        id: Date.now().toString(),
        partnerId: currentPartner.id,
        partnerName: currentPartner.name,
        partnerAvatar: currentPartner.avatar,
        country: currentPartner.country,
        countryCode: currentPartner.countryCode,
        durationSeconds: callDurationSeconds,
        date: 'الآن',
        isLiked: true,
        isMutualMatch: true,
        lastMessage: 'تم إرسال إعجاب متبادل ❤️',
      };
      setHistory((prev) => [newMatch, ...prev]);
    }

    rewardXp(30);
    realtimeClient.sendReaction('❤️');
  };

  // Floating Emoji Reaction
  const handleSendReaction = (emoji: string) => {
    playSound(SoundEngine.playClick);
    const id = Date.now().toString() + Math.random().toString();
    const x = Math.floor(Math.random() * 60) + 20; // 20% to 80% horizontal
    setFloatingReactions((prev) => [...prev, { id, emoji, x }]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2000);
    realtimeClient.sendReaction(emoji);
  };

  // Gamification XP Rewards & Level up
  const rewardXp = (amount: number) => {
    setUserProfile((prev) => {
      const newXp = prev.xp + amount;
      if (newXp >= prev.xpToNextLevel) {
        playSound(SoundEngine.playSuccess);
        return {
          ...prev,
          level: prev.level + 1,
          xp: newXp - prev.xpToNextLevel,
          xpToNextLevel: Math.round(prev.xpToNextLevel * 1.4),
        };
      }
      return { ...prev, xp: newXp };
    });
  };

  // Progress Daily Mission
  const progressMission = (missionId: string, amount: number) => {
    setMissions((prev) =>
      prev.map((m) => {
        if (m.id === missionId && !m.completed) {
          const nextVal = Math.min(m.target, m.progress + amount);
          return { ...m, progress: nextVal };
        }
        return m;
      })
    );
  };

  // Claim Mission Reward
  const handleClaimMission = (missionId: string, xpReward: number) => {
    playSound(SoundEngine.playSuccess);
    rewardXp(xpReward);
    setMissions((prev) =>
      prev.map((m) => (m.id === missionId ? { ...m, completed: true } : m))
    );
  };

  // Report & Block
  const handleReportAndBlock = (_reason: string, _block: boolean) => {
    playSound(SoundEngine.playClick);
    handleNext();
  };

  // Toggle BGM
  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      AmbientMusic.stop();
      setIsMusicPlaying(false);
    } else {
      AmbientMusic.start();
      setIsMusicPlaying(true);
    }
  };

  // Gender filter toggle
  const handleToggleGender = () => {
    playSound(SoundEngine.playClick);
    if (selectedGender === 'all') setSelectedGender('male');
    else if (selectedGender === 'male') setSelectedGender('female');
    else setSelectedGender('all');
  };

  const isLikedByMe = !!(currentPartner && history.some((h) => h.partnerId === currentPartner.id && h.isLiked));
  const isLikedByPartner = isLikedByMe || (currentPartner ? currentPartner.trustScore > 92 : false);

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 flex flex-col justify-between overflow-x-hidden font-sans select-none antialiased">
      
      {/* Top Navbar */}
      <Navbar
        userProfile={userProfile}
        onlineCount={onlineCount}
        currentMode={currentMode}
        onSelectMode={(mode) => {
          setCurrentMode(mode);
          if (mode === 'ai_match') setIsAiMatchActive(true);
          if (isStreaming) {
            setIsSearching(true);
            setCurrentPartner(null);
            setRemoteStream(null);
            realtimeClient.skip();
            realtimeClient.searchMatch(userProfile, mode, selectedGender, selectedCountry.code);
          }
        }}
        onOpenMap={() => setIsWorldMapOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenMessages={() => setIsDMsModalOpen(true)}
        onOpenMissions={() => setIsMissionsModalOpen(true)}
        onOpenEvents={() => setIsEventsModalOpen(true)}
        onOpenVIP={() => setIsVIPModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        isAdminVisible={isAdminVisible}
        onOpenDiscordAuth={() => setIsDiscordAuthModalOpen(true)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        isAmbientPlaying={isMusicPlaying}
        onToggleAmbient={handleToggleMusic}
        currentLang={currentLang}
        onChangeLang={setCurrentLang}
        onOpenGames={() => setIsMiniGamesOpen(true)}
      />

      {/* Global Broadcast Live Banner (If Enabled by Admin) */}
      {broadcast.active && (
        <div className={`w-full px-4 py-2 text-center text-xs md:text-sm font-bold flex items-center justify-center gap-2 border-b shadow-lg animate-in slide-in-from-top duration-300 z-20 ${
          broadcast.type === 'alert'
            ? 'bg-red-600 text-white border-red-700'
            : broadcast.type === 'warning'
            ? 'bg-amber-500 text-black border-amber-600'
            : 'bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white border-blue-500/30'
        }`}>
          <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
          <span>{broadcast.message}</span>
          <span className="text-[10px] opacity-75 font-mono">({broadcast.author})</span>
        </div>
      )}

      {/* Maintenance Mode Overlay (If Triggered by Admin) */}
      {maintenanceState.enabled && (
        <div className="fixed inset-0 z-100 bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center text-white space-y-4">
          <div className="w-20 h-20 rounded-3xl bg-rose-600/20 border-2 border-rose-500 flex items-center justify-center text-rose-500 shadow-2xl">
            🔒
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-rose-400">الموقع في وضع الصيانة المجدولة</h1>
          <p className="text-sm md:text-base text-gray-300 max-w-lg leading-relaxed">
            {maintenanceState.reason}
          </p>
          <button
            onClick={() => setIsAdminModalOpen(true)}
            className="px-6 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 cursor-pointer"
          >
            🛡️ فتح لوحة الإدارة لفك الصيانة
          </button>
        </div>
      )}

      {/* Main OmeTV Arena (Top Videos 50/50, Bottom Controls & Chat 50/50 - Always LTR for authentic placement) */}
      <main dir="ltr" className="flex-1 w-full max-w-[1600px] mx-auto p-1.5 md:p-3 flex flex-col justify-between gap-2 md:gap-3">
        
        {/* Top Split Stage: Left Stranger/TV + Right Local Webcam */}
        <VideoStage
          localStream={localStream}
          remoteStream={remoteStream}
          cameraActive={isCameraOn}
          micActive={isMicOn}
          onToggleCamera={() => setIsCameraOn(!isCameraOn)}
          onToggleMic={() => setIsMicOn(!isMicOn)}
          currentPartner={currentPartner}
          isSearching={isSearching}
          isConnected={isStreaming && !isSearching && !!currentPartner}
          activeFilter={activeVideoFilter}
          onChangeFilter={(f) => setActiveVideoFilter(f)}
          volume={volume}
          onChangeVolume={setVolume}
          userProfile={userProfile}
          matchMode={currentMode}
          isAnonymousRevealed={isAnonymousRevealed}
          onToggleAnonymousReveal={() => setIsAnonymousRevealed(!isAnonymousRevealed)}
          onSendReaction={handleSendReaction}
          floatingReactions={floatingReactions}
          isLikedByMe={isLikedByMe}
          isLikedByPartner={isLikedByPartner}
          onToggleLike={handleLikePartner}
          onOpenReport={() => setIsReportModalOpen(true)}
          onOpenGames={() => setIsMiniGamesOpen(true)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onlineCount={onlineCount}
          isServerConnected={isServerConnected}
          queuePosition={queuePosition}
          directRoomCode={directRoomCode}
          onCreateDirectRoom={() => {
            realtimeClient.createDirectRoom();
          }}
          onJoinDirectRoom={(code) => {
            setIsStreaming(true);
            setIsSearching(true);
            realtimeClient.joinDirectRoom(code);
          }}
        />

        {/* Bottom Row: Left 50% Control Bar (4 Tactile Buttons), Right 50% Chat Panel (White OmeTV Card) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 w-full items-stretch">
          {/* Left Column: 4 Buttons (Start, Stop, Country, I am) */}
          <div className="w-full flex flex-col justify-end">
            <ControlBar
              isStreaming={isStreaming}
              onStart={handleStart}
              onNext={handleNext}
              onStop={handleStop}
              selectedCountry={selectedCountry}
              onOpenCountryModal={() => setIsCountryModalOpen(true)}
              selectedGender={selectedGender}
              onToggleGender={handleToggleGender}
              onOpenInterestsModal={() => setIsInterestsModalOpen(true)}
              onTriggerIcebreaker={handleTriggerIcebreaker}
              onTriggerSmartNext={handleSmartNext}
              onOpenEmergencyModal={() => setIsReportModalOpen(true)}
              isAiMatchActive={isAiMatchActive}
              onToggleAiMatch={() => setIsAiMatchActive(!isAiMatchActive)}
              isSmartNextLoading={isSmartNextLoading}
            />
          </div>

          {/* Right Column: OmeTV Chat with Rules Banner */}
          <div className="w-full">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              onSendGift={handleSendGift}
              currentPartner={currentPartner}
              isConnected={isStreaming && !isSearching}
              smartReplies={smartReplies}
              onSelectSmartReply={(r) => handleSendMessage(r)}
              autoTranslate={autoTranslate}
              onToggleAutoTranslate={() => setAutoTranslate(!autoTranslate)}
              userProfile={userProfile}
            />
          </div>
        </div>

      </main>

      {/* ================= MODALS & POPUPS ================= */}
      <WorldMapModal
        isOpen={isWorldMapOpen}
        onClose={() => setIsWorldMapOpen(false)}
        selectedCountry={selectedCountry}
        onSelectCountry={(c) => {
          setSelectedCountry(c);
          if (isStreaming) {
            setIsSearching(true);
            setCurrentPartner(null);
            setRemoteStream(null);
            realtimeClient.skip();
            realtimeClient.searchMatch(userProfile, currentMode, selectedGender, c.code);
          }
        }}
      />

      <CountryFilterModal
        isOpen={isCountryModalOpen}
        onClose={() => setIsCountryModalOpen(false)}
        selectedCountry={selectedCountry}
        onSelectCountry={(c) => {
          setSelectedCountry(c);
          if (isStreaming) {
            setIsSearching(true);
            setCurrentPartner(null);
            setRemoteStream(null);
            realtimeClient.skip();
            realtimeClient.searchMatch(userProfile, currentMode, selectedGender, c.code);
          }
        }}
      />

      <MiniGamesModal
        isOpen={isMiniGamesOpen}
        onClose={() => setIsMiniGamesOpen(false)}
        currentPartner={currentPartner}
        onRewardXp={rewardXp}
      />

      <AIInterestsModal
        isOpen={isInterestsModalOpen}
        onClose={() => setIsInterestsModalOpen(false)}
        selectedInterests={selectedInterests}
        onToggleInterest={(interest) => {
          setSelectedInterests((prev) =>
            prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
          );
        }}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={(updated) => setUserProfile((prev) => ({ ...prev, ...updated }))}
      />

      <DirectMessagesModal
        isOpen={isDMsModalOpen}
        onClose={() => setIsDMsModalOpen(false)}
        matches={history.filter((h) => h.isLiked)}
        onSendMessageToMatch={() => {}}
      />

      <DailyMissionsModal
        isOpen={isMissionsModalOpen}
        onClose={() => setIsMissionsModalOpen(false)}
        missions={missions}
        onClaimMission={handleClaimMission}
        userLevel={userProfile.level}
      />

      <EventsModal
        isOpen={isEventsModalOpen}
        onClose={() => setIsEventsModalOpen(false)}
        onJoinEvent={(ev: LiveEvent) => {
          setSelectedInterests([ev.titleAr]);
          handleStart();
        }}
      />

      <VIPModal
        isOpen={isVIPModalOpen}
        onClose={() => setIsVIPModalOpen(false)}
        isVip={userProfile.isVip}
        onActivateVip={() => setUserProfile((prev) => ({ ...prev, isVip: true }))}
      />

      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        history={history}
        onToggleFavorite={(id) => {
          setHistory((prev) =>
            prev.map((h) => (h.id === id ? { ...h, isLiked: !h.isLiked } : h))
          );
        }}
        onDeleteHistoryItem={(id) => {
          setHistory((prev) => prev.filter((h) => h.id !== id));
        }}
        onClearHistory={() => setHistory([])}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        videoQuality={videoQuality}
        onChangeVideoQuality={setVideoQuality}
        noiseSuppression={noiseSuppression}
        onToggleNoiseSuppression={() => setNoiseSuppression(!noiseSuppression)}
        hideExactLocation={hideExactLocation}
        onToggleHideLocation={() => setHideExactLocation(!hideExactLocation)}
        currentLang={currentLang}
        onChangeLang={setCurrentLang}
        onOpenDiscordAuth={() => setIsDiscordAuthModalOpen(true)}
      />

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        partner={currentPartner}
        onReportAndBlock={handleReportAndBlock}
      />

      <CallRatingModal
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        partner={currentPartner}
        onSubmitRating={(_, __) => rewardXp(25)}
      />

      <AdminDashboardModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onUpdateBroadcast={(bc) => setBroadcast(bc)}
        onUpdateMaintenance={(enabled, reason) => setMaintenanceState({ enabled, reason })}
        onEmergencyLock={() => {
          setIsAdminVisible(false);
          setIsAdminModalOpen(false);
        }}
      />

      <AdminDiscordAuthModal
        isOpen={isDiscordAuthModalOpen}
        onClose={() => setIsDiscordAuthModalOpen(false)}
        onAuthSuccess={(_discordId) => {
          setIsAdminVisible(true);
        }}
        onLogout={() => {
          setIsAdminVisible(false);
          setIsAdminModalOpen(false);
        }}
      />

    </div>
  );
};

export default App;
