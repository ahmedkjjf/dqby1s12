import { 
  AdminUserRecord, 
  AdminReport, 
  AuditLogItem, 
  BanAppeal, 
  GlobalBroadcast, 
  AutoModSettings,
  BanLevel,
  BanReason 
} from '../types';

export const BAN_LEVELS_CONFIG: {
  level: BanLevel;
  labelAr: string;
  durationLabel: string;
  color: string;
  badgeBg: string;
}[] = [
  { level: 'warning', labelAr: 'تحذير أمني', durationLabel: 'فوري (تنبيه)', color: 'text-amber-400', badgeBg: 'bg-amber-500/20 border-amber-500/40 text-amber-300' },
  { level: 'ban_10m', labelAr: 'باند 10 دقائق', durationLabel: '10 دقائق', color: 'text-orange-400', badgeBg: 'bg-orange-500/20 border-orange-500/40 text-orange-300' },
  { level: 'ban_1h', labelAr: 'باند ساعة', durationLabel: '1 ساعة', color: 'text-rose-400', badgeBg: 'bg-rose-500/20 border-rose-500/40 text-rose-300' },
  { level: 'ban_1d', labelAr: 'باند يوم (24h)', durationLabel: '24 ساعة', color: 'text-rose-500', badgeBg: 'bg-rose-600/20 border-rose-600/40 text-rose-300' },
  { level: 'ban_1w', labelAr: 'باند أسبوع', durationLabel: '7 أيام', color: 'text-purple-400', badgeBg: 'bg-purple-500/20 border-purple-500/40 text-purple-300' },
  { level: 'ban_perm', labelAr: 'باند دائم (Blacklist)', durationLabel: 'دائم وغير محدد', color: 'text-red-500', badgeBg: 'bg-red-600/30 border-red-600/50 text-red-400 font-black' },
];

export const BAN_REASONS_CONFIG: {
  id: BanReason;
  labelAr: string;
  description: string;
  defaultSeverity: 'medium' | 'high' | 'critical';
}[] = [
  { id: 'inappropriate_content', labelAr: 'محتوى غير لائق / عري', description: 'عرض محتوى مخل بالآداب أو سلوك غير أخلاقي في الكاميرا', defaultSeverity: 'critical' },
  { id: 'harassment', labelAr: 'إزعاج / تحرش ومضايقة', description: 'توجيه تصرفات أو عبارات مزعجة ومضايقة الطرف الآخر', defaultSeverity: 'high' },
  { id: 'abusive_language', labelAr: 'سب وشتم وألفاظ بذيئة', description: 'استخدام ألفاظ نابية أو شتائم في الدردشة النصية أو الصوتية', defaultSeverity: 'medium' },
  { id: 'spam', labelAr: 'سبام وروابط إعلانية', description: 'إرسال روابط ترويجية أو تكرار رسائل مزعجة', defaultSeverity: 'medium' },
  { id: 'impersonation', labelAr: 'انتحال شخصية أو تزييف', description: 'استخدام صور وفيديوهات مسجلة للادعاء بكونه شخصاً آخر', defaultSeverity: 'high' },
  { id: 'fraud', labelAr: 'محاولة احتيال / ابتزاز', description: 'طلب مبالغ مالية، سرقة بيانات أو التهديد بالتسريب', defaultSeverity: 'critical' },
  { id: 'rules_violation', labelAr: 'مخالفة قوانين المنصة العامة', description: 'استخدام برمجيات غير مصرح بها أو تخطي أدوات الأمان', defaultSeverity: 'high' },
  { id: 'custom', labelAr: 'سبب مخصص وملاحظة إدارية', description: 'مخالفة خاصة يدونها المشرف يدوياً في السجل', defaultSeverity: 'medium' },
];

export const INITIAL_ADMIN_USERS: AdminUserRecord[] = [];

export const INITIAL_ADMIN_REPORTS: AdminReport[] = [];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [];

export const INITIAL_BAN_APPEALS: BanAppeal[] = [];

export const INITIAL_BROADCAST: GlobalBroadcast = {
  id: '',
  message: '',
  author: 'Owner',
  active: false,
  timestamp: '',
  type: 'info'
};

export const INITIAL_AUTOMOD_SETTINGS: AutoModSettings = {
  autoWarnThreshold: 3,
  autoReviewThreshold: 5,
  autoTimeoutThreshold: 8,
  antiSpamRateLimit: 10,
  blacklistWords: ['تهكير', 'احتيال', 'سبام', 'اختراق', 'سكس', 'اباحي'],
  autoBlockNudity: true,
  maintenanceMode: false,
  maintenanceReason: 'جاري تحديث خوادم الاتصال وتحسين الحماية والأداء. سنعود خلال دقائق!',
  chatDisabled: false,
  videoDisabled: false
};
