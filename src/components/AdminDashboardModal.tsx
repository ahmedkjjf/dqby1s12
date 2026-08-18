import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  AlertTriangle,
  Ban,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Radio,
  Sliders,
  Settings,
  Lock,
  Unlock,
  MessageSquare,
  Globe,
  Activity,
  History,
  TrendingUp,
  KeyRound,
  UserCheck,
  UserX,
  X,
  Volume2,
  Sparkles,
  Send,
  HelpCircle,
  Flag,
  AlertOctagon,
  ArrowUpRight,
  ChevronDown,
  RefreshCw,
  Plus,
  Cpu,
  Database,
  Check,
  Copy
} from 'lucide-react';
import {
  AdminUserRecord,
  AdminReport,
  AuditLogItem,
  BanAppeal,
  GlobalBroadcast,
  AutoModSettings,
  AdminRole,
  BanLevel,
  BanReason
} from '../types';
import {
  BAN_LEVELS_CONFIG,
  BAN_REASONS_CONFIG,
  INITIAL_ADMIN_USERS,
  INITIAL_ADMIN_REPORTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BAN_APPEALS,
  INITIAL_BROADCAST,
  INITIAL_AUTOMOD_SETTINGS
} from '../data/adminMockData';
import {
  getActiveSessionToken,
  getCurrentAdminDiscordId,
  logoutDiscordAdmin
} from '../utils/adminAuth';
import {
  emergencyWipeSession,
  saveEncryptedAdminVault,
  DEFAULT_MASTER_PASSKEY,
  generateCryptographicToken
} from '../utils/cryptoVault';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateBroadcast?: (broadcast: GlobalBroadcast) => void;
  onUpdateMaintenance?: (inMaintenance: boolean, reason: string) => void;
  onEmergencyLock?: () => void;
}

type TabType = 'overview' | 'users' | 'reports' | 'bans' | 'automod' | 'audit' | 'appeals' | 'broadcast' | 'security';

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  onUpdateBroadcast,
  onUpdateMaintenance,
  onEmergencyLock,
}) => {
  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [currentRole, setCurrentRole] = useState<AdminRole>('owner');
  const [searchQuery, setSearchQuery] = useState('');

  // Core Data States
  const [users, setUsers] = useState<AdminUserRecord[]>(INITIAL_ADMIN_USERS);
  const [reports, setReports] = useState<AdminReport[]>(INITIAL_ADMIN_REPORTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);
  const [appeals, setAppeals] = useState<BanAppeal[]>(INITIAL_BAN_APPEALS);
  const [broadcast, setBroadcast] = useState<GlobalBroadcast>(INITIAL_BROADCAST);
  const [autoMod, setAutoMod] = useState<AutoModSettings>(INITIAL_AUTOMOD_SETTINGS);

  // Selected for Deep Mod Actions
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(null);
  const [showBanModal, setShowBanModal] = useState(false);
  const [targetUserForBan, setTargetUserForBan] = useState<AdminUserRecord | null>(null);

  // Ban Form State
  const [banLevel, setBanLevel] = useState<BanLevel>('ban_1d');
  const [banReason, setBanReason] = useState<BanReason>('inappropriate_content');
  const [customBanReason, setCustomBanReason] = useState('');
  const [banNotes, setBanNotes] = useState('');
  const [linkedReportId, setLinkedReportId] = useState('');

  // Broadcast Form State
  const [broadcastInput, setBroadcastInput] = useState(broadcast.message);
  const [broadcastType, setBroadcastType] = useState<'info' | 'warning' | 'alert'>(broadcast.type);
  const [broadcastActive, setBroadcastActive] = useState(broadcast.active);

  // Blacklist Words State
  const [newKeyword, setNewKeyword] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // Cryptographic Security States
  const activeSessionToken = getActiveSessionToken();
  const currentDiscordId = getCurrentAdminDiscordId();
  const [copiedToken, setCopiedToken] = useState(false);
  const [isVaultSyncing, setIsVaultSyncing] = useState(false);
  const [vaultSyncSuccess, setVaultSyncSuccess] = useState(false);

  if (!isOpen) return null;

  const showNotification = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(''), 3500);
  };

  const handleEmergencyLockAction = () => {
    logoutDiscordAdmin();
    emergencyWipeSession();
    if (onEmergencyLock) onEmergencyLock();
    onClose();
  };

  const handleSyncEncryptVault = async () => {
    setIsVaultSyncing(true);
    try {
      const activeKey = sessionStorage.getItem('ometv_admin_active_key') || DEFAULT_MASTER_PASSKEY;
      const vaultPayload = {
        users,
        reports,
        auditLogs,
        appeals,
        broadcast,
        autoMod,
        syncedAt: new Date().toISOString()
      };
      await saveEncryptedAdminVault(vaultPayload, activeKey);
      setIsVaultSyncing(false);
      setVaultSyncSuccess(true);
      showNotification('🔒 تم تشفير قاعدة بيانات الإدارة وحفظها في الخزينة المشفرة (AES-256-GCM Vault) بنجاح!');
      setTimeout(() => setVaultSyncSuccess(false), 3000);
    } catch {
      setIsVaultSyncing(false);
      showNotification('حدث خطأ أثناء تشفير قاعدة البيانات.');
    }
  };

  const handleCopySessionToken = () => {
    if (activeSessionToken) {
      navigator.clipboard.writeText(activeSessionToken);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    }
  };

  // Helper to add audit log
  const logAdminAction = (action: string, targetName: string, details: string, severity: 'info' | 'warning' | 'danger' = 'info') => {
    const newLog: AuditLogItem = {
      id: `log-${Date.now()}`,
      adminId: currentRole === 'owner' ? 'adm-1' : currentRole === 'admin' ? 'adm-2' : 'adm-3',
      adminName: currentRole.toUpperCase() + ' (You)',
      adminRole: currentRole,
      action,
      targetUserName: targetName,
      details,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      severity
    };
    setAuditLogs([newLog, ...auditLogs]);
  };

  // Role Permissions Check
  const canBan = currentRole === 'owner' || currentRole === 'admin' || currentRole === 'moderator';
  const canManageStaff = currentRole === 'owner';
  const canConfigAutoMod = currentRole === 'owner' || currentRole === 'admin';
  const canBroadcast = currentRole === 'owner' || currentRole === 'admin';

  // --- MODERATION ACTIONS ---

  // 1. Issue Ban / Penalty
  const handleApplyBan = () => {
    if (!targetUserForBan) return;
    if (!canBan) {
      alert('ليس لديك صلاحية لإصدار عقوبات الباند برتبتك الحالية.');
      return;
    }

    const levelConfig = BAN_LEVELS_CONFIG.find((b) => b.level === banLevel);
    const reasonConfig = BAN_REASONS_CONFIG.find((r) => r.id === banReason);
    const reasonText = banReason === 'custom' && customBanReason ? customBanReason : (reasonConfig?.labelAr || 'مخالفة الشروط');

    const newViolation = {
      id: `viol-${Date.now()}`,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      type: banLevel,
      reason: reasonText,
      durationLabel: levelConfig?.durationLabel || 'مؤقت',
      bannedBy: `${currentRole.toUpperCase()}-Dashboard`,
      reportId: linkedReportId || undefined,
      notes: banNotes || undefined
    };

    const isActualBan = banLevel !== 'warning';

    setUsers(users.map((u) => {
      if (u.id === targetUserForBan.id) {
        return {
          ...u,
          isBanned: isActualBan,
          violationsCount: u.violationsCount + 1,
          violationsHistory: [newViolation, ...u.violationsHistory],
          banDetails: isActualBan ? {
            level: banLevel,
            reason: reasonText,
            startTime: new Date().toLocaleString(),
            bannedBy: `${currentRole.toUpperCase()}-Mod`,
            notes: banNotes,
            reportId: linkedReportId
          } : undefined
        };
      }
      return u;
    }));

    // If there was a linked report, mark it as resolved
    if (linkedReportId) {
      setReports(reports.map((r) => {
        if (r.numericId === linkedReportId || r.id === linkedReportId) {
          return {
            ...r,
            status: 'resolved',
            reviewedBy: `${currentRole.toUpperCase()}-Mod`,
            actionTaken: `تم فرض عقوبة: ${levelConfig?.labelAr}`
          };
        }
        return r;
      }));
    }

    logAdminAction(
      `إصدار ${levelConfig?.labelAr}`,
      targetUserForBan.name,
      `السبب: ${reasonText} | المدة: ${levelConfig?.durationLabel}`,
      banLevel === 'ban_perm' || banLevel === 'ban_1w' ? 'danger' : 'warning'
    );

    showNotification(`✅ تم تطبيق ${levelConfig?.labelAr} على المستخدم ${targetUserForBan.name} بنجاح.`);
    setShowBanModal(false);
    setTargetUserForBan(null);
    setBanNotes('');
    setCustomBanReason('');
    setLinkedReportId('');
  };

  // 2. Unban User
  const handleUnbanUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;

    setUsers(users.map((u) => {
      if (u.id === userId) {
        return {
          ...u,
          isBanned: false,
          banDetails: undefined
        };
      }
      return u;
    }));

    logAdminAction('فك الحظر (Unban)', user.name, 'تم رفع الحظر وإعادة تنشيط الحساب', 'info');
    showNotification(`🔓 تم فك الحظر عن المستخدم ${user.name} بنجاح.`);
  };

  // 3. Quick Warning
  const handleSendWarning = (user: AdminUserRecord) => {
    setUsers(users.map((u) => {
      if (u.id === user.id) {
        return {
          ...u,
          violationsCount: u.violationsCount + 1,
          violationsHistory: [
            {
              id: `viol-${Date.now()}`,
              date: new Date().toISOString().replace('T', ' ').slice(0, 16),
              type: 'warning',
              reason: 'تحذير رسمي مباشر من المشرف',
              durationLabel: 'فوري',
              bannedBy: `${currentRole.toUpperCase()}-Mod`,
              notes: 'تنبيه مباشر للالتزام بالقوانين'
            },
            ...u.violationsHistory
          ]
        };
      }
      return u;
    }));

    logAdminAction('إرسال تحذير رسمي', user.name, 'تم توجيه تنبيه أمني مباشر', 'warning');
    showNotification(`⚠️ تم إرسال تحذير رسمي للمستخدم ${user.name}`);
  };

  // 4. Toggle Trusted User
  const handleToggleTrusted = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    const nextState = !user.isTrusted;

    setUsers(users.map((u) => {
      if (u.id === userId) {
        return { ...u, isTrusted: nextState };
      }
      return u;
    }));

    logAdminAction(
      nextState ? 'منح شارة Trusted' : 'إزالة شارة Trusted',
      user.name,
      nextState ? 'تم توثيق الحساب كمستخدم موثوق' : 'إلغاء التوثيق',
      'info'
    );
    showNotification(`🌟 تم ${nextState ? 'توثيق' : 'إلغاء توثيق'} المستخدم ${user.name}`);
  };

  // 5. Report Actions (Accept -> Ban, Reject -> Close, Escalate)
  const handleAcceptReport = (report: AdminReport) => {
    const targetUser = users.find((u) => u.id === report.targetUserId);
    if (targetUser) {
      setTargetUserForBan(targetUser);
      setLinkedReportId(report.numericId);
      setShowBanModal(true);
    }
  };

  const handleRejectReport = (reportId: string) => {
    const rep = reports.find((r) => r.id === reportId);
    setReports(reports.map((r) => {
      if (r.id === reportId) {
        return {
          ...r,
          status: 'rejected',
          reviewedBy: `${currentRole.toUpperCase()}-Mod`,
          actionTaken: 'تم إغلاق البلاغ لعدم ثبوت المخالفة (بلاغ كيدي)'
        };
      }
      return r;
    }));

    if (rep) {
      logAdminAction('رفض وإغلاق بلاغ', rep.targetUserName, `إغلاق البلاغ ${rep.numericId}`, 'info');
      showNotification(`❌ تم رفض وإغلاق البلاغ ${rep.numericId}`);
    }
  };

  const handleEscalateReport = (reportId: string) => {
    const rep = reports.find((r) => r.id === reportId);
    setReports(reports.map((r) => {
      if (r.id === reportId) {
        return {
          ...r,
          status: 'escalated',
          priority: 'critical',
          actionTaken: 'تم التصعيد للإدارة العليا للمراجعة اليدوية الفورية'
        };
      }
      return r;
    }));

    if (rep) {
      logAdminAction('تصعيد بلاغ للإدارة', rep.targetUserName, `تصعيد البلاغ ${rep.numericId} إلى الأولوية القصوى`, 'warning');
      showNotification(`🚨 تم تصعيد البلاغ ${rep.numericId} للإدارة العليا.`);
    }
  };

  // 6. Ban Appeals Handling
  const handleApproveAppeal = (appeal: BanAppeal) => {
    setAppeals(appeals.map((a) => {
      if (a.id === appeal.id) {
        return {
          ...a,
          status: 'approved',
          reviewedBy: `${currentRole.toUpperCase()}-Mod`,
          reviewNotes: 'تم قبول الطعن وفك الحظر بعد المراجعة والاعتذار.'
        };
      }
      return a;
    }));

    handleUnbanUser(appeal.userId);
    logAdminAction('قبول طعن وفك حظر', appeal.userName, `قبول طلب الاستئناف ${appeal.id}`, 'info');
    showNotification(`✅ تم قبول طعن ${appeal.userName} وفك الحظر.`);
  };

  const handleRejectAppeal = (appeal: BanAppeal) => {
    setAppeals(appeals.map((a) => {
      if (a.id === appeal.id) {
        return {
          ...a,
          status: 'rejected',
          reviewedBy: `${currentRole.toUpperCase()}-Mod`,
          reviewNotes: 'تم رفض طلب فك الحظر لثبوت المخالفة الجسيمة.'
        };
      }
      return a;
    }));

    logAdminAction('رفض طلب فك الحظر', appeal.userName, `تثبيت الباند ورفض الطعن ${appeal.id}`, 'warning');
    showNotification(`❌ تم رفض طعن ${appeal.userName} وتثبيت العقوبة.`);
  };

  // 7. Update Global Broadcast
  const handleSaveBroadcast = () => {
    if (!canBroadcast) {
      alert('صلاحية البث العام محصورة في Owner و Admin فقط.');
      return;
    }
    const updated: GlobalBroadcast = {
      id: `bc-${Date.now()}`,
      message: broadcastInput,
      author: `${currentRole.toUpperCase()} (Live)`,
      active: broadcastActive,
      timestamp: 'الآن',
      type: broadcastType
    };
    setBroadcast(updated);
    if (onUpdateBroadcast) onUpdateBroadcast(updated);
    logAdminAction('تحديث إعلان البث العام', 'جميع المستخدمين', broadcastInput, 'warning');
    showNotification('📢 تم بث الإعلان العام لجميع المستخدمين بنجاح!');
  };

  // 8. Add Keyword to Auto-Mod Blacklist
  const handleAddBlacklistWord = () => {
    if (!newKeyword.trim()) return;
    if (autoMod.blacklistWords.includes(newKeyword.trim())) return;
    const updatedList = [...autoMod.blacklistWords, newKeyword.trim()];
    setAutoMod({ ...autoMod, blacklistWords: updatedList });
    setNewKeyword('');
    logAdminAction('إضافة كلمة محظورة', 'Auto-Mod Filter', `الكلمة: ${newKeyword}`, 'info');
    showNotification(`🛡️ تمت إضافة "${newKeyword}" إلى فلتر الكلمات المحظورة.`);
  };

  const handleRemoveBlacklistWord = (word: string) => {
    const updatedList = autoMod.blacklistWords.filter((w) => w !== word);
    setAutoMod({ ...autoMod, blacklistWords: updatedList });
    showNotification(`تمت إزالة "${word}" من الفلتر.`);
  };

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(query) ||
      u.numericId.toLowerCase().includes(query) ||
      u.country.toLowerCase().includes(query) ||
      u.ipAddress.toLowerCase().includes(query)
    );
  });

  const onlineUsersCount = users.filter((u) => u.status === 'online').length;
  const activeBansCount = users.filter((u) => u.isBanned).length;
  const pendingReportsCount = reports.filter((r) => r.status === 'pending' || r.status === 'escalated').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-xl animate-in fade-in select-none text-right font-sans">
      
      {/* Toast Notification Banner */}
      {actionSuccessMsg && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-60 bg-[#22c55e] text-black font-black px-6 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 border border-white/20 animate-bounce text-xs md:text-sm">
          <CheckCircle2 className="w-5 h-5" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Main Admin Window Container */}
      <div className="relative w-full max-w-6xl h-[92vh] bg-[#0c0e14] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col text-gray-200">
        
        {/* ================= TOP ADMIN HEADER ================= */}
        <div className="bg-[#14161f] border-b border-white/10 px-4 md:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-lg shadow-rose-600/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base md:text-lg font-black text-white">
                  لوحة تحكم الإدارة الشاملة (OmeTV Moderation Hub) 🛡️
                </h2>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono font-bold">
                  v3.8 SECURE
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                إدارة المستخدمين • نظام الباند المتقدم • الرقابة الحية • Auto-Mod الذكي
              </p>
            </div>
          </div>

          {/* Right Controls: Staff Role Switcher, Encryption Badge, Emergency Lock & Close */}
          <div className="flex items-center gap-2.5">
            
            {/* Encryption Active Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>AES-256 GCM ENCRYPTED</span>
            </div>

            {/* Active Staff Role Selector */}
            <div className="flex items-center gap-1.5 bg-[#090b10] p-1 rounded-xl border border-white/15">
              <span className="text-[11px] text-gray-400 px-2 font-bold flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-amber-400" />
                <span>رتبتك:</span>
              </span>
              {(['owner', 'admin', 'moderator', 'support'] as AdminRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setCurrentRole(r);
                    showNotification(`👑 تم تبديل الرتبة إلى: ${r.toUpperCase()}`);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    currentRole === r
                      ? r === 'owner'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black shadow-md'
                        : r === 'admin'
                        ? 'bg-blue-600 text-white'
                        : r === 'moderator'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-purple-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {r === 'owner' ? '👑 Owner' : r === 'admin' ? '🛡️ Admin' : r === 'moderator' ? '⚔️ Mod' : '💬 Support'}
                </button>
              ))}
            </div>

            {/* Emergency Cryptographic Lock Button */}
            <button
              onClick={handleEmergencyLockAction}
              className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm active:scale-95"
              title="قفل فوري مشفر ومسح مفاتيح التشفير من الذاكرة"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden md:inline">قفل مشفر</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 text-gray-400 transition-all border border-white/10 cursor-pointer"
              title="إغلاق اللوحة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= NAVIGATION TABS ================= */}
        <div className="bg-[#10121a] border-b border-white/10 px-4 md:px-6 flex items-center gap-1.5 overflow-x-auto scrollbar-none py-2 text-xs">
          {[
            { id: 'overview', label: '📊 الرئيسية (Dashboard)', badge: null },
            { id: 'users', label: '👥 إدارة المستخدمين', badge: users.length },
            { id: 'reports', label: '🚨 نظام البلاغات', badge: pendingReportsCount, badgeColor: 'bg-rose-600 text-white animate-pulse' },
            { id: 'bans', label: '🔨 الباند والأدلة', badge: activeBansCount, badgeColor: 'bg-orange-500 text-black' },
            { id: 'automod', label: '🤖 الإشراف التلقائي (Auto-Mod)', badge: 'AI' },
            { id: 'audit', label: '📜 سجل الرقابة (Audit Log)', badge: auditLogs.length },
            { id: 'appeals', label: '⚖️ طعون الباند', badge: appeals.filter(a => a.status === 'pending').length },
            { id: 'broadcast', label: '📢 البث والنظام', badge: broadcast.active ? 'LIVE' : null, badgeColor: 'bg-red-500 text-white' },
            { id: 'security', label: '🔒 التشفير والأمان (AES-256)', badge: 'ENCRYPTED', badgeColor: 'bg-emerald-500 text-black font-black' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#22c55e]/20 text-[#4ade80] border border-[#22c55e]/40 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge !== null && tab.badge !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${tab.badgeColor || 'bg-white/10 text-gray-300'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ================= TAB CONTENTS ================= */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">

          {/* ================= TAB 1: OVERVIEW ================= */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                
                {/* 1. Online Users */}
                <div className="bg-[#13151f] p-4 rounded-2xl border border-white/10 flex flex-col justify-between shadow-lg relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase font-bold text-gray-400 tracking-wider">ONLINE USERS</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] animate-ping" />
                  </div>
                  <div className="my-2">
                    <span className="text-2xl md:text-3xl font-black text-white tracking-tight">{onlineUsersCount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#4ade80] font-bold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>المتصلون الفعليون الآن</span>
                  </div>
                </div>

                {/* 2. Reports */}
                <div className="bg-[#13151f] p-4 rounded-2xl border border-rose-500/30 flex flex-col justify-between shadow-lg relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase font-bold text-rose-400 tracking-wider">REPORTS</span>
                    <Flag className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="my-2">
                    <span className="text-2xl md:text-3xl font-black text-rose-400 tracking-tight">{reports.length}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-rose-300 font-bold">
                    <span>{pendingReportsCount} بلاغ بحاجة لمراجعة</span>
                  </div>
                </div>

                {/* 3. Active Bans */}
                <div className="bg-[#13151f] p-4 rounded-2xl border border-orange-500/30 flex flex-col justify-between shadow-lg relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase font-bold text-orange-400 tracking-wider">ACTIVE BANS</span>
                    <Ban className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="my-2">
                    <span className="text-2xl md:text-3xl font-black text-orange-400 tracking-tight">{activeBansCount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-gray-400 font-medium">
                    <span>محظورون حالياً بالسجل</span>
                  </div>
                </div>

                {/* 4. Moderators */}
                <div className="bg-[#13151f] p-4 rounded-2xl border border-blue-500/30 flex flex-col justify-between shadow-lg relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase font-bold text-blue-400 tracking-wider">MODERATORS</span>
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="my-2">
                    <span className="text-2xl md:text-3xl font-black text-blue-400 tracking-tight">1</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-blue-300 font-bold">
                    <span>حسابك الإداري نشط الآن</span>
                  </div>
                </div>

              </div>

              {/* 2 Main Dashboard Panels matching Prompt Ascii Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                
                {/* Card 1: آخر البلاغات (Latest Reports Panel) */}
                <div className="bg-[#13151f] p-4 md:p-5 rounded-2xl border border-white/10 shadow-xl flex flex-col">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-rose-400" />
                      <h3 className="font-black text-white text-sm md:text-base">آخر البلاغات (Latest Reports)</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('reports')}
                      className="text-xs text-[#4ade80] hover:underline font-bold flex items-center gap-1"
                    >
                      <span>عرض الكل</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {reports.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 text-xs flex flex-col items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2 opacity-70" />
                        <p className="font-bold text-white">لا توجد أي بلاغات حالياً (0)</p>
                        <p className="text-[11px] text-gray-500 mt-1">السجل نظيف تماماً وخالٍ من المخالفات</p>
                      </div>
                    ) : (
                      reports.slice(0, 3).map((rep) => (
                        <div
                          key={rep.id}
                          className="bg-[#0b0d13] p-3 rounded-xl border border-white/10 flex items-center justify-between gap-3 hover:border-white/20 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={rep.targetUserAvatar}
                              alt=""
                              className="w-9 h-9 rounded-full object-cover border border-white/15"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-amber-400 text-xs">{rep.numericId}</span>
                                <span className="font-bold text-white text-xs">{rep.targetUserName}</span>
                              </div>
                              <span className="text-[11px] text-gray-400">{rep.reason}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase font-mono ${
                              rep.status === 'pending' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-gray-800 text-gray-300'
                            }`}>
                              {rep.status === 'pending' ? 'REVIEW' : rep.status}
                            </span>
                            <button
                              onClick={() => handleAcceptReport(rep)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
                            >
                              اتخاذ عقوبة
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Card 2: المستخدمون الآن (Live Users Panel) */}
                <div className="bg-[#13151f] p-4 md:p-5 rounded-2xl border border-white/10 shadow-xl flex flex-col">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-black text-white text-sm md:text-base">المستخدمون الآن (Live Users)</h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('users')}
                      className="text-xs text-[#4ade80] hover:underline font-bold flex items-center gap-1"
                    >
                      <span>إدارة الكل</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {users.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 text-xs flex flex-col items-center justify-center">
                        <Users className="w-8 h-8 text-emerald-400 mb-2 opacity-70" />
                        <p className="font-bold text-white">لا يوجد مستخدمون مسجلون حالياً (0)</p>
                        <p className="text-[11px] text-gray-500 mt-1">سيبدأ السجل بالامتلاء تلقائياً مع بدء المكالمات والاتصالات</p>
                      </div>
                    ) : (
                      users.slice(0, 3).map((usr) => (
                        <div
                          key={usr.id}
                          className="bg-[#0b0d13] p-3 rounded-xl border border-white/10 flex items-center justify-between gap-3 hover:border-white/20 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img
                                src={usr.avatar}
                                alt=""
                                className="w-9 h-9 rounded-full object-cover border border-white/15"
                              />
                              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#22c55e] border-2 border-black" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-gray-300 text-xs">{usr.numericId}</span>
                                <span className="font-bold text-white text-xs">{usr.name}</span>
                              </div>
                              <span className="text-[11px] text-gray-400">{usr.country}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-[#22c55e]/20 text-[#4ade80] border border-[#22c55e]/30">
                              ONLINE
                            </span>
                            <button
                              onClick={() => {
                                setSelectedUser(usr);
                                setActiveTab('users');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 font-bold text-xs cursor-pointer"
                            >
                              ملف الحساب
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Auto-Mod Status Banner */}
              <div className="bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-slate-900 p-4 rounded-2xl border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-right">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">نظام الإشراف التلقائي الذكي (Auto-Mod Protection) نشط 🤖</h4>
                    <p className="text-xs text-gray-300 mt-0.5">
                      يتم تصعيد أي حساب يتلقى 5 بلاغات موثوقة للمراجعة الإجبارية، وتطبيق حظر مؤقت للمخالفات المتكررة.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('automod')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs shadow-lg cursor-pointer whitespace-nowrap"
                >
                  إعدادات القواعد الذكية ⚙️
                </button>
              </div>

            </div>
          )}

          {/* ================= TAB 2: USER MANAGEMENT ================= */}
          {activeTab === 'users' && (
            <div className="space-y-4 animate-in fade-in">
              
              {/* Search & Filter Header */}
              <div className="bg-[#13151f] p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="البحث بالـ ID (#48291) أو الاسم أو الـ IP..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-4 pr-10 py-2 rounded-xl bg-[#090b10] border border-white/15 text-white text-xs focus:border-[#22c55e] outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
                  <span className="text-xs text-gray-400 font-bold">عدد النتائج: {filteredUsers.length} مستخدم</span>
                </div>
              </div>

              {/* Users Grid / List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.map((usr) => (
                  <div
                    key={usr.id}
                    className={`bg-[#13151f] p-4 rounded-2xl border transition-all space-y-3 relative shadow-lg ${
                      usr.isBanned 
                        ? 'border-rose-600/50 bg-rose-950/10' 
                        : usr.isTrusted 
                        ? 'border-emerald-500/40' 
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    {/* User Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={usr.avatar}
                            alt=""
                            className="w-12 h-12 rounded-2xl object-cover border border-white/20 shadow-md"
                          />
                          <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-black ${
                            usr.status === 'online' ? 'bg-[#22c55e]' : 'bg-gray-500'
                          }`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-black text-white text-sm">{usr.name}</h4>
                            {usr.isTrusted && (
                              <span title="مستخدم موثوق (Trusted)" className="text-emerald-400">
                                <UserCheck className="w-4 h-4" />
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-xs text-amber-400 font-bold">{usr.numericId}</span>
                        </div>
                      </div>

                      {/* Status Pill */}
                      <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase font-mono ${
                        usr.isBanned
                          ? 'bg-rose-600 text-white font-black'
                          : usr.status === 'online'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-gray-800 text-gray-400'
                      }`}>
                        {usr.isBanned ? 'BANNED' : usr.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Metadata Specs */}
                    <div className="bg-[#090b10] p-2.5 rounded-xl border border-white/10 text-[11px] space-y-1">
                      <div className="flex justify-between text-gray-300">
                        <span className="text-gray-400">الدولة واللغة:</span>
                        <span className="font-semibold">{usr.country} • {usr.language}</span>
                      </div>
                      <div className="flex justify-between text-gray-300 font-mono">
                        <span className="text-gray-400">عنوان الـ IP:</span>
                        <span className="text-[#4ade80]">{usr.ipAddress}</span>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span className="text-gray-400">آخر ظهور:</span>
                        <span>{usr.lastLogin}</span>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span className="text-gray-400">البلاغات / المخالفات:</span>
                        <span className="font-bold">
                          <span className={usr.reportsCount > 3 ? 'text-rose-400 font-black' : 'text-gray-200'}>
                            {usr.reportsCount} بلاغ
                          </span>
                          {' • '}
                          <span className="text-orange-400">{usr.violationsCount} مخالفة</span>
                        </span>
                      </div>
                    </div>

                    {/* Violations History Preview (if any) */}
                    {usr.violationsHistory.length > 0 && (
                      <div className="border-t border-white/10 pt-2">
                        <span className="text-[10px] font-bold text-gray-400 block mb-1">آخر سوابق ومخالفات:</span>
                        <div className="space-y-1">
                          {usr.violationsHistory.slice(0, 2).map((v) => (
                            <div key={v.id} className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-1 rounded border border-rose-500/20 flex justify-between">
                              <span>⚠️ {v.reason}</span>
                              <span className="font-mono text-gray-400">{v.durationLabel}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* User Action Controls */}
                    <div className="flex items-center gap-1.5 pt-1">
                      {usr.isBanned ? (
                        <button
                          type="button"
                          onClick={() => handleUnbanUser(usr.id)}
                          className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all shadow-md"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>فك الحظر (Unban)</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSendWarning(usr)}
                            className="flex-1 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-center gap-1 border border-amber-500/40 cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>تحذير</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setTargetUserForBan(usr);
                              setShowBanModal(true);
                            }}
                            className="flex-1 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer shadow-md"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>إعطاء باند 🔨</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleTrusted(usr.id)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          usr.isTrusted ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                        }`}
                        title={usr.isTrusted ? 'إلغاء التوثيق' : 'توثيق الحساب (Trusted)'}
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                ))}

                {filteredUsers.length === 0 && (
                  <div className="bg-[#13151f] p-12 rounded-2xl border border-white/10 text-center flex flex-col items-center justify-center space-y-2 col-span-full">
                    <Users className="w-10 h-10 text-emerald-400 opacity-60" />
                    <h4 className="text-sm font-bold text-white">لا يوجد مستخدمون مسجلون حالياً (0)</h4>
                    <p className="text-xs text-gray-400">يبدأ السجل بالامتلاء فور دخول وتطابق المستخدمين عبر المنصة.</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ================= TAB 3: LIVE REPORTS SYSTEM ================= */}
          {activeTab === 'reports' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-[#13151f] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <span>طابور البلاغات المباشرة (Live Reports Triage) 🚨</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-mono font-bold">
                      {pendingReportsCount} معلق
                    </span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    مراجعة البلاغات الواردة من المستخدمين مع لقطات الأدلة واتخاذ العقوبة المناسبة
                  </p>
                </div>
              </div>

              {/* Reports List */}
              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className={`bg-[#13151f] p-4 md:p-5 rounded-2xl border transition-all space-y-3 ${
                      rep.status === 'pending'
                        ? 'border-rose-500/40 bg-[#161824]'
                        : rep.status === 'escalated'
                        ? 'border-amber-500/50 bg-amber-950/10'
                        : 'border-white/10 opacity-75'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={rep.targetUserAvatar}
                          alt=""
                          className="w-12 h-12 rounded-2xl object-cover border border-white/20"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-rose-400 text-sm">{rep.numericId}</span>
                            <h4 className="font-black text-white text-sm md:text-base">{rep.targetUserName}</h4>
                            <span className="text-xs text-gray-400">({rep.targetUserCountry})</span>
                          </div>
                          <p className="text-xs text-rose-300 font-bold mt-0.5">
                            السبب الرئيسي: {rep.reason}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded-lg border border-rose-500/30 font-bold">
                          {rep.reportsCountOnUser} بلاغات مسجلة
                        </span>
                        <span className="text-xs text-gray-400 font-mono">{rep.timestamp}</span>
                      </div>
                    </div>

                    {/* Custom Details & Evidence */}
                    <div className="bg-[#090b10] p-3 rounded-xl border border-white/10 text-xs space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-gray-400 font-bold block mb-1">تفاصيل البلاغ من المبلغ ({rep.reporterName}):</span>
                          <p className="text-gray-200">{rep.customDetails || 'لا توجد ملاحظات إضافية.'}</p>
                        </div>
                        {rep.evidenceSnapshotUrl && (
                          <div className="text-center">
                            <span className="text-[10px] text-amber-400 font-bold block mb-1">📸 لقطة الدليل</span>
                            <img
                              src={rep.evidenceSnapshotUrl}
                              alt="Evidence"
                              className="w-20 h-14 rounded-lg object-cover border border-white/20 hover:scale-150 transition-all cursor-pointer"
                              title="اضغط لتكبير لقطة الدليل"
                            />
                          </div>
                        )}
                      </div>

                      {rep.actionTaken && (
                        <div className="border-t border-white/10 pt-2 text-[11px] text-[#4ade80] font-bold">
                          ✓ الإجراء المتخذ: {rep.actionTaken} (بواسطة {rep.reviewedBy})
                        </div>
                      )}
                    </div>

                    {/* Report Decision Buttons */}
                    {rep.status === 'pending' || rep.status === 'escalated' ? (
                      <div className="flex items-center gap-2 pt-1">
                        {/* 1. Accept -> Penalty */}
                        <button
                          type="button"
                          onClick={() => handleAcceptReport(rep)}
                          className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>قبول البلاغ → إصدار عقوبة 🔨</span>
                        </button>

                        {/* 2. Reject -> Close */}
                        <button
                          type="button"
                          onClick={() => handleRejectReport(rep.id)}
                          className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>رفض البلاغ → إغلاق</span>
                        </button>

                        {/* 3. Escalate */}
                        <button
                          type="button"
                          onClick={() => handleEscalateReport(rep.id)}
                          className="py-2.5 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 border border-amber-500/40 cursor-pointer"
                        >
                          <AlertOctagon className="w-4 h-4" />
                          <span>تصعيد 🚨</span>
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400 font-bold text-left">
                        الحالة: {rep.status === 'resolved' ? '✅ تم المعالجة وفرض العقوبة' : '❌ تم رفض البلاغ'}
                      </div>
                    )}

                  </div>
                ))}

                {reports.length === 0 && (
                  <div className="bg-[#13151f] p-12 rounded-2xl border border-white/10 text-center flex flex-col items-center justify-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 opacity-60" />
                    <h4 className="text-sm font-bold text-white">لا توجد أي بلاغات مسجلة حالياً (0)</h4>
                    <p className="text-xs text-gray-400">سجل البلاغات نظيف، وسيظهر أي بلاغ يقدمه المستخدمون هنا فوراً.</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ================= TAB 4: ADVANCED BANS & EVIDENCE ================= */}
          {activeTab === 'bans' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Ban Levels Hierarchy Table as Requested */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-white/10 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-white">مستويات نظام الباند المتطور (Ban Penalty Hierarchy)</h3>
                    <p className="text-xs text-gray-400">عقوبات تصاعدية تبدأ من التحذير وحتى الحظر الدائم وحجب الـ IP</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {BAN_LEVELS_CONFIG.map((b) => (
                    <div key={b.level} className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center ${b.badgeBg}`}>
                      <span className="text-xs font-black">{b.labelAr}</span>
                      <span className="text-[11px] font-mono mt-1 opacity-80">{b.durationLabel}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Bans Directory */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-rose-500/30 shadow-xl space-y-4">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Ban className="w-5 h-5 text-rose-500" />
                  <span>قائمة المحظورين النشطة حالياً ({users.filter(u => u.isBanned).length})</span>
                </h3>

                <div className="space-y-3">
                  {users.filter(u => u.isBanned).map((usr) => (
                    <div key={usr.id} className="bg-[#090b10] p-4 rounded-xl border border-rose-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img src={usr.avatar} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-rose-500" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-white text-sm">{usr.name}</h4>
                            <span className="font-mono text-xs text-amber-400 font-bold">{usr.numericId}</span>
                            <span className="text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded font-black font-mono">BANNED</span>
                          </div>
                          <p className="text-xs text-rose-300 font-medium mt-1">
                            سبب الحظر: {usr.banDetails?.reason || 'مخالفة الآداب والشروط'}
                          </p>
                          <div className="text-[11px] text-gray-400 mt-0.5">
                            المشرف المسؤول: {usr.banDetails?.bannedBy} • تاريخ البدء: {usr.banDetails?.startTime}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUnbanUser(usr.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg whitespace-nowrap"
                      >
                        <Unlock className="w-4 h-4" />
                        <span>فك الحظر الفوري</span>
                      </button>
                    </div>
                  ))}

                  {users.filter(u => u.isBanned).length === 0 && (
                    <div className="p-8 text-center text-gray-500 text-xs">
                      لا يوجد أي مستخدم محظور حالياً. المنصة آمنة تماماً.
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 5: AUTO-MOD SMART SYSTEM ================= */}
          {activeTab === 'automod' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Auto-Mod Explanation Card */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-amber-500/30 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">نظام الرقابة التلقائية وقواعد الذكاء الاصطناعي (Auto-Mod AI)</h3>
                    <p className="text-xs text-gray-400">التصعيد التلقائي، فلترة الكلمات النابية، والحماية ضد السبام</p>
                  </div>
                </div>

                {/* Automation Rules Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  <div className="bg-[#090b10] p-3.5 rounded-xl border border-white/10 space-y-1">
                    <span className="text-[10px] text-amber-400 font-bold uppercase">القاعدة 1: تنبيه أوتوماتيكي</span>
                    <h5 className="font-bold text-white text-xs">3 بلاغات متكررة → تنبيه فوري</h5>
                    <p className="text-[11px] text-gray-400">يتم إرسال تحذير منبثق في شاشة المستخدم للالتزام بالقوانين فوراً.</p>
                  </div>

                  <div className="bg-[#090b10] p-3.5 rounded-xl border border-amber-500/30 space-y-1">
                    <span className="text-[10px] text-rose-400 font-bold uppercase">القاعدة 2: مراجعة إجبارية</span>
                    <h5 className="font-bold text-white text-xs">5 بلاغات موثوقة → مراجعة إجبارية</h5>
                    <p className="text-[11px] text-gray-400">تجميد حساب المستخدم ورفعه لأعلى طابور المراجعة اليدوية للمشرفين.</p>
                  </div>

                  <div className="bg-[#090b10] p-3.5 rounded-xl border border-rose-500/30 space-y-1">
                    <span className="text-[10px] text-red-500 font-bold uppercase">القاعدة 3: باند مؤقت تصاعدي</span>
                    <h5 className="font-bold text-white text-xs">تكرار المخالفات → تمديد العقوبة</h5>
                    <p className="text-[11px] text-gray-400">حظر مؤقت تلقائي 10 دقائق ثم 24 ساعة للمخالفات المثبتة.</p>
                  </div>
                </div>
              </div>

              {/* Profanity & Blacklist Words Filter */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-white/10 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white text-sm">فلتر الكلمات المسيئة والسبام (Chat Blacklist) 🚫</h4>
                    <p className="text-xs text-gray-400">الكلمات التي يتم حجبها وتحذير مرسلها تلقائياً داخل الدردشة</p>
                  </div>
                </div>

                {/* Add new word input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="أدخل كلمة مسيئة جديدة لإضافتها للفلتر..."
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddBlacklistWord();
                    }}
                    className="flex-1 px-4 py-2 rounded-xl bg-[#090b10] border border-white/15 text-white text-xs focus:border-amber-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddBlacklistWord}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة للفلتر</span>
                  </button>
                </div>

                {/* Bad words pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {autoMod.blacklistWords.map((word) => (
                    <span
                      key={word}
                      className="px-3 py-1 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-2"
                    >
                      <span>{word}</span>
                      <button
                        onClick={() => handleRemoveBlacklistWord(word)}
                        className="text-rose-400 hover:text-white cursor-pointer"
                        title="إزالة الكلمة"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 6: AUDIT LOG ================= */}
          {activeTab === 'audit' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-[#13151f] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <History className="w-5 h-5 text-emerald-400" />
                    <span>سجل التدقيق والرقابة الشامل (Audit Log)</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    توثيق كل حركة يقوم بها المشرفون لمنع الباندات العشوائية وضمان الشفافية
                  </p>
                </div>
              </div>

              {/* Logs Table */}
              <div className="bg-[#13151f] rounded-2xl border border-white/10 overflow-hidden shadow-xl">
                <div className="divide-y divide-white/10 text-xs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3.5 md:p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          log.severity === 'danger' ? 'bg-rose-500' : log.severity === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'
                        }`} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{log.action}</span>
                            {log.targetUserName && (
                              <span className="text-amber-400 font-mono">({log.targetUserName})</span>
                            )}
                          </div>
                          <p className="text-gray-400 text-[11px] mt-0.5">{log.details}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-right">
                        <span className="text-[11px] bg-white/10 text-gray-300 px-2.5 py-1 rounded-md font-mono font-bold">
                          بواسطة: {log.adminName}
                        </span>
                        <span className="text-[11px] text-gray-500 font-mono">{log.timestamp}</span>
                      </div>
                    </div>
                  ))}

                  {auditLogs.length === 0 && (
                    <div className="p-12 text-center text-gray-500 text-xs flex flex-col items-center justify-center space-y-2">
                      <History className="w-8 h-8 text-emerald-400 opacity-60" />
                      <p className="font-bold text-white">سجل التدقيق فارغ حالياً (0)</p>
                      <p className="text-[11px] text-gray-400">سيتم تسجيل وتوثيق أي إجراء إداري تقوم به هنا تلقائياً وبشكل فوري.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 7: BAN APPEALS ================= */}
          {activeTab === 'appeals' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-[#13151f] p-4 rounded-2xl border border-white/10">
                <h3 className="text-base font-black text-white">طلبات الاستئناف وفك الباند (Ban Appeals System) ⚖️</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  مراجعة التماسات المستخدمين المحظورين وإمكانية قبول العذر وفك الحظر
                </p>
              </div>

              <div className="space-y-3">
                {appeals.map((app) => (
                  <div key={app.id} className="bg-[#13151f] p-5 rounded-2xl border border-white/10 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-3">
                        <img src={app.userAvatar} alt="" className="w-10 h-10 rounded-full object-cover border border-white/20" />
                        <div>
                          <h4 className="font-bold text-white text-sm">{app.userName}</h4>
                          <span className="text-xs text-rose-400 font-medium">سبب الباند: {app.banReason}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase ${
                        app.status === 'pending' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : app.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {app.status === 'pending' ? 'قيد المراجعة' : app.status === 'approved' ? 'تم القبول ✅' : 'مرفوض ❌'}
                      </span>
                    </div>

                    <div className="bg-[#090b10] p-3 rounded-xl border border-white/10 text-xs space-y-1">
                      <span className="text-gray-400 font-bold block">رسالة الاستئناف والاعتذار:</span>
                      <p className="text-gray-200 leading-relaxed font-medium">"{app.appealMessage}"</p>
                      {app.reviewNotes && (
                        <p className="text-[11px] text-[#4ade80] pt-1">ملاحظة المشرف: {app.reviewNotes}</p>
                      )}
                    </div>

                    {app.status === 'pending' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApproveAppeal(app)}
                          className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-lg"
                        >
                          قبول الطعن وفك الحظر ✅
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectAppeal(app)}
                          className="flex-1 py-2 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 font-bold text-xs border border-rose-500/40 cursor-pointer"
                        >
                          رفض الطعن وتثبيت الباند ❌
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {appeals.length === 0 && (
                  <div className="bg-[#13151f] p-12 rounded-2xl border border-white/10 text-center flex flex-col items-center justify-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 opacity-60" />
                    <h4 className="text-sm font-bold text-white">لا توجد طلبات استئناف أو فك حظر حالياً (0)</h4>
                    <p className="text-xs text-gray-400">أي مستخدم يقدم التماس لفك الحظر سيظهر طلبه هنا للمراجعة الفورية.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 8: BROADCAST & SYSTEM ================= */}
          {activeTab === 'broadcast' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Broadcast Announcer */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-red-500/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                      <Radio className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white">البث المباشر والإعلان العام لجميع المستخدمين (Global Broadcast) 📢</h3>
                      <p className="text-xs text-gray-400">إرسال شريط تنبيهي عاجل يظهر في أعلى شاشات جميع المتصلين في الموقع</p>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase ${
                    broadcastActive ? 'bg-red-600 text-white animate-pulse' : 'bg-gray-800 text-gray-400'
                  }`}>
                    {broadcastActive ? '● شغال لايف' : 'معطل'}
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="text-xs font-bold text-gray-300 block">نص الإعلان المنشور:</label>
                  <textarea
                    rows={3}
                    value={broadcastInput}
                    onChange={(e) => setBroadcastInput(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#090b10] border border-white/15 text-white text-xs focus:border-red-500 outline-none leading-relaxed"
                    placeholder="اكتب رسالة الإعلان العام هنا..."
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 font-bold">نوع التنبيه:</span>
                      {(['info', 'warning', 'alert'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setBroadcastType(t)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            broadcastType === t ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'
                          }`}
                        >
                          {t === 'info' ? 'ℹ️ عادي' : t === 'warning' ? '⚠️ تحذير' : '🚨 طوارئ'}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBroadcastActive(!broadcastActive)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                          broadcastActive ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-white/10 text-gray-300'
                        }`}
                      >
                        {broadcastActive ? 'إيقاف البث' : 'تفعيل البث'}
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveBroadcast}
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs shadow-lg shadow-red-600/30 cursor-pointer flex items-center gap-1.5"
                      >
                        <Send className="w-4 h-4" />
                        <span>نشر التنبيه الآن</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Maintenance Mode & Killswitches */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-white/10 shadow-xl space-y-4">
                <h4 className="font-bold text-white text-sm">أدوات التحكم الشاملة والطورائ (Emergency Controls) ⚙️</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Maintenance Mode */}
                  <div className="bg-[#090b10] p-4 rounded-xl border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-white text-xs">وضع الصيانة للموقع (Maintenance Mode) 🔒</h5>
                      <p className="text-[11px] text-gray-400 mt-0.5">إغلاق الموقع مؤقتاً وعرض شاشة الصيانة للمستخدمين</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !autoMod.maintenanceMode;
                        setAutoMod({ ...autoMod, maintenanceMode: next });
                        if (onUpdateMaintenance) onUpdateMaintenance(next, autoMod.maintenanceReason || '');
                        logAdminAction('تبديل وضع الصيانة', 'الموقع بالكامل', next ? 'تفعيل وضع الصيانة' : 'إلغاء وضع الصيانة', 'danger');
                        showNotification(next ? '🔒 تم تفعيل وضع الصيانة للموقع' : '🔓 تم فتح الموقع للجميع');
                      }}
                      className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                        autoMod.maintenanceMode ? 'bg-rose-600' : 'bg-gray-700'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${autoMod.maintenanceMode ? '-translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* Disable Video/Chat */}
                  <div className="bg-[#090b10] p-4 rounded-xl border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-white text-xs">تعطيل الدردشة النصية (Disable Chat)</h5>
                      <p className="text-[11px] text-gray-400 mt-0.5">إيقاف المحادثات النصية مؤقتاً في حال هجمات السبام</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !autoMod.chatDisabled;
                        setAutoMod({ ...autoMod, chatDisabled: next });
                        showNotification(next ? 'تم تعطيل الشات' : 'تم تفعيل الشات');
                      }}
                      className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                        autoMod.chatDisabled ? 'bg-amber-500' : 'bg-gray-700'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${autoMod.chatDisabled ? '-translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 9: SECURITY & CRYPTO VAULT ================= */}
          {activeTab === 'security' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Top Security Banner */}
              <div className="bg-gradient-to-r from-[#0d141e] via-[#101928] to-[#121622] p-5 rounded-2xl border border-emerald-500/40 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-white">الخزينة المشفرة بالكامل (AES-256 Cryptographic Vault) 🔒</h3>
                        <span className="text-[10px] bg-emerald-500 text-black px-2 py-0.5 rounded font-black font-mono">
                          ACTIVE & SECURED
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">
                        جميع بيانات ومفاتيح لوحة الإدارة مشفرة بالكامل بتقنيات التشفير العسكري (Zero-Knowledge Architecture)
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleEmergencyLockAction}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-600/30 transition-all active:scale-95"
                  >
                    <Lock className="w-4 h-4" />
                    <span>قفل الخزينة ومسح مفاتيح التشفير فوراً</span>
                  </button>
                </div>

                {/* 4 Crypto Spec Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  <div className="bg-[#090c14] p-3 rounded-xl border border-white/10">
                    <span className="text-[10px] text-gray-400 block font-mono">خوارزمية التشفير</span>
                    <span className="text-xs font-bold text-emerald-400 font-mono">AES-256-GCM (256-bit)</span>
                  </div>
                  <div className="bg-[#090c14] p-3 rounded-xl border border-white/10">
                    <span className="text-[10px] text-gray-400 block font-mono">اشتقاق المفتاح</span>
                    <span className="text-xs font-bold text-amber-400 font-mono">PBKDF2 (100,000 Iterations)</span>
                  </div>
                  <div className="bg-[#090c14] p-3 rounded-xl border border-white/10">
                    <span className="text-[10px] text-gray-400 block font-mono">بصمة التحقق</span>
                    <span className="text-xs font-bold text-blue-400 font-mono">HMAC-SHA-256 Auth Tag</span>
                  </div>
                  <div className="bg-[#090c14] p-3 rounded-xl border border-white/10">
                    <span className="text-[10px] text-gray-400 block font-mono">حماية الذاكرة</span>
                    <span className="text-xs font-bold text-purple-400 font-mono">Auto Zeroization on Exit</span>
                  </div>
                </div>
              </div>

              {/* Session Identity & Live Token */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-white/10 shadow-xl space-y-4">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-amber-400" />
                  <span>معلومات جلسة الإدارة المشفرة الحالية (Active Session Details)</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-[#090b10] p-3.5 rounded-xl border border-white/10 space-y-2">
                    <span className="text-gray-400 block text-[11px]">معرف الديسكورد المعتمد للجلسة:</span>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-amber-300 font-bold text-sm">
                        {currentDiscordId || 'dqbyon11'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                        AUTHORIZED OWNER
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#090b10] p-3.5 rounded-xl border border-white/10 space-y-2">
                    <span className="text-gray-400 block text-[11px]">رمز الجلسة المشفر (Session Token):</span>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-emerald-400 font-bold text-[11px] truncate">
                        {activeSessionToken || 'SECURE-SESSION-E2EE-ACTIVE'}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopySessionToken}
                        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-gray-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer flex-shrink-0"
                      >
                        {copiedToken ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedToken ? 'تم النسخ' : 'نسخ'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Encrypted Vault Re-synchronization */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-white/10 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-400" />
                      <span>حفظ ومزامنة قاعدة بيانات الإدارة بالتشفير الكامل (Sync Encrypted Vault)</span>
                    </h4>
                    <p className="text-xs text-gray-400 mt-1">
                      يقوم هذا الإجراء بحفظ سجلات المستخدمين والبلاغات وسجل الرقابة داخل كبسولة مشفرة بـ AES-256 في التخزين المحلي.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSyncEncryptVault}
                    disabled={isVaultSyncing}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md ${
                      isVaultSyncing
                        ? 'bg-amber-500/50 text-black cursor-wait'
                        : vaultSyncSuccess
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/30 active:scale-95'
                    }`}
                  >
                    {isVaultSyncing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>جاري التشفير والمزامنة...</span>
                      </>
                    ) : vaultSyncSuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>تم التشفير والحفظ بنجاح! 🔒</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>تشفير ومزامنة الخزينة الآن (AES-256 Vault)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Zero-Knowledge Protocol Explanations */}
              <div className="bg-[#13151f] p-5 rounded-2xl border border-white/10 shadow-xl space-y-3">
                <h4 className="font-bold text-white text-sm">مستويات الحماية والتشفير النشطة في اللوحة 🛡️</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-gray-300">
                  <div className="bg-[#090b10] p-3 rounded-xl border border-white/5 space-y-1">
                    <span className="font-bold text-amber-400 block">1. التحقق الثنائي (2FA Decryption)</span>
                    <p className="text-[11px] text-gray-400">
                      لا يمكن فتح اللوحة بمعرف الديسكورد وحده، بل يجب تقديم مفتاح التشفير الرئيسي المطابق للتوقيع الرقمي.
                    </p>
                  </div>
                  <div className="bg-[#090b10] p-3 rounded-xl border border-white/5 space-y-1">
                    <span className="font-bold text-emerald-400 block">2. درع ضد هجمات التخمين (Anti-Brute Force)</span>
                    <p className="text-[11px] text-gray-400">
                      يتم تفعيل قفل أمني فوري لمدة 3 دقائق تلقائياً في حال إدخال مفتاح تشفير غير صحيح 5 مرات متتالية.
                    </p>
                  </div>
                  <div className="bg-[#090b10] p-3 rounded-xl border border-white/5 space-y-1">
                    <span className="font-bold text-purple-400 block">3. التصفير الفوري للذاكرة (Memory Zeroing)</span>
                    <p className="text-[11px] text-gray-400">
                      عند إغلاق التبويب أو الضغط على "قفل مشفر"، يتم إتلاف مفتاح فك التشفير ورمز الجلسة تماماً من الذاكرة.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* ================= ADVANCED BAN MODAL DIALOG ================= */}
      {showBanModal && targetUserForBan && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#141722] border-2 border-rose-600/50 rounded-3xl p-5 md:p-6 shadow-2xl space-y-4 text-right">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-500">
                  <Ban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">إصدار عقوبة وباند (Issue Penalty) 🔨</h3>
                  <p className="text-xs text-gray-400">
                    تطبيق عقوبة على المستخدم: <b className="text-white">{targetUserForBan.name}</b> ({targetUserForBan.numericId})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBanModal(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: Select Penalty Level */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-200 block">1. اختر مستوى العقوبة / مدة الباند:</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BAN_LEVELS_CONFIG.map((lvl) => (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => setBanLevel(lvl.level)}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                      banLevel === lvl.level
                        ? 'bg-rose-600 text-white border-rose-400 shadow-md scale-102'
                        : 'bg-[#0b0d13] text-gray-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>{lvl.labelAr}</div>
                    <div className="text-[10px] opacity-75 font-mono">{lvl.durationLabel}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Select Ban Reason */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-200 block">2. حدد سبب العقوبة:</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BAN_REASONS_CONFIG.map((rsn) => (
                  <button
                    key={rsn.id}
                    type="button"
                    onClick={() => setBanReason(rsn.id)}
                    className={`p-2 rounded-xl border text-right font-bold text-xs transition-all cursor-pointer ${
                      banReason === rsn.id
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                        : 'bg-[#0b0d13] text-gray-300 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {rsn.labelAr}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Reason input if selected */}
            {banReason === 'custom' && (
              <input
                type="text"
                placeholder="اكتب السبب المخصص هنا..."
                value={customBanReason}
                onChange={(e) => setCustomBanReason(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#090b10] border border-white/15 text-white text-xs focus:border-rose-500 outline-none"
              />
            )}

            {/* Step 3: Evidence & Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-200 block">3. ملاحظات المشرف وتوثيق الأدلة:</label>
              <textarea
                rows={2}
                placeholder="أضف أي تفاصيل أو أرقام بلاغات لتوثيقها في سجل Audit Log..."
                value={banNotes}
                onChange={(e) => setBanNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#090b10] border border-white/15 text-white text-xs focus:border-rose-500 outline-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBanModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleApplyBan}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs cursor-pointer shadow-lg shadow-rose-600/30"
              >
                تأكيد فرض العقوبة والباند 🔨
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
