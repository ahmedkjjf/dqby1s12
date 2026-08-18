export type Gender = 'all' | 'male' | 'female';

export type MatchMode = 'classic' | 'ai_match' | 'interest' | 'voice_only' | 'anonymous' | 'two_vs_two' | 'gamer' | 'travel' | 'friend';

export type VideoFilter = 'none' | 'beauty' | 'neon' | 'cyberpunk' | 'vhs' | 'blackwhite' | 'warm' | 'studio';

export type LanguageCode = 'ar' | 'en' | 'fr' | 'es' | 'tr' | 'de';

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  country: string;
  countryCode: string;
  age: number;
  bio: string;
  interests: string[];
  level: number;
  xp: number;
  xpToNextLevel: number;
  badges: Badge[];
  trustScore: number;
  isVip: boolean;
  totalCalls: number;
  totalMinutes: number;
  visitedCountries: string[];
  favorites: string[];
  blockedUserIds: string[];
  streakDays: number;
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  description: string;
  unlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface PartnerUser {
  id: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  country: string;
  countryCode: string;
  city: string;
  age: number;
  bio: string;
  interests: string[];
  level: number;
  badges: string[];
  trustScore: number;
  isVip: boolean;
  videoType: 'stream' | 'simulation' | 'ai_avatar';
  simulationVideoUrl?: string;
  avatarBgColor?: string;
  customGreeting?: string;
  isRealPeer?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  translatedText?: string;
  timestamp: string;
  isSystem?: boolean;
  gift?: VirtualGift;
  type?: 'text' | 'gift' | 'poll' | 'game_invite';
}

export interface VirtualGift {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  xpValue: number;
  animation: 'confetti' | 'fire' | 'hearts' | 'crown' | 'rocket';
}

export interface CountryInfo {
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  region: 'arab' | 'europe' | 'asia' | 'americas' | 'africa' | 'global';
  activeUsers: number;
  lat: number;
  lng: number;
}

export interface DailyMission {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  rewardXp: number;
  progress: number;
  target: number;
  completed: boolean;
  icon: string;
}

export interface InCallGame {
  type: 'trivia' | 'would_you_rather' | 'reaction' | 'tictactoe';
  question?: string;
  options?: string[];
  correctIndex?: number;
  funFact?: string;
  myScore?: number;
  partnerScore?: number;
  turn?: 'me' | 'partner';
  board?: (string | null)[];
  winner?: string | null;
  status: 'active' | 'finished';
}

export interface LiveEvent {
  id: string;
  titleAr: string;
  titleEn: string;
  category: string;
  banner: string;
  participants: number;
  badge: string;
  timeRemaining: string;
  descriptionAr: string;
}

export interface MatchHistoryItem {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar: string;
  country: string;
  countryCode: string;
  durationSeconds: number;
  date: string;
  isLiked: boolean;
  isMutualMatch: boolean;
  lastMessage?: string;
}

// ================= ADMIN & MODERATION TYPES =================

export type AdminRole = 'owner' | 'admin' | 'moderator' | 'support';

export type BanLevel = 'warning' | 'ban_10m' | 'ban_1h' | 'ban_1d' | 'ban_1w' | 'ban_perm';

export type BanReason = 
  | 'inappropriate_content'
  | 'harassment'
  | 'abusive_language'
  | 'spam'
  | 'impersonation'
  | 'fraud'
  | 'rules_violation'
  | 'custom';

export interface UserViolation {
  id: string;
  date: string;
  type: BanLevel;
  reason: string;
  durationLabel: string;
  bannedBy: string;
  reportId?: string;
  notes?: string;
}

export interface BanDetails {
  level: BanLevel;
  reason: string;
  startTime: string;
  endTime?: string;
  bannedBy: string;
  notes?: string;
  reportId?: string;
}

export interface AdminUserRecord {
  id: string;
  numericId: string;
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  status: 'online' | 'offline';
  ipAddress: string;
  country: string;
  countryCode: string;
  language: string;
  joinDate: string;
  lastLogin: string;
  lastLogout?: string;
  reportsCount: number;
  violationsCount: number;
  isBanned: boolean;
  banDetails?: BanDetails;
  isTrusted: boolean;
  trustScore: number;
  totalCalls: number;
  totalMinutes: number;
  violationsHistory: UserViolation[];
  notes?: string;
}

export interface AdminReport {
  id: string;
  numericId: string;
  targetUserId: string;
  targetUserName: string;
  targetUserAvatar: string;
  targetUserCountry: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  customDetails?: string;
  reportsCountOnUser: number;
  timestamp: string;
  status: 'pending' | 'escalated' | 'resolved' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  evidenceSnapshotUrl?: string;
  reviewedBy?: string;
  actionTaken?: string;
}

export interface AuditLogItem {
  id: string;
  adminId: string;
  adminName: string;
  adminRole: AdminRole;
  action: string;
  targetUserId?: string;
  targetUserName?: string;
  details: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'danger';
}

export interface BanAppeal {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  banReason: string;
  banDate: string;
  appealMessage: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface GlobalBroadcast {
  id: string;
  message: string;
  author: string;
  active: boolean;
  timestamp: string;
  type: 'info' | 'warning' | 'alert';
}

export interface AutoModSettings {
  autoWarnThreshold: number; // e.g. 3
  autoReviewThreshold: number; // e.g. 5
  autoTimeoutThreshold: number; // e.g. 8
  antiSpamRateLimit: number; // msgs per minute
  blacklistWords: string[];
  autoBlockNudity: boolean;
  maintenanceMode: boolean;
  maintenanceReason?: string;
  chatDisabled: boolean;
  videoDisabled: boolean;
}

