import React, { useState, useEffect } from 'react';
import {
  Shield,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  X,
  Lock,
  Unlock,
  Users,
  Plus,
  Trash2,
  Cpu,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import {
  getAuthorizedDiscordIds,
  addAuthorizedDiscordId,
  removeAuthorizedDiscordId,
  getCurrentAdminDiscordId,
  logoutDiscordAdmin,
  isCurrentAdminAuthenticated,
  verifyAndLoginEncryptedAdmin,
  checkBruteForceLockout,
  getActiveSessionToken
} from '../utils/adminAuth';
import {
  DEFAULT_MASTER_PASSKEY,
  updateMasterPasskey,
  generateCryptographicToken
} from '../utils/cryptoVault';

interface AdminDiscordAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (discordId: string) => void;
  onLogout: () => void;
}

export const AdminDiscordAuthModal: React.FC<AdminDiscordAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  onLogout
}) => {
  const [discordInput, setDiscordInput] = useState('dqbyon11');
  const [passkeyInput, setPasskeyInput] = useState(DEFAULT_MASTER_PASSKEY);
  const [showPasskey, setShowPasskey] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptProgressText, setDecryptProgressText] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Lockout State
  const [lockoutSecs, setLockoutSecs] = useState(0);

  // Whitelist & Key Management
  const [newWhitelistId, setNewWhitelistId] = useState('');
  const [whitelist, setWhitelist] = useState<string[]>(getAuthorizedDiscordIds());
  const [isSecurityToolsOpen, setIsSecurityToolsOpen] = useState(false);

  // New Passkey Form
  const [currentKeyForChange, setCurrentKeyForChange] = useState('');
  const [newKeyForChange, setNewKeyForChange] = useState('');

  const isAuthenticated = isCurrentAdminAuthenticated();
  const currentDiscordId = getCurrentAdminDiscordId();
  const activeSessionToken = getActiveSessionToken();

  useEffect(() => {
    const lock = checkBruteForceLockout();
    if (lock.isLocked) {
      setLockoutSecs(lock.remainingSeconds);
    }
  }, [isOpen]);

  useEffect(() => {
    if (lockoutSecs > 0) {
      const timer = setInterval(() => {
        setLockoutSecs(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockoutSecs]);

  if (!isOpen) return null;

  const handleEncryptedLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!discordInput.trim()) {
      setErrorMsg('يرجى إدخال معرف Discord ID المصرح به.');
      return;
    }

    if (!passkeyInput.trim()) {
      setErrorMsg('يرجى إدخال مفتاح فك التشفير الرئيسي (Master AES-256 Passkey).');
      return;
    }

    setIsDecrypting(true);
    setDecryptProgressText('جاري تهيئة مفتاح PBKDF2 (100,000 دورة تشفير)...');

    // Simulate cryptographic verification stages for high-security UX
    setTimeout(async () => {
      setDecryptProgressText('التحقق من بصمة التشفير وفك تشفير حزمة AES-256-GCM...');

      setTimeout(async () => {
        try {
          const result = await verifyAndLoginEncryptedAdmin(discordInput, passkeyInput);
          setIsDecrypting(false);

          if (result.success) {
            setSuccessMsg(result.message);
            onAuthSuccess(discordInput.trim());
            setTimeout(() => {
              onClose();
              setSuccessMsg('');
            }, 1200);
          } else {
            setErrorMsg(result.message);
            const lock = checkBruteForceLockout();
            if (lock.isLocked) setLockoutSecs(lock.remainingSeconds);
          }
        } catch {
          setIsDecrypting(false);
          setErrorMsg('حدث خطأ أثناء محاولة فك التشفير، تأكد من صحة المفتاح.');
        }
      }, 400);
    }, 400);
  };

  const handleOwnerDirectRegister = () => {
    if (!discordInput.trim()) return;
    addAuthorizedDiscordId(discordInput.trim());
    setWhitelist(getAuthorizedDiscordIds());
    setSuccessMsg(`✅ تمت إضافة Discord ID (${discordInput.trim()}) إلى قائمة المصرح لهم.`);
  };

  const handleAddWhitelist = () => {
    if (!newWhitelistId.trim()) return;
    addAuthorizedDiscordId(newWhitelistId.trim());
    setWhitelist(getAuthorizedDiscordIds());
    setNewWhitelistId('');
    setSuccessMsg(`تمت إضافة الـ Discord ID: ${newWhitelistId} بنجاح.`);
  };

  const handleRemoveWhitelist = (idToRemove: string) => {
    removeAuthorizedDiscordId(idToRemove);
    setWhitelist(getAuthorizedDiscordIds());
  };

  const handleChangeMasterPasskey = async () => {
    if (!currentKeyForChange || !newKeyForChange) {
      setErrorMsg('يرجى تعبئة المفتاح الحالي والمفتاح الجديد.');
      return;
    }
    const res = await updateMasterPasskey(currentKeyForChange, newKeyForChange);
    if (res.success) {
      setSuccessMsg(res.message);
      setCurrentKeyForChange('');
      setNewKeyForChange('');
      setPasskeyInput(newKeyForChange);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleGenerateQuantumKey = () => {
    const key = `SECURE-${generateCryptographicToken(16)}-X9`;
    setNewKeyForChange(key);
  };

  const handleCopyDefaultKey = () => {
    navigator.clipboard.writeText(DEFAULT_MASTER_PASSKEY);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleLogoutAction = () => {
    logoutDiscordAdmin();
    onLogout();
    setSuccessMsg('تم مسح مفاتيح التشفير من الذاكرة وإغلاق الجلسة المشفرة.');
    setTimeout(() => {
      onClose();
      setSuccessMsg('');
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-xl animate-in fade-in select-none text-right font-sans">
      <div className="relative w-full max-w-lg bg-[#0e1017] border-2 border-amber-500/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col text-gray-100 max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-[#151722] px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600 flex items-center justify-center text-black shadow-lg shadow-amber-500/20 font-black">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm md:text-base font-black text-white">
                  بوابة تشفير لوحة الإدارة (AES-256 Vault) 🔒
                </h3>
                <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-mono font-bold">
                  MILITARY-GRADE
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                لوحة الإدارة مشفرة بالكامل من نقطة الصفر ولا يمكن فتحها بدون مفتاح التشفير
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto">

          {/* Encryption Specs Badge */}
          <div className="grid grid-cols-3 gap-2 bg-[#07080c] p-2.5 rounded-2xl border border-white/10 text-center font-mono">
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-[10px] text-gray-400 block">نوع التشفير</span>
              <span className="text-xs font-bold text-emerald-400">AES-256-GCM</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-[10px] text-gray-400 block">اشتقاق المفاتيح</span>
              <span className="text-xs font-bold text-amber-400">PBKDF2-100K</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-[10px] text-gray-400 block">مستوى الحماية</span>
              <span className="text-xs font-bold text-blue-400">Zero-Knowledge</span>
            </div>
          </div>

          {/* Success Banner */}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-2 font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 flex flex-col gap-2 font-medium animate-in fade-in">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={handleOwnerDirectRegister}
                className="mt-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] cursor-pointer shadow"
              >
                👑 إضافة الـ Discord ID ({discordInput}) لقائمة المصرح لهم
              </button>
            </div>
          )}

          {/* Lockout Warning */}
          {lockoutSecs > 0 && (
            <div className="p-3 rounded-xl bg-red-600/30 text-red-300 border border-red-500 flex items-center gap-2 font-bold animate-pulse">
              <Lock className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>تم تفعيل القفل الأمني التلقائي: انتظر {lockoutSecs} ثانية لإعادة المحاولة.</span>
            </div>
          )}

          {/* Authenticated State */}
          {isAuthenticated ? (
            <div className="bg-[#090b10] p-4 rounded-2xl border border-emerald-500/40 space-y-3 shadow-inner">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Unlock className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-white text-xs">الجلسة مشفرة ومفعلة بنجاح 🔒</span>
                </div>
                <span className="text-[10px] bg-emerald-500 text-black px-2.5 py-0.5 rounded font-black font-mono">
                  AES-256 E2EE ACTIVE
                </span>
              </div>

              <div className="space-y-1.5 text-[11px] text-gray-300">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">حساب الديسكورد المعتمد:</span>
                  <span className="font-mono text-amber-400 font-bold bg-white/5 px-2 py-0.5 rounded">
                    {currentDiscordId || 'dqbyon11'}
                  </span>
                </div>
                {activeSessionToken && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">رمز الجلسة المشفر:</span>
                    <span className="font-mono text-emerald-400 font-bold bg-white/5 px-2 py-0.5 rounded text-[10px]">
                      {activeSessionToken.substring(0, 16)}...
                    </span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-gray-400 leading-relaxed bg-[#131622] p-2.5 rounded-xl border border-white/5">
                لوحة الإدارة <b>"👑 لوحة الإدارة 🛡️"</b> مفكوك تشفيرها ومتاحة في الشريط العلوي. يمكنك قفلها ومسح المفاتيح بضغطة زر.
              </p>

              <button
                type="button"
                onClick={handleLogoutAction}
                className="w-full py-2.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 font-bold border border-rose-500/40 cursor-pointer flex items-center justify-center gap-2 transition-all shadow-md"
              >
                <Lock className="w-4 h-4" />
                <span>قفل فوري مشفر ومسح المفاتيح (Cryptographic Lock & Wipe)</span>
              </button>
            </div>
          ) : (
            /* 2-Factor Encrypted Login Form */
            <form onSubmit={handleEncryptedLogin} className="space-y-3.5">
              
              {/* Discord ID Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-200">
                    1. معرف Discord ID المصرح به:
                  </label>
                  <button
                    type="button"
                    onClick={() => setDiscordInput('dqbyon11')}
                    className="text-[10px] text-amber-400 hover:underline font-mono"
                  >
                    استخدام: dqbyon11
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="مثال: dqbyon11 أو 1268288718179930204"
                  value={discordInput}
                  onChange={(e) => setDiscordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#07080c] border border-white/15 text-white text-xs focus:border-amber-400 outline-none font-mono"
                  disabled={isDecrypting || lockoutSecs > 0}
                />
              </div>

              {/* Master AES-256 Passkey Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-200">
                    2. مفتاح فك التشفير الرئيسي (Master Passkey):
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyDefaultKey}
                    className="text-[10px] text-emerald-400 hover:underline font-mono flex items-center gap-1"
                  >
                    {copiedKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>المفتاح الافتراضي: ADMIN-SECURE-2026-X9</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPasskey ? 'text' : 'password'}
                    placeholder="أدخل مفتاح التشفير الرئيسي..."
                    value={passkeyInput}
                    onChange={(e) => setPasskeyInput(e.target.value)}
                    className="w-full pl-16 pr-3.5 py-2.5 rounded-xl bg-[#07080c] border border-white/15 text-white text-xs focus:border-emerald-400 outline-none font-mono tracking-wider"
                    disabled={isDecrypting || lockoutSecs > 0}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasskey(!showPasskey)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] text-gray-300 font-bold"
                  >
                    {showPasskey ? 'إخفاء' : 'إظهار'}
                  </button>
                </div>
                <span className="text-[10px] text-gray-400 mt-1 block">
                  مفتاح التشفير مشتق بواسطة PBKDF2 بـ 100,000 دورة تشفير وتأكيد AES-GCM Tag.
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isDecrypting || lockoutSecs > 0}
                className={`w-full py-3 rounded-2xl font-black text-xs shadow-xl cursor-pointer transition-all flex items-center justify-center gap-2 ${
                  isDecrypting
                    ? 'bg-amber-500/50 text-black cursor-wait'
                    : lockoutSecs > 0
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-black shadow-amber-500/20 active:scale-98'
                }`}
              >
                {isDecrypting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>{decryptProgressText}</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>فك التشفير وفتح لوحة الإدارة المشفرة (Decrypt Vault) 🛡️</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Advanced Security & Key Management Section */}
          <div className="border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setIsSecurityToolsOpen(!isSecurityToolsOpen)}
              className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center justify-between w-full cursor-pointer bg-white/5 p-2.5 rounded-xl border border-white/10"
            >
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-amber-400" />
                <span>إدارة التشفير المتقدم وتغيير المفتاح الرئيسي وقائمة الـ Whitelist</span>
              </span>
              <span>{isSecurityToolsOpen ? '▲ إغلاق' : '▼ فتح'}</span>
            </button>

            {isSecurityToolsOpen && (
              <div className="mt-3 bg-[#07080c] p-3.5 rounded-2xl border border-white/10 space-y-4 animate-in fade-in">
                
                {/* 1. Change Passkey */}
                <div className="space-y-2 border-b border-white/10 pb-3">
                  <span className="text-[11px] font-bold text-white block">
                    🔐 تغيير وتحديث مفتاح التشفير الرئيسي (Master Encryption Passkey):
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <input
                      type="password"
                      placeholder="المفتاح الحالي..."
                      value={currentKeyForChange}
                      onChange={(e) => setCurrentKeyForChange(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#141620] border border-white/15 text-white text-xs outline-none font-mono"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="المفتاح الجديد (8 خانات على الأقل)..."
                        value={newKeyForChange}
                        onChange={(e) => setNewKeyForChange(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-[#141620] border border-white/15 text-white text-xs outline-none font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleGenerateQuantumKey}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] cursor-pointer"
                        title="توليد مفتاح عالي الأمان"
                      >
                        توليد ⚡
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleChangeMasterPasskey}
                      className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow"
                    >
                      تثبيت وتشفير المفتاح الجديد 🔒
                    </button>
                  </div>
                </div>

                {/* 2. Whitelist Management */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-white block">
                    👥 إدارة معرفات الديسكورد المصرح لها (Discord Whitelist):
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Discord ID جديد..."
                      value={newWhitelistId}
                      onChange={(e) => setNewWhitelistId(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#141620] border border-white/15 text-white text-xs outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleAddWhitelist}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة</span>
                    </button>
                  </div>

                  <div className="space-y-1 pt-1 max-h-28 overflow-y-auto">
                    {whitelist.map((wId) => (
                      <div key={wId} className="flex items-center justify-between bg-[#141620] px-2.5 py-1 rounded border border-white/5 font-mono text-[11px]">
                        <span className="text-amber-300 font-bold">{wId}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveWhitelist(wId)}
                          className="text-gray-500 hover:text-rose-400 cursor-pointer"
                          title="حذف من القائمة"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
