import { CountryInfo } from '../types';

export const COUNTRIES: CountryInfo[] = [
  { code: 'ALL', nameAr: 'جميع البلدان (عالمي)', nameEn: 'Worldwide', flag: '🌍', region: 'global', activeUsers: 148920, lat: 20, lng: 0 },
  
  // Arab Countries
  { code: 'SA', nameAr: 'المملكة العربية السعودية', nameEn: 'Saudi Arabia', flag: '🇸🇦', region: 'arab', activeUsers: 34210, lat: 23.8859, lng: 45.0792 },
  { code: 'AE', nameAr: 'الإمارات العربية المتحدة', nameEn: 'UAE', flag: '🇦🇪', region: 'arab', activeUsers: 18450, lat: 23.4241, lng: 53.8478 },
  { code: 'EG', nameAr: 'جمهورية مصر العربية', nameEn: 'Egypt', flag: '🇪🇬', region: 'arab', activeUsers: 28900, lat: 26.8206, lng: 30.8025 },
  { code: 'KW', nameAr: 'دولة الكويت', nameEn: 'Kuwait', flag: '🇰🇼', region: 'arab', activeUsers: 9240, lat: 29.3117, lng: 47.4818 },
  { code: 'QA', nameAr: 'دولة قطر', nameEn: 'Qatar', flag: '🇶🇦', region: 'arab', activeUsers: 6810, lat: 25.3548, lng: 51.1839 },
  { code: 'BH', nameAr: 'مملكة البحرين', nameEn: 'Bahrain', flag: '🇧🇭', region: 'arab', activeUsers: 4530, lat: 26.0667, lng: 50.5577 },
  { code: 'OM', nameAr: 'سلطنة عمان', nameEn: 'Oman', flag: '🇴🇲', region: 'arab', activeUsers: 5620, lat: 21.4735, lng: 55.9754 },
  { code: 'MA', nameAr: 'المملكة المغربية', nameEn: 'Morocco', flag: '🇲🇦', region: 'arab', activeUsers: 16780, lat: 31.7917, lng: -7.0926 },
  { code: 'DZ', nameAr: 'الجمهورية الجزائرية', nameEn: 'Algeria', flag: '🇩🇿', region: 'arab', activeUsers: 14200, lat: 28.0339, lng: 1.6596 },
  { code: 'IQ', nameAr: 'جمهورية العراق', nameEn: 'Iraq', flag: '🇮🇶', region: 'arab', activeUsers: 12890, lat: 33.2232, lng: 43.6793 },
  { code: 'JO', nameAr: 'المملكة الأردنية الهاشمية', nameEn: 'Jordan', flag: '🇯🇴', region: 'arab', activeUsers: 8120, lat: 30.5852, lng: 36.2384 },
  { code: 'TN', nameAr: 'الجمهورية التونسية', nameEn: 'Tunisia', flag: '🇹🇳', region: 'arab', activeUsers: 7450, lat: 33.8869, lng: 9.5375 },
  { code: 'LB', nameAr: 'الجمهورية اللبنانية', nameEn: 'Lebanon', flag: '🇱🇧', region: 'arab', activeUsers: 4980, lat: 33.8547, lng: 35.8623 },

  // Global Countries
  { code: 'US', nameAr: 'الولايات المتحدة', nameEn: 'United States', flag: '🇺🇸', region: 'americas', activeUsers: 42150, lat: 37.0902, lng: -95.7129 },
  { code: 'GB', nameAr: 'المملكة المتحدة', nameEn: 'United Kingdom', flag: '🇬🇧', region: 'europe', activeUsers: 19800, lat: 55.3781, lng: -3.4360 },
  { code: 'DE', nameAr: 'ألمانيا', nameEn: 'Germany', flag: '🇩🇪', region: 'europe', activeUsers: 15600, lat: 51.1657, lng: 10.4515 },
  { code: 'FR', nameAr: 'فرنسا', nameEn: 'France', flag: '🇫🇷', region: 'europe', activeUsers: 14300, lat: 46.2276, lng: 2.2137 },
  { code: 'TR', nameAr: 'تركيا', nameEn: 'Turkey', flag: '🇹🇷', region: 'europe', activeUsers: 22100, lat: 38.9637, lng: 35.2433 },
  { code: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', flag: '🇪🇸', region: 'europe', activeUsers: 11400, lat: 40.4637, lng: -3.7492 },
  { code: 'IT', nameAr: 'إيطاليا', nameEn: 'Italy', flag: '🇮🇹', region: 'europe', activeUsers: 10900, lat: 41.8719, lng: 12.5674 },
  { code: 'JP', nameAr: 'اليابان', nameEn: 'Japan', flag: '🇯🇵', region: 'asia', activeUsers: 16500, lat: 36.2048, lng: 138.2529 },
  { code: 'KR', nameAr: 'كوريا الجنوبية', nameEn: 'South Korea', flag: '🇰🇷', region: 'asia', activeUsers: 12300, lat: 35.9078, lng: 127.7669 },
  { code: 'BR', nameAr: 'البرازيل', nameEn: 'Brazil', flag: '🇧🇷', region: 'americas', activeUsers: 18700, lat: -14.2350, lng: -51.9253 },
  { code: 'CA', nameAr: 'كندا', nameEn: 'Canada', flag: '🇨🇦', region: 'americas', activeUsers: 9800, lat: 56.1304, lng: -106.3468 },
  { code: 'AU', nameAr: 'أستراليا', nameEn: 'Australia', flag: '🇦🇺', region: 'asia', activeUsers: 7900, lat: -25.2744, lng: 133.7751 },
];
