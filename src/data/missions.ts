import { DailyMission, Badge, LiveEvent } from '../types';

export const INITIAL_MISSIONS: DailyMission[] = [
  {
    id: 'm1',
    titleAr: 'تواصل مع 3 أشخاص جدد',
    titleEn: 'Connect with 3 new people',
    descriptionAr: 'ابدأ محادثات فيديو وتحدث مع مستخدمين من حول العالم',
    rewardXp: 150,
    progress: 0,
    target: 3,
    completed: false,
    icon: '🗣️'
  },
  {
    id: 'm2',
    titleAr: 'اكتشف شخصاً من دولة عربية أخرى',
    titleEn: 'Meet someone from another Arab country',
    descriptionAr: 'تواصل مع شخص من دولة لم تقابل أحداً منها اليوم',
    rewardXp: 200,
    progress: 0,
    target: 1,
    completed: false,
    icon: '🌍'
  },
  {
    id: 'm3',
    titleAr: 'أرسل هدية أو تفاعل لطيف',
    titleEn: 'Send a gift or friendly reaction',
    descriptionAr: 'انشر الإيجابية بإرسال وردة أو تاج لصديق في المحادثة',
    rewardXp: 100,
    progress: 0,
    target: 1,
    completed: false,
    icon: '🎁'
  },
  {
    id: 'm4',
    titleAr: 'العب تحدي أو لعبة صغيرة في المكالمة',
    titleEn: 'Play a mini-game in call',
    descriptionAr: 'اختبر ذكاءك وسرعتك في التريفيا أو لعبة ردة الفعل',
    rewardXp: 250,
    progress: 0,
    target: 1,
    completed: false,
    icon: '🎮'
  }
];

export const DAILY_MISSIONS_INITIAL = INITIAL_MISSIONS;

export const ALL_BADGES: Badge[] = [
  {
    id: 'b1',
    title: 'مستكشف العالم 🌍',
    icon: '🌍',
    description: 'قابلت مستخدمين من أكثر من 15 دولة مختلفة',
    unlocked: true,
    rarity: 'rare'
  },
  {
    id: 'b2',
    title: 'سفير الود ❤️',
    icon: '❤️',
    description: 'حصلت على تقييمات إيجابية بنسبة 95%+',
    unlocked: true,
    rarity: 'rare'
  },
  {
    id: 'b3',
    title: 'لاعب محترف 🎮',
    icon: '🎮',
    description: 'فزت بأكثر من 10 تحديات وألعاب داخل المكالمة',
    unlocked: true,
    rarity: 'epic'
  },
  {
    id: 'b4',
    title: 'متحدث لبق 🌟',
    icon: '🌟',
    description: 'استخدمت كاسر الصمت الذكي لفتح حوارات شيقة',
    unlocked: true,
    rarity: 'common'
  },
  {
    id: 'b5',
    title: 'عضوية VIP الملكية 👑',
    icon: '👑',
    description: 'تتمتع بمزايا الفلترة الحصرية والإطار الذهبي',
    unlocked: false,
    rarity: 'legendary'
  },
  {
    id: 'b6',
    title: 'حساب موثوق ومحمي 🛡️',
    icon: '🛡️',
    description: 'درجة أمان عالية وسلوك محترم 100%',
    unlocked: true,
    rarity: 'rare'
  }
];

export const LIVE_EVENTS: LiveEvent[] = [
  {
    id: 'ev-gamer',
    titleAr: 'ليلة عشاق الألعاب (Gamer Night 🎮)',
    titleEn: 'Gamer Night',
    category: 'Gaming',
    banner: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    participants: 12450,
    badge: '🎮 بطولات وسوالف ألعاب',
    timeRemaining: 'متبقي 3 ساعات',
    descriptionAr: 'غرف تفاعلية تجمع لاعبي ببجي، فالورانت، فيفا، وروكستار لمناقشة أحدث البطولات'
  },
  {
    id: 'ev-arabic',
    titleAr: 'المجلس العربي العالمي 🇸🇦🇦🇪🇪🇬',
    titleEn: 'Arabic Lounge',
    category: 'Social',
    banner: 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)',
    participants: 28900,
    badge: '☕ سوالف وهلا وغلا',
    timeRemaining: 'مباشر الآن',
    descriptionAr: 'لقاءات عفوية وأحاديث حول الثقافات العربية، الشعر، والطبخات الشعبية'
  },
  {
    id: 'ev-travel',
    titleAr: 'رحالة حول الكوكب (Travel Night ✈️)',
    titleEn: 'Travel Night',
    category: 'Travel',
    banner: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%)',
    participants: 8700,
    badge: '🗺️ استكشاف وتجارب سفر',
    timeRemaining: 'متبقي 5 ساعات',
    descriptionAr: 'تحدث مع رحالة من مختلف قارات العالم واكتشف نصائح السفر وأجمل الوجهات'
  }
];
