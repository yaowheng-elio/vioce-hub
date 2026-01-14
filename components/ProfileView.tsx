
import React, { useState, useEffect, useRef } from 'react';
import { DeviceStatus, RecordItem, Badge, BadgeLevel, BadgeCategory } from '../types';
import { MOCK_BADGES } from '../constants';
import RecordDetailView from './RecordDetailView';
import { 
  Users, ChevronRight, Mic2, Fingerprint, CheckCircle2, X, 
  LogOut, Bell, Info, Crown, Medal, Heart, Trophy, Star, ChevronLeft, Play,
  Lock, Sparkles, Zap, Music, Gift, Puzzle, Target, AlertCircle, Award,
  Camera, Upload, Wand2, RefreshCw, Settings, Trash2, Image as ImageIcon,
  Palette, Smartphone, Radio
} from 'lucide-react';

interface ProfileViewProps {
  deviceStatus: DeviceStatus;
  records: RecordItem[];
  onToggleFavorite?: (id: string) => void;
  initialBadgeId?: string | null;
}

// --- INITIAL DATA ---
const INITIAL_FAMILY = [
  { id: '1', name: '小迪妈妈', role: '妈妈', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MomoMom', hasVoiceId: true, isAdmin: true, style: 'default' },
  { id: '2', name: '大壮', role: '爸爸', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MomoDad', hasVoiceId: true, isAdmin: false, style: 'default' },
  { id: '3', name: '奶奶', role: '奶奶', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Grandma', hasVoiceId: false, isAdmin: false, style: 'default' },
];

const AVATAR_STYLES = [
    { id: 'pixar', label: '皮克斯 3D', bg: 'bg-blue-100', color: 'text-blue-600' },
    { id: 'watercolor', label: '宫崎骏水彩', bg: 'bg-green-100', color: 'text-green-600' },
    { id: 'clay', label: '黏土定格', bg: 'bg-orange-100', color: 'text-orange-600' },
    { id: 'illustration', label: '绘本插画', bg: 'bg-purple-100', color: 'text-purple-600' },
];

// --- MEMBER EDIT OVERLAY ---
const MemberEditOverlay: React.FC<{
    member: typeof INITIAL_FAMILY[0],
    onClose: () => void,
    onSave: (updatedMember: typeof INITIAL_FAMILY[0]) => void,
    onDelete: (id: string) => void
}> = ({ member, onClose, onSave, onDelete }) => {
    const [name, setName] = useState(member.name);
    const [role, setRole] = useState(member.role);
    const [activeTab, setActiveTab] = useState<'avatar' | 'voice'>('avatar');
    
    // Avatar State
    const [avatarUrl, setAvatarUrl] = useState(member.avatarUrl);
    const [selectedStyle, setSelectedStyle] = useState(member.style || 'pixar');
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Voice State
    const [voiceStatus, setVoiceStatus] = useState<'idle' | 'recording' | 'processing' | 'done'>('idle');
    const [progress, setProgress] = useState(0);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerateAvatar = () => {
        if (!uploadedImage) return;
        setIsGenerating(true);
        // Simulate API call
        setTimeout(() => {
            // Mock a new avatar URL based on style (simulating generation)
            const seed = Date.now();
            setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`);
            setIsGenerating(false);
        }, 2000);
    };

    const handleRecordVoice = () => {
        setVoiceStatus('recording');
        setProgress(0);
        const interval = setInterval(() => {
            setProgress(p => {
                if (p >= 100) {
                    clearInterval(interval);
                    setVoiceStatus('processing');
                    setTimeout(() => setVoiceStatus('done'), 1000);
                    return 100;
                }
                return p + 5;
            });
        }, 100);
    };

    const handleSave = () => {
        onSave({
            ...member,
            name,
            role,
            avatarUrl,
            style: selectedStyle,
            hasVoiceId: voiceStatus === 'done' || member.hasVoiceId
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4 animate-fade-in">
            <div className="bg-white w-full sm:max-w-md h-[85vh] sm:h-auto sm:rounded-3xl rounded-t-[32px] flex flex-col relative animate-slide-up shadow-2xl overflow-hidden">
                
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                    <button onClick={onClose} className="p-2 -ml-2 text-gray-400 hover:text-gray-600"><X size={20}/></button>
                    <h2 className="font-black text-lg text-slate-800">编辑成员档案</h2>
                    <button 
                        onClick={handleSave} 
                        className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-lg shadow-slate-200 active:scale-95 transition-transform"
                    >
                        保存
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
                    
                    {/* Basic Info Input */}
                    <div className="flex gap-4 mb-6">
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">昵称</label>
                            <input 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                            />
                        </div>
                        <div className="w-1/3">
                            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">角色</label>
                            <select 
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-colors appearance-none"
                            >
                                <option>妈妈</option>
                                <option>爸爸</option>
                                <option>奶奶</option>
                                <option>爷爷</option>
                                <option>宝宝</option>
                            </select>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                        <button 
                            onClick={() => setActiveTab('avatar')}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'avatar' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400'}`}
                        >
                            <Palette size={14} /> 绘本形象
                        </button>
                        <button 
                            onClick={() => setActiveTab('voice')}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'voice' ? 'bg-white shadow-sm text-orange-500' : 'text-gray-400'}`}
                        >
                            <Fingerprint size={14} /> 声纹管理
                        </button>
                    </div>

                    {/* --- TAB CONTENT: AVATAR --- */}
                    {activeTab === 'avatar' && (
                        <div className="animate-fade-in">
                            {/* Preview Area */}
                            <div className="flex flex-col items-center mb-6">
                                <div className="relative w-32 h-32 rounded-full border-4 border-indigo-50 shadow-inner overflow-hidden mb-3 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    {isGenerating ? (
                                        <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-20">
                                            <RefreshCw size={24} className="text-indigo-500 animate-spin mb-2" />
                                            <span className="text-[10px] font-bold text-indigo-500">AI 生成中...</span>
                                        </div>
                                    ) : null}
                                    
                                    <img 
                                        src={uploadedImage || avatarUrl} 
                                        alt="Avatar" 
                                        className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                                    />
                                    
                                    {/* Upload Overlay */}
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                                        <Camera size={24} className="text-white" />
                                    </div>
                                </div>
                                
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={handleImageUpload} 
                                />

                                {uploadedImage ? (
                                    <button 
                                        onClick={handleGenerateAvatar}
                                        disabled={isGenerating}
                                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg shadow-indigo-200 active:scale-95 transition-transform"
                                    >
                                        <Wand2 size={12} /> 生成 AI 形象
                                    </button>
                                ) : (
                                    <p className="text-[10px] text-gray-400">点击头像上传照片以生成专属绘本形象</p>
                                )}
                            </div>

                            {/* Style Selector */}
                            <div>
                                <h3 className="text-xs font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <Sparkles size={12} className="text-yellow-500"/> 选择生成风格
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {AVATAR_STYLES.map(style => (
                                        <button
                                            key={style.id}
                                            onClick={() => setSelectedStyle(style.id)}
                                            className={`
                                                flex items-center gap-3 p-3 rounded-xl border transition-all text-left relative overflow-hidden
                                                ${selectedStyle === style.id ? `border-indigo-500 bg-white shadow-sm ring-1 ring-indigo-100` : 'border-gray-100 bg-white hover:border-gray-200'}
                                            `}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${style.bg} ${style.color}`}>
                                                <ImageIcon size={16} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-700">{style.label}</p>
                                                {selectedStyle === style.id && <p className="text-[9px] text-indigo-500 font-bold">已选择</p>}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="mt-4 bg-blue-50 p-3 rounded-xl flex gap-2 items-start">
                                <Info size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
                                <p className="text-[10px] text-blue-600 leading-relaxed">
                                    此形象将应用于“魔法绘本”功能中，AI 会保持该形象特征，让每个家庭成员都成为故事主角。
                                </p>
                            </div>
                        </div>
                    )}

                    {/* --- TAB CONTENT: VOICE --- */}
                    {activeTab === 'voice' && (
                        <div className="animate-fade-in text-center pt-4">
                            <div className="relative w-40 h-40 mx-auto mb-6 flex items-center justify-center">
                                {/* Rings Animation */}
                                {voiceStatus === 'recording' && (
                                    <>
                                        <div className="absolute inset-0 border-4 border-orange-100 rounded-full animate-ping"></div>
                                        <div className="absolute inset-4 border-4 border-orange-200 rounded-full animate-ping delay-150"></div>
                                    </>
                                )}
                                
                                <div className={`
                                    relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-xl transition-colors duration-500
                                    ${voiceStatus === 'recording' ? 'bg-orange-500 text-white' : 
                                      voiceStatus === 'done' || member.hasVoiceId ? 'bg-green-500 text-white' : 'bg-white border-4 border-gray-100 text-gray-300'}
                                `}>
                                    {voiceStatus === 'recording' ? (
                                        <div className="flex gap-1 h-8 items-end mb-2">
                                             <div className="w-1 bg-white rounded-full h-3 animate-pulse"></div>
                                             <div className="w-1 bg-white rounded-full h-6 animate-pulse delay-75"></div>
                                             <div className="w-1 bg-white rounded-full h-4 animate-pulse delay-150"></div>
                                             <div className="w-1 bg-white rounded-full h-7 animate-pulse"></div>
                                        </div>
                                    ) : (
                                        <Mic2 size={40} />
                                    )}
                                </div>
                            </div>

                            <h3 className="text-lg font-black text-slate-800 mb-2">
                                {voiceStatus === 'recording' ? '正在采样...' : 
                                 voiceStatus === 'processing' ? 'AI 学习中...' :
                                 voiceStatus === 'done' || member.hasVoiceId ? '声纹已录入' : '未录入声纹'}
                            </h3>
                            
                            <p className="text-xs text-gray-400 mb-8 px-8">
                                {voiceStatus === 'recording' ? '请让家庭成员自然地读一段话，或者日常对话。' : 
                                 '录入声纹可以帮助 AI 在嘈杂环境中精准识别说话人，并统计陪伴时长。'}
                            </p>

                            {voiceStatus === 'recording' ? (
                                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
                                    <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                </div>
                            ) : (
                                <button 
                                    onClick={handleRecordVoice}
                                    className="w-full py-4 bg-white border border-gray-200 text-slate-700 rounded-2xl font-bold shadow-sm hover:bg-gray-50 active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    {member.hasVoiceId ? <RefreshCw size={18}/> : <Radio size={18}/>}
                                    {member.hasVoiceId ? '重新校准声纹' : '开始录制'}
                                </button>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

// --- BADGE CARD COMPONENT (Trading Card Style - Pure CSS Design) ---

const BadgeCard: React.FC<{ badge: Badge, onClick: () => void }> = ({ badge, onClick }) => {
  const isUnlocked = badge.level > 0;
  const isLocked = badge.level === 0;
  const Icon = badge.icon;
  
  // Progress Logic
  let progressPercent = 0;
  let nextTarget = 1;
  let currentVal = badge.currentValue || 0;
  
  if (badge.targetValues && badge.targetValues.length > 0) {
      nextTarget = badge.targetValues.find(v => v > currentVal) || badge.targetValues[badge.targetValues.length - 1];
      progressPercent = Math.min(100, (currentVal / nextTarget) * 100);
  }

  return (
    <button 
        onClick={onClick}
        className={`
            group relative w-full aspect-[3/4] rounded-2xl overflow-hidden transition-all duration-300 active:scale-95 flex flex-col items-center justify-between p-3
            ${isUnlocked 
                ? `bg-gradient-to-br ${badge.visualTheme} shadow-lg shadow-gray-200 ring-2 ring-white ring-offset-2 ring-offset-[#fcfaf7]` 
                : 'bg-slate-50 border-2 border-dashed border-slate-200 hover:bg-slate-100 hover:border-slate-300'
            }
        `}
    >
      {/* --- BACKGROUND DECORATION (Unlocked Only) --- */}
      {isUnlocked && (
          <>
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-white/20 blur-3xl animate-pulse-slow pointer-events-none"></div>
            <div className="absolute top-0 right-0 p-2 opacity-30">
                <Sparkles size={16} className="text-white" />
            </div>
            {/* Glossy sheen (Global Keyframe Animation) */}
            <div className="absolute top-0 left-[-100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-shimmer pointer-events-none"></div>
          </>
      )}

      {/* --- TOP: Category Tag --- */}
      <div className="w-full flex justify-start z-10">
          {isUnlocked ? (
             <span className="text-[9px] font-black text-white/90 uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-md backdrop-blur-sm border border-white/10">
                 {badge.category === 'milestone' ? '里程碑' : badge.category === 'bond' ? '亲密' : '能力'}
             </span>
          ) : (
             <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div> // Simple dot for locked
          )}
      </div>

      {/* --- CENTER: Icon Illustration (Stylized) --- */}
      <div className="flex-1 flex items-center justify-center w-full relative z-10">
         <div className={`
             relative rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110
             ${isUnlocked ? 'w-20 h-20 bg-white/20 backdrop-blur-sm border border-white/30 shadow-inner' : 'w-16 h-16 bg-slate-200/50'}
         `}>
             {isUnlocked ? (
                 <>
                    <div className="absolute inset-0 bg-white/10 rounded-full blur-md"></div>
                    <Icon size={40} className="text-white drop-shadow-md relative z-10" strokeWidth={2} />
                    <Sparkles size={12} className="absolute -top-1 -right-1 text-yellow-200 animate-pulse" />
                 </>
             ) : (
                 <div className="relative">
                     <Icon size={32} className="text-slate-400 opacity-50" strokeWidth={1.5} />
                     <div className="absolute -bottom-2 -right-2 bg-slate-300 rounded-full p-1 border-2 border-slate-50">
                        <Lock size={10} className="text-slate-500" />
                     </div>
                 </div>
             )}
         </div>
      </div>
      
      {/* --- BOTTOM: Title & Progress --- */}
      <div className="w-full relative z-10">
          <p className={`text-xs font-black text-center mb-1.5 truncate ${isUnlocked ? 'text-white drop-shadow-sm' : 'text-slate-400'}`}>
              {badge.title}
          </p>
          
          {isUnlocked ? (
              // Unlocked: Stars
              <div className="flex justify-center gap-0.5">
                  {Array.from({length: 3}).map((_, i) => (
                      <Star 
                        key={i} 
                        size={8} 
                        className={`${i < badge.level ? 'text-yellow-300 fill-yellow-300 drop-shadow-sm' : 'text-white/30'}`} 
                      />
                  ))}
              </div>
          ) : (
              // Locked: Progress Bar or Mystery
              <div className="w-full">
                  {badge.hiddenCondition ? (
                      <div className="text-[9px] text-center text-slate-400 font-bold bg-slate-100 py-0.5 rounded-md">
                          ???
                      </div>
                  ) : (
                      <div className="flex items-center gap-1.5">
                          <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className="h-full bg-slate-400 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                          </div>
                          <span className="text-[8px] font-bold text-slate-400">{currentVal}/{nextTarget}</span>
                      </div>
                  )}
              </div>
          )}
      </div>
    </button>
  );
};

// --- BADGE DETAIL OVERLAY ---
const BadgeDetailOverlay: React.FC<{
    badge: Badge | null,
    onClose: () => void,
    allRecords: RecordItem[],
    onRecordClick: (r: RecordItem) => void
}> = ({ badge, onClose, allRecords, onRecordClick }) => {
    if (!badge) return null;

    const isUnlocked = badge.level > 0;
    const isLocked = badge.level === 0;
    const Icon = badge.icon;
    
    // Calculate Progress
    let progressPercent = 0;
    let nextTarget = 1;
    let currentVal = badge.currentValue || 0;
    
    if (badge.targetValues && badge.targetValues.length > 0) {
        nextTarget = badge.targetValues.find(v => v > currentVal) || badge.targetValues[badge.targetValues.length - 1];
        progressPercent = Math.min(100, (currentVal / nextTarget) * 100);
    }

    const linkedRecords = badge.relatedRecordIds 
        ? allRecords.filter(r => badge.relatedRecordIds?.includes(r.id))
        : [];

    return (
        <div className="fixed inset-0 z-[70] bg-[#fcfaf7] animate-slide-up flex flex-col">
            {/* Header Area */}
            <div className={`pt-12 pb-8 px-6 relative overflow-hidden transition-all duration-500`}>
                
                {/* Background Ambience */}
                {isUnlocked ? (
                    <div className={`absolute inset-0 opacity-15 bg-gradient-to-br ${badge.visualTheme}`}></div>
                ) : (
                    <div className="absolute inset-0 bg-slate-100 opacity-50"></div>
                )}
                
                <button onClick={onClose} className="absolute top-12 left-6 p-2 bg-white/60 backdrop-blur-md rounded-full text-gray-600 z-20 active:scale-95 shadow-sm border border-white/50">
                    <X size={20} />
                </button>
                
                <div className="relative z-10 flex flex-col items-center text-center mt-6">
                    {/* Big Hero Card Display */}
                    <div className="mb-6 relative group transform transition-transform hover:scale-105 duration-300">
                        <div className={`
                            w-36 aspect-[3/4] rounded-2xl flex flex-col items-center justify-center shadow-2xl relative overflow-hidden p-6
                            ${isUnlocked 
                                ? `bg-gradient-to-br ${badge.visualTheme} ring-4 ring-white` 
                                : 'bg-slate-50 border-2 border-dashed border-slate-300'
                            }
                        `}>
                            {isUnlocked && <div className="absolute inset-0 bg-white/10 rounded-2xl"></div>}
                            
                            {/* Hero Icon */}
                            <div className={`
                                w-24 h-24 rounded-full flex items-center justify-center
                                ${isUnlocked ? 'bg-white/20 backdrop-blur-md border border-white/40 shadow-inner' : 'bg-slate-200/50'}
                            `}>
                                 <Icon size={48} className={isUnlocked ? 'text-white drop-shadow-lg' : 'text-slate-300'} strokeWidth={isUnlocked ? 2 : 1.5} />
                            </div>
                            
                            {/* Card Shine */}
                            {isUnlocked && (
                                <div className="absolute -top-10 -left-10 w-20 h-40 bg-white/20 blur-xl rotate-45"></div>
                            )}
                        </div>

                        {/* Status Badge */}
                        {isUnlocked ? (
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-white shadow-lg rounded-full text-xs font-black text-slate-800 border border-gray-100 whitespace-nowrap flex items-center gap-1.5">
                                <Award size={14} className="text-orange-500" />
                                <span>{badge.unlockedAt} 获得</span>
                            </div>
                        ) : (
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-slate-700 shadow-lg rounded-full text-xs font-bold text-white border border-slate-600 whitespace-nowrap flex items-center gap-1.5">
                                <Lock size={12} />
                                <span>未解锁</span>
                            </div>
                        )}
                    </div>

                    <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">
                        {badge.title}
                    </h2>
                    
                    <p className="text-sm text-gray-500 font-medium opacity-90 px-8 leading-relaxed mb-6 max-w-xs mx-auto">
                        {badge.description}
                    </p>
                    
                    {/* UNLOCK CONDITION CARD */}
                    {isLocked && (
                        <div className="w-full max-w-[300px] bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden mx-auto">
                             <div className="absolute top-0 left-0 right-0 h-1 bg-slate-200"></div>
                             
                             <div className="flex items-center justify-between mb-4">
                                <h4 className="text-xs font-black text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
                                    <Target size={14} className="text-slate-400"/> 达成条件
                                </h4>
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                    {badge.category === 'milestone' ? '里程碑' : '挑战'}
                                </span>
                             </div>

                             {badge.hiddenCondition ? (
                                 <div className="bg-slate-50 rounded-xl p-4 text-center border border-dashed border-slate-200">
                                     <Sparkles size={20} className="text-slate-300 mx-auto mb-2" />
                                     <p className="text-xs font-bold text-slate-400">这是一个神秘成就</p>
                                     <p className="text-[10px] text-slate-300 mt-1">请继续探索 App 来触发惊喜</p>
                                 </div>
                             ) : (
                                 <div>
                                     <p className="text-xs text-slate-600 mb-3 text-left font-medium">
                                        目标: {badge.description}
                                     </p>
                                     {badge.targetValues && (
                                         <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                            <div className="flex justify-between text-[11px] font-bold text-slate-400 mb-2">
                                                <span>当前进度</span>
                                                <span className="text-slate-800">
                                                    {badge.currentValue} <span className="text-slate-300">/ {nextTarget}</span>
                                                </span>
                                            </div>
                                            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-slate-400 rounded-full transition-all duration-1000 ease-out"
                                                    style={{ width: `${progressPercent}%` }}
                                                ></div>
                                            </div>
                                         </div>
                                     )}
                                 </div>
                             )}
                        </div>
                    )}
                    
                    {/* Unlocked Stats */}
                    {isUnlocked && badge.targetValues && (
                        <div className="w-full max-w-[280px] bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mx-auto">
                            <div className="flex justify-between text-[11px] font-black text-gray-400 mb-2 uppercase tracking-wide">
                                <span>Mastery Level {badge.level}</span>
                                <span className="text-indigo-600">
                                    {badge.currentValue} <span className="text-gray-300">/ {nextTarget}</span>
                                </span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-1000 ease-out rounded-full relative overflow-hidden bg-gradient-to-r ${badge.visualTheme}`}
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Asset Link: The Playlist */}
            {isUnlocked && (
                <div className="flex-1 overflow-y-auto p-5 bg-[#fcfaf7] border-t border-gray-100/50 -mt-4 relative z-10 no-scrollbar">
                    <div className="flex items-center gap-2 mb-4 px-1">
                        <div className="w-1 h-4 bg-slate-800 rounded-full"></div>
                        <h3 className="font-black text-slate-800 text-sm">
                            荣耀时刻 ({linkedRecords.length})
                        </h3>
                    </div>

                    {linkedRecords.length > 0 ? (
                        <div className="grid gap-3 pb-10">
                            {linkedRecords.map(r => (
                                <div 
                                    key={r.id} 
                                    onClick={() => onRecordClick(r)}
                                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer group hover:shadow-md"
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors bg-gradient-to-br ${badge.visualTheme} text-white shadow-md`}>
                                        <Play size={20} fill="currentColor" className="ml-0.5"/>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-slate-800 line-clamp-1">{r.summaryTitle || r.transcript}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md font-bold">{r.duration}s</span>
                                            <span className="text-[10px] text-gray-300">{new Date(r.timestamp).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10 opacity-50 bg-white rounded-2xl border border-dashed border-gray-200">
                            <Music size={32} className="mx-auto mb-2 text-gray-300" />
                            <p className="text-xs text-gray-400 font-bold">暂无关联录音</p>
                            <p className="text-xs text-gray-300 mt-1">继续记录来丰富这个成就吧</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- FAVORITES OVERLAY (Unchanged) ---
const FavoritesOverlay: React.FC<{ 
    isOpen: boolean, 
    onClose: () => void, 
    records: RecordItem[],
    onRecordClick: (r: RecordItem) => void
}> = ({ isOpen, onClose, records, onRecordClick }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[60] bg-[#fcfaf7] animate-slide-up flex flex-col">
            <div className="pt-14 px-6 py-4 flex items-center justify-between bg-white border-b shadow-sm relative z-10">
                <button onClick={onClose} className="p-2 -ml-2 text-gray-600"><ChevronLeft size={24} /></button>
                <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                    <Heart size={20} className="text-red-500 fill-red-500" /> 珍藏时刻
                </h2>
                <div className="w-8"></div>
            </div>
            <div className="flex-1 overflow-y-auto p-5 pb-24 no-scrollbar">
                {records.length === 0 ? (
                    <div className="text-center py-20 opacity-50">
                        <Heart size={48} className="mx-auto mb-4 text-gray-300" />
                        <p className="text-sm font-bold text-gray-400">还没有收藏任何瞬间</p>
                        <p className="text-xs text-gray-300 mt-2">去时光流中点击爱心收藏吧</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {records.map(r => (
                            <div 
                                key={r.id} 
                                onClick={() => onRecordClick(r)}
                                className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex gap-4 active:scale-[0.98] transition-transform cursor-pointer"
                            >
                                <div className="flex flex-col items-center justify-center gap-1 w-12 flex-shrink-0">
                                    <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center shadow-inner">
                                        <Play size={14} fill="currentColor" className="ml-0.5" />
                                    </div>
                                    <span className="text-[9px] font-bold text-gray-400">{r.duration}s</span>
                                </div>
                                <div className="flex-1 min-w-0 py-0.5">
                                    <p className="text-xs text-gray-400 font-bold mb-1">
                                        {new Date(r.timestamp).toLocaleDateString()} · {new Date(r.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                    <p className="text-sm font-black text-slate-800 leading-snug line-clamp-2">
                                        "{r.transcript || r.summaryTitle}"
                                    </p>
                                </div>
                                <div className="flex items-center justify-center pr-2">
                                     <ChevronRight size={16} className="text-gray-300" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const ProfileView: React.FC<ProfileViewProps> = ({ deviceStatus, records, onToggleFavorite, initialBadgeId }) => {
  const [showBadgeWall, setShowBadgeWall] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RecordItem | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  
  // Family Management State
  const [familyMembers, setFamilyMembers] = useState(INITIAL_FAMILY);
  const [editingMember, setEditingMember] = useState<typeof INITIAL_FAMILY[0] | null>(null);
  
  // Handle Deep Linking from Home
  useEffect(() => {
      if (initialBadgeId === 'GALLERY') {
          setShowBadgeWall(true);
      } else if (initialBadgeId) {
          const badge = MOCK_BADGES.find(b => b.id === initialBadgeId);
          if (badge) {
              setSelectedBadge(badge);
              setShowBadgeWall(true); 
          }
      }
  }, [initialBadgeId]);
  
  const favoritedRecords = records.filter(r => r.isFavorited);
  const unlockedBadges = MOCK_BADGES.filter(b => b.level > 0);

  const handleUpdateMember = (updatedMember: typeof INITIAL_FAMILY[0]) => {
      setFamilyMembers(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
  };

  const handleDeleteMember = (id: string) => {
      setFamilyMembers(prev => prev.filter(m => m.id !== id));
      setEditingMember(null);
  };

  return (
    <div className="px-5 pt-14 pb-32 h-full overflow-y-auto bg-gray-50 no-scrollbar relative">
       {/* 1. Header Card */}
       <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-gray-100 mb-6 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-100 to-rose-50 rounded-bl-[4rem] -z-0 opacity-40"></div>
         <div className="relative z-10 flex items-center gap-5">
            <div className="w-20 h-20 rounded-full p-1 bg-white border-2 border-orange-100 shadow-sm overflow-hidden">
                <img src={familyMembers[0].avatarUrl} className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-xl font-black text-gray-800">{familyMembers[0].name}</h1>
                    <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-full border border-orange-200">MEMO PRO</span>
                </div>
                <p className="text-xs text-gray-400 font-medium">陪伴小迪成长的第 1095 天</p>
            </div>
         </div>
       </div>

       {/* 2. Badge Gallery Entry - Now More Prominent */}
       <button 
         onClick={() => setShowBadgeWall(true)}
         className="w-full bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 p-6 rounded-3xl shadow-xl shadow-indigo-200 mb-8 flex items-center justify-between group active:scale-95 transition-all relative overflow-hidden"
       >
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
          
          <div className="flex items-center gap-5 text-white relative z-10">
            <div className="w-14 h-14 bg-gradient-to-tr from-yellow-300 to-amber-500 rounded-2xl flex items-center justify-center relative shadow-lg transform rotate-3 group-hover:rotate-12 transition-transform duration-500">
                <Trophy size={28} className="text-amber-900 drop-shadow-sm" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-amber-300"></div>
            </div>
            <div className="text-left">
                <p className="text-lg font-black tracking-tight mb-1">声芽荣誉殿堂</p>
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-100">
                    <span className="bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
                        已点亮 {unlockedBadges.length}/{MOCK_BADGES.length} 枚
                    </span>
                    <span className="opacity-70">点击进入 ></span>
                </div>
            </div>
          </div>
       </button>

       {/* 3. Favorited Moments */}
       {favoritedRecords.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4 px-1">
               <h2 className="font-bold text-gray-800 flex items-center gap-2">
                   <Star size={18} className="text-yellow-500 fill-yellow-500" /> 珍藏瞬间
               </h2>
               <button 
                  onClick={() => setShowFavorites(true)}
                  className="text-[10px] font-bold text-gray-400 flex items-center gap-1 hover:text-gray-600"
               >
                   查看全部 {favoritedRecords.length} 条 <ChevronRight size={12}/>
               </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {favoritedRecords.slice(0, 5).map(r => (
                    <div 
                        key={r.id} 
                        onClick={() => setSelectedRecord(r)}
                        className="min-w-[200px] bg-white p-4 rounded-3xl border border-gray-100 shadow-sm relative group cursor-pointer active:scale-95 transition-transform"
                    >
                        <p className="text-xs font-bold text-gray-700 mb-3 line-clamp-2 italic leading-relaxed">"{r.transcript || r.summaryTitle}"</p>
                        <div className="flex items-center justify-between mt-auto">
                            <span className="text-[10px] text-gray-400 font-bold">{new Date(r.timestamp).toLocaleDateString()}</span>
                            <div className="w-6 h-6 bg-gray-50 rounded-full flex items-center justify-center"><Play size={10} className="text-gray-400" /></div>
                        </div>
                    </div>
                ))}
            </div>
          </div>
       )}

       {/* 4. Family Voice ID (Interactive) */}
       <div className="mb-8">
           <div className="flex items-center justify-between mb-4 px-1">
               <h2 className="font-bold text-gray-800 flex items-center gap-2">
                   <Fingerprint size={18} className="text-indigo-500" /> 声纹成员
               </h2>
               <button className="text-xs font-bold text-gray-400">管理</button>
           </div>
           
           <div className="space-y-3">
               {familyMembers.map(member => (
                   <button 
                       key={member.id} 
                       onClick={() => setEditingMember(member)}
                       className="w-full bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between group active:scale-95 transition-all"
                   >
                       <div className="flex items-center gap-4">
                           <div className="relative">
                               <img src={member.avatarUrl} className="w-12 h-12 rounded-xl bg-gray-50 object-cover" />
                               {member.style && member.style !== 'default' && (
                                   <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                                       <Sparkles size={10} className="text-indigo-500 fill-indigo-500" />
                                   </div>
                               )}
                           </div>
                           <div className="text-left">
                               <span className="font-bold text-gray-800 text-sm block">{member.name}</span>
                               <span className="text-[10px] text-gray-400 font-bold bg-gray-50 px-1.5 rounded">{member.role}</span>
                           </div>
                       </div>
                       
                       <div className="flex items-center gap-3">
                           {member.hasVoiceId ? (
                               <div className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                   <CheckCircle2 size={12} /> 已录入
                               </div>
                           ) : (
                               <div className="flex items-center gap-1 text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-full animate-pulse">
                                   <Mic2 size={12} /> 待采集
                               </div>
                           )}
                           <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-500" />
                       </div>
                   </button>
               ))}
           </div>
       </div>

       {/* 5. Memory Settings */}
       <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 mb-8">
         {[
           { icon: Crown, label: '订阅管理', desc: '魔法豆剩余: 24', color: 'text-amber-500', bg: 'bg-amber-50' },
           { icon: Bell, label: '周报推送', desc: '开启成长摘要每周通知', color: 'text-indigo-500', bg: 'bg-indigo-50' },
           { icon: Info, label: '存储与隐私', desc: 'AES-256 加密存储已开启', color: 'text-emerald-500', bg: 'bg-emerald-50' },
         ].map((item, idx) => (
           <button key={idx} className="w-full flex items-center justify-between p-4 border-b border-gray-50 last:border-0 group">
              <div className="flex items-center gap-4">
                 <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                   <item.icon size={18} />
                 </div>
                 <div className="text-left">
                    <p className="text-sm font-bold text-gray-700">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.desc}</p>
                 </div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
           </button>
         ))}
       </div>

       <button className="w-full py-4 bg-gray-100 text-gray-400 rounded-3xl font-bold text-sm flex items-center justify-center gap-2">
          <LogOut size={16} /> 退出登录
       </button>

       {/* Overlays & Modals */}
       <FavoritesOverlay 
            isOpen={showFavorites} 
            onClose={() => setShowFavorites(false)} 
            records={favoritedRecords} 
            onRecordClick={setSelectedRecord}
       />

       {selectedRecord && (
          <RecordDetailView 
              record={selectedRecord}
              onClose={() => setSelectedRecord(null)}
              onToggleFavorite={onToggleFavorite}
          />
       )}

       <BadgeDetailOverlay 
            badge={selectedBadge}
            onClose={() => setSelectedBadge(null)}
            allRecords={records}
            onRecordClick={(r) => { setSelectedBadge(null); setSelectedRecord(r); }}
       />
       
       {editingMember && (
           <MemberEditOverlay 
                member={editingMember}
                onClose={() => setEditingMember(null)}
                onSave={handleUpdateMember}
                onDelete={handleDeleteMember}
           />
       )}

       {/* BADGE WALL FULL VIEW */}
       {showBadgeWall && (
          <div className="fixed inset-0 z-[60] bg-[#fcfaf7] animate-slide-up flex flex-col">
              <div className="pt-14 px-6 py-4 flex items-center justify-between bg-white border-b relative z-10 shadow-sm">
                 <button onClick={() => setShowBadgeWall(false)} className="p-2 -ml-2 text-gray-600"><ChevronLeft size={24} /></button>
                 <h2 className="text-lg font-black text-gray-800">成就卡册</h2>
                 <div className="w-8"></div>
              </div>
              <div className="flex-1 overflow-y-auto pb-24 no-scrollbar">
                  
                  {/* Hero Header */}
                  <div className="bg-blue-50 px-6 py-10 relative overflow-hidden mb-6">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
                      <div className="relative z-10 text-center">
                          <h3 className="text-2xl font-black mb-2 text-slate-800">成就卡册</h3>
                          <div className="mt-4 inline-flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm">
                              <Crown size={16} className="text-yellow-400 fill-yellow-400" />
                              <span className="text-xs font-bold text-gray-600">
                                  已收集 <span className="text-slate-800 text-sm">{unlockedBadges.length}</span> / {MOCK_BADGES.length}
                              </span>
                          </div>
                      </div>
                  </div>

                  {/* FLAT GRID LAYOUT - Now 3 columns with Card Style */}
                  <div className="px-5 pb-10">
                      <div className="grid grid-cols-3 gap-3 justify-items-center">
                          {MOCK_BADGES.map(badge => (
                              <BadgeCard key={badge.id} badge={badge} onClick={() => setSelectedBadge(badge)} />
                          ))}
                      </div>
                  </div>

              </div>
          </div>
       )}
    </div>
  );
};

export default ProfileView;
