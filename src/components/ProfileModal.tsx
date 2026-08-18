import React, { useState, useRef } from 'react';
import { X, Check, User, Upload, Image as ImageIcon, Sparkles, Camera } from 'lucide-react';
import { UserProfile, Gender } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
}

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [bio, setBio] = useState(userProfile.bio || '');
  const [gender, setGender] = useState<Gender>(userProfile.gender || 'male');
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onUpdateProfile({ name, bio, gender, avatar });
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in select-none">
      <div className="relative w-full max-w-md bg-[#161820] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col text-gray-100">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#1b1e28]">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-[#22c55e]" />
            <span>الملف الشخصي وصورة الحساب</span>
          </h3>
          <button
            id="btn-close-profile"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          
          {/* Avatar Preview & Upload Area */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              <img
                src={avatar}
                alt={name}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-[#22c55e] shadow-xl"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-2xl flex flex-col items-center justify-center text-white text-[11px] font-bold transition-opacity cursor-pointer"
              >
                <Camera className="w-5 h-5 mb-0.5 text-[#22c55e]" />
                <span>تغيير</span>
              </button>
            </div>
            
            {/* Hidden Native File Input for Mobile Gallery & Computer */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {/* Direct Upload Button from Phone/Device */}
            <button
              type="button"
              id="btn-upload-avatar-device"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#4ade80] border border-[#22c55e]/40 text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>📱 اختيار صورة من الهاتف / الاستوديو</span>
            </button>

            {/* Preset Avatars Selection */}
            <div className="flex flex-col items-center gap-1.5 w-full pt-1">
              <span className="text-[11px] text-gray-400 font-medium">أو اختر من الصور الجاهزة:</span>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {AVATAR_OPTIONS.map((imgUrl, i) => (
                  <button
                    key={i}
                    onClick={() => setAvatar(imgUrl)}
                    className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      avatar === imgUrl ? 'border-[#22c55e] scale-110 shadow-md ring-2 ring-[#22c55e]/30' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt="Avatar option" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            
            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                الاسم المستعار (Name)
              </label>
              <input
                id="input-profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك..."
                className="w-full bg-[#0e0f13] text-white text-sm px-4 py-2.5 rounded-xl border border-white/10 focus:border-[#22c55e] focus:outline-none transition-all"
              />
            </div>

            {/* Gender Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                الجنس (Gender)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    gender === 'male'
                      ? 'bg-[#22c55e]/20 border-[#22c55e] text-[#4ade80]'
                      : 'bg-[#0e0f13] border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  <span>👦 ذكر (Boy)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    gender === 'female'
                      ? 'bg-[#f15a24]/20 border-[#f15a24] text-[#ff7a45]'
                      : 'bg-[#0e0f13] border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  <span>👧 أنثى (Girl)</span>
                </button>
              </div>
            </div>

            {/* Status / Bio */}
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">
                الحالة أو النبذة (Status / Bio)
              </label>
              <input
                id="input-profile-bio"
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="مرحباً، أبحث عن محادثات ممتعة..."
                className="w-full bg-[#0e0f13] text-gray-200 text-xs px-4 py-2.5 rounded-xl border border-white/10 focus:border-[#22c55e] focus:outline-none transition-all"
              />
            </div>

          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-3">
            <button
              id="btn-save-profile"
              onClick={handleSave}
              className="flex-1 py-3 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تم الحفظ بنجاح!</span>
                </>
              ) : (
                <span>حفظ التعديلات</span>
              )}
            </button>
            <button
              onClick={onClose}
              className="py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold text-sm border border-white/10 transition-all cursor-pointer"
            >
              إلغاء
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
