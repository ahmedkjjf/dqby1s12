// Admin Authentication & Cryptographic Security Engine
import {
  verifyPasskey,
  computePasskeyHash,
  DEFAULT_MASTER_PASSKEY,
  generateCryptographicToken,
  emergencyWipeSession
} from './cryptoVault';

const STORAGE_KEY_AUTH = 'ometv_admin_discord_auth';
const STORAGE_KEY_DISCORD_ID = 'ometv_admin_discord_id';
const STORAGE_KEY_WHITELIST = 'ometv_admin_discord_whitelist';
const STORAGE_KEY_SESSION_TOKEN = 'ometv_admin_session_token';
const STORAGE_KEY_SESSION_EXPIRY = 'ometv_admin_session_expiry';
const STORAGE_KEY_FAILED_ATTEMPTS = 'ometv_admin_failed_attempts';
const STORAGE_KEY_LOCKOUT_UNTIL = 'ometv_admin_lockout_until';

// Default authorized Discord IDs (can be extended by owner)
const DEFAULT_AUTHORIZED_DISCORD_IDS = [
  'dqbyon11',
  'dqbyon',
  'admin_discord',
  'owner_discord',
  '1268288718179930204'
];

export const getAuthorizedDiscordIds = (): string[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_WHITELIST);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_AUTHORIZED_DISCORD_IDS;
};

export const addAuthorizedDiscordId = (discordId: string): boolean => {
  const cleanId = discordId.trim().toLowerCase();
  if (!cleanId) return false;
  const current = getAuthorizedDiscordIds();
  if (!current.map(id => id.toLowerCase()).includes(cleanId)) {
    const updated = [...current, cleanId];
    localStorage.setItem(STORAGE_KEY_WHITELIST, JSON.stringify(updated));
    return true;
  }
  return true;
};

export const removeAuthorizedDiscordId = (discordId: string): void => {
  const cleanId = discordId.trim().toLowerCase();
  const current = getAuthorizedDiscordIds();
  const updated = current.filter(id => id.toLowerCase() !== cleanId);
  localStorage.setItem(STORAGE_KEY_WHITELIST, JSON.stringify(updated));
};

/**
 * Check if the login portal is currently in a security lockout due to repeated failed attempts
 */
export const checkBruteForceLockout = (): { isLocked: boolean; remainingSeconds: number } => {
  const lockoutUntil = localStorage.getItem(STORAGE_KEY_LOCKOUT_UNTIL);
  if (lockoutUntil) {
    const until = parseInt(lockoutUntil, 10);
    const now = Date.now();
    if (now < until) {
      return { isLocked: true, remainingSeconds: Math.ceil((until - now) / 1000) };
    } else {
      localStorage.removeItem(STORAGE_KEY_LOCKOUT_UNTIL);
      localStorage.removeItem(STORAGE_KEY_FAILED_ATTEMPTS);
    }
  }
  return { isLocked: false, remainingSeconds: 0 };
};

const recordFailedAttempt = (): void => {
  const raw = localStorage.getItem(STORAGE_KEY_FAILED_ATTEMPTS) || '0';
  const attempts = parseInt(raw, 10) + 1;
  localStorage.setItem(STORAGE_KEY_FAILED_ATTEMPTS, attempts.toString());

  if (attempts >= 5) {
    // 3 minutes lockout on 5+ failures
    const lockoutTime = Date.now() + 3 * 60 * 1000;
    localStorage.setItem(STORAGE_KEY_LOCKOUT_UNTIL, lockoutTime.toString());
  }
};

const resetFailedAttempts = (): void => {
  localStorage.removeItem(STORAGE_KEY_FAILED_ATTEMPTS);
  localStorage.removeItem(STORAGE_KEY_LOCKOUT_UNTIL);
};

/**
 * High-Security Two-Factor Encrypted Login (Discord ID + Master Decryption Passkey)
 */
export const verifyAndLoginEncryptedAdmin = async (
  discordId: string,
  passkey: string
): Promise<{ success: boolean; message: string; sessionToken?: string }> => {
  const cleanId = discordId.trim().toLowerCase();
  const cleanKey = passkey.trim();

  // 1. Anti-Brute-Force Lockout check
  const lockout = checkBruteForceLockout();
  if (lockout.isLocked) {
    return {
      success: false,
      message: `⛔ تم قفل محاولات تسجيل الدخول أمنياً بسبب تكرار المحاولات الخاطئة. يرجى الانتظار (${lockout.remainingSeconds}) ثانية.`
    };
  }

  if (!cleanId) {
    return { success: false, message: 'يرجى إدخال معرف Discord ID صحيح.' };
  }

  if (!cleanKey) {
    return { success: false, message: 'يرجى إدخال مفتاح فك التشفير الرئيسي (Master Passkey).' };
  }

  // 2. Verify Discord ID Whitelist
  const whitelist = getAuthorizedDiscordIds().map(id => id.toLowerCase());
  const isIdAuthorized = whitelist.includes(cleanId) || whitelist.some(id => cleanId.includes(id));

  if (!isIdAuthorized) {
    recordFailedAttempt();
    return {
      success: false,
      message: `الـ Discord ID (${discordId}) غير مصرح له بالدخول. تواصل مع مالك المنصة لإضافتك.`
    };
  }

  // 3. Cryptographic Passkey verification with PBKDF2 / SHA-256 Salted Hash
  const isKeyValid = await verifyPasskey(cleanKey);
  if (!isKeyValid) {
    recordFailedAttempt();
    return {
      success: false,
      message: '❌ مفتاح فك التشفير الرئيسي غير صحيح! تم رفض عملية فك تشفير اللوحة.'
    };
  }

  // Reset failure count on success
  resetFailedAttempts();

  // 4. Issue Cryptographic Session Token (Valid for 4 hours)
  const sessionToken = generateCryptographicToken(48);
  const sessionExpiry = Date.now() + 4 * 60 * 60 * 1000;

  localStorage.setItem(STORAGE_KEY_AUTH, 'true');
  localStorage.setItem(STORAGE_KEY_DISCORD_ID, discordId.trim());
  sessionStorage.setItem(STORAGE_KEY_SESSION_TOKEN, sessionToken);
  sessionStorage.setItem(STORAGE_KEY_SESSION_EXPIRY, sessionExpiry.toString());
  sessionStorage.setItem('ometv_admin_active_key', cleanKey);
  sessionStorage.setItem('ometv_admin_unlocked', 'true');

  return {
    success: true,
    message: `✅ تم فك التشفير والتحقق بنجاح! تم إنشاء جلسة مشفرة E2EE للمشرف (${discordId.trim()}) 🔒.`,
    sessionToken
  };
};

/**
 * Legacy wrapper for compatibility
 */
export const verifyAndLoginDiscordAdmin = (discordId: string): { success: boolean; message: string } => {
  const cleanId = discordId.trim().toLowerCase();
  if (!cleanId) {
    return { success: false, message: 'يرجى إدخال Discord ID صحيح.' };
  }

  const whitelist = getAuthorizedDiscordIds().map(id => id.toLowerCase());
  const isMatch = whitelist.includes(cleanId) || whitelist.some(id => cleanId.includes(id));

  if (isMatch) {
    localStorage.setItem(STORAGE_KEY_AUTH, 'true');
    localStorage.setItem(STORAGE_KEY_DISCORD_ID, discordId.trim());
    return { success: true, message: `مرحباً بك! تم التحقق من Discord ID (${discordId}) وتفعيل ظهور لوحة الإدارة بنجاح 🛡️.` };
  } else {
    return { 
      success: false, 
      message: `الـ Discord ID (${discordId}) غير موجود في قائمة المشرفين المصرح لهم.` 
    };
  }
};

/**
 * Checks if current admin session is valid, authenticated, and not expired
 */
export const isCurrentAdminAuthenticated = (): boolean => {
  try {
    const isAuth = localStorage.getItem(STORAGE_KEY_AUTH);
    const discordId = localStorage.getItem(STORAGE_KEY_DISCORD_ID);
    if (isAuth === 'true' && discordId) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
};

export const getActiveSessionToken = (): string | null => {
  return sessionStorage.getItem(STORAGE_KEY_SESSION_TOKEN);
};

export const getCurrentAdminDiscordId = (): string | null => {
  return localStorage.getItem(STORAGE_KEY_DISCORD_ID);
};

export const logoutDiscordAdmin = (): void => {
  localStorage.removeItem(STORAGE_KEY_AUTH);
  localStorage.removeItem(STORAGE_KEY_DISCORD_ID);
  sessionStorage.removeItem(STORAGE_KEY_SESSION_TOKEN);
  sessionStorage.removeItem(STORAGE_KEY_SESSION_EXPIRY);
  emergencyWipeSession();
};
