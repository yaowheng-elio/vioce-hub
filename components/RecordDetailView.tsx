
import React, { useState, useEffect, useRef } from 'react';
import { RecordItem, Chapter, DerivedClip, StoryScene } from '../types';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  X, Play, Pause, SkipBack, SkipForward, Share2, Heart, 
  Sparkles, BookOpen, Quote, Mic2, 
  MoreHorizontal, Download, BrainCircuit, Activity, Music,
  TrendingUp, MessageSquareQuote, ScrollText, Wand2, ArrowRight,
  Disc, ChevronDown, Clock, Smile, Frown, Hash, User, AlertTriangle, 
  Image as ImageIcon, Paintbrush, Lock, Upload, Camera, CheckCircle2, RotateCw, Plus,
  Palette, Users, History, MessageSquareWarning, RefreshCcw, Check, Trash2, Send,
  Printer, Package, MapPin, CreditCard, LayoutTemplate, FileText, ShoppingBag,
  ChevronLeft, ChevronRight, Edit2
} from 'lucide-react';

interface RecordDetailViewProps {
  record: RecordItem;
  onClose: () => void;
  onToggleFavorite?: (id: string) => void;
  // Navigation Props
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  // Edit Props
  onUpdateTitle?: (id: string, newTitle: string) => void;
}

interface StoryVersion {
    id: number;
    title: string;
    style: string;
    timestamp: string;
    scenes: StoryScene[];
    coverImage: string;
}

interface Character {
    id: string;
    role: string; // 关系：妈妈、爸爸、哥哥...
    name: string; // 显示名字：小迪、大壮...
    avatar: string | null;
    isDefault?: boolean;
}

interface PrintConfig {
    layout: '1up' | '2up' | '4up';
    size: 'A4' | 'A5';
    paper: 'coated' | 'matte';
    hasCover: boolean;
    address: string;
}

const ART_STYLES = [
    { id: 'miyazaki', label: '宫崎骏手绘', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { id: 'pixar', label: '皮克斯3D', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { id: 'watercolor', label: '温馨水彩', color: 'bg-rose-100 text-rose-700 border-rose-200' },
    { id: 'lineart', label: '极简线条', color: 'bg-slate-100 text-slate-700 border-slate-200' },
];

const FAMILY_ROLES = ['哥哥', '姐姐', '弟弟', '妹妹', '爷爷', '奶奶', '外公', '外婆'];

// ==========================================
// SUB-COMPONENTS
// ==========================================

// 1. Compact Player with Progress Bar
const CompactPlayer: React.FC<{ 
    isPlaying: boolean, 
    currentTime: string, 
    duration: number, // seconds
    onToggle: () => void 
}> = ({ isPlaying, currentTime, duration, onToggle }) => {
    
    // Convert currentTime string (MM:SS) to percentage for mock progress
    const getProgress = () => {
        const [m, s] = currentTime.split(':').map(Number);
        const curSec = (m || 0) * 60 + (s || 0);
        return Math.min(100, (curSec / duration) * 100);
    };

    const fmtDuration = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2,'0')}`;

    return (
        <div className="bg-white mx-6 mt-2 p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 animate-fade-in relative overflow-hidden">
             {/* Progress Bar Background */}
             <div className="absolute bottom-0 left-0 h-1 bg-gray-100 w-full">
                 <div className="h-full bg-orange-500 transition-all duration-500" style={{ width: `${getProgress()}%` }}></div>
             </div>

             <button 
                onClick={onToggle}
                className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform flex-shrink-0 z-10"
             >
                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
             </button>
             
             <div className="flex-1 min-w-0 z-10">
                 <div className="flex justify-between items-end mb-1">
                     <span className="text-xs font-black text-slate-800">{currentTime}</span>
                     <span className="text-[10px] font-bold text-gray-400">{fmtDuration}</span>
                 </div>
                 <div className="h-6 flex items-center gap-0.5 opacity-30">
                    {/* Fake Waveform */}
                    {Array.from({ length: 30 }).map((_, i) => (
                        <div key={i} className="flex-1 bg-slate-800 rounded-full transition-all duration-300" style={{ height: `${Math.max(20, Math.random() * 100)}%` }}></div>
                    ))}
                 </div>
             </div>
        </div>
    );
};

// 2. Smart Chapter List (Interactive)
const SmartChapters: React.FC<{ 
    chapters: Chapter[], 
    onChapterClick: (time: string) => void 
}> = ({ chapters, onChapterClick }) => {
    return (
        <div className="w-full px-6 mt-4">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1 flex items-center gap-2">
                <Disc size={12}/> 章节导航 (点击跳转)
            </h3>
            <div className="flex gap-2 overflow-x-auto no-scrollbar snap-x pb-2">
                {chapters.map((chap, idx) => (
                    <button 
                        key={idx}
                        onClick={() => onChapterClick(chap.startTime)}
                        className={`
                            flex-shrink-0 snap-start flex items-center gap-2 px-3 py-2 rounded-xl border transition-all active:scale-95
                            bg-white text-slate-600 border-gray-100 hover:border-orange-200 hover:shadow-sm
                        `}
                    >
                        <span className="text-base">{chap.emoji}</span>
                        <div className="text-left">
                            <p className="text-[9px] font-bold text-orange-400">{chap.startTime}</p>
                            <p className="text-[10px] font-black whitespace-nowrap">{chap.title}</p>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

// 3. Derived Short Cards (Extracts)
const DerivedCards: React.FC<{ clips: DerivedClip[] }> = ({ clips }) => {
    return (
        <div className="mt-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Sparkles size={12} className="text-yellow-500"/> 精彩碎片提取 ({clips.length})
            </h3>
            <div className="grid grid-cols-2 gap-3">
                {clips.map(clip => (
                    <div key={clip.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative group active:scale-95 transition-transform">
                        <div className="flex justify-between items-start mb-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${clip.type === 'quote' ? 'bg-indigo-50 text-indigo-500' : 'bg-green-50 text-green-500'}`}>
                                {clip.type === 'quote' ? '金句' : '互动'}
                            </span>
                            <span className="text-[10px] text-gray-300">{clip.timestamp}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-800 leading-tight mb-3">"{clip.transcript}"</p>
                        <div className="flex gap-2">
                            <button className="flex-1 bg-gray-50 py-1.5 rounded-lg text-[10px] font-bold text-gray-500 flex items-center justify-center gap-1">
                                <Play size={10} /> 试听
                            </button>
                            <button className="flex-1 bg-orange-50 py-1.5 rounded-lg text-[10px] font-bold text-orange-500 flex items-center justify-center gap-1">
                                <Share2 size={10} /> 分享
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 4. Emotion Chart
const EmotionChart: React.FC<{ data: any[] }> = ({ data }) => {
    if (!data || data.length === 0) return null;

    return (
        <div className="h-40 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                    <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#ea580c' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

// 5. Scene Card for Storybook
const SceneCard: React.FC<{ scene: StoryScene, index: number, hasGenerated: boolean }> = ({ scene, index, hasGenerated }) => {
    return (
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col gap-3 relative overflow-hidden group transition-all duration-500">
            {/* Post-Generation Image */}
            {hasGenerated && (
                 <div className="w-full aspect-[16/9] bg-slate-100 rounded-2xl overflow-hidden relative mb-1 animate-fade-in">
                      <img 
                        src={scene.imageUrl || `https://picsum.photos/400/300?seed=${scene.id}`} 
                        alt={scene.title} 
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" 
                      />
                      <div className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
                          AI Generated
                      </div>
                 </div>
            )}

            <div className="flex gap-4">
                 {/* Number Indicator */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0 mt-0.5 ${hasGenerated ? 'bg-indigo-50 text-indigo-500' : 'bg-gray-50 text-gray-300'}`}>
                    {index + 1}
                </div>

                {/* Content */}
                <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-bold text-sm ${hasGenerated ? 'text-indigo-900' : 'text-slate-800'}`}>{scene.title}</h4>
                        <span className="text-[10px] font-bold text-gray-300 bg-gray-50 px-2 py-0.5 rounded-full">{scene.timestamp}</span>
                    </div>
                    <p className={`text-xs leading-relaxed font-medium ${hasGenerated ? 'text-slate-600' : 'text-slate-500'}`}>
                        {scene.narrative}
                    </p>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// MAIN COMPONENT
// ==========================================

const RecordDetailView: React.FC<RecordDetailViewProps> = ({ 
    record, onClose, onToggleFavorite, 
    onPrev, onNext, hasPrev, hasNext, 
    onUpdateTitle 
}) => {
    // Playback State
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState("00:00");
    
    // Tab State
    const [activeTab, setActiveTab] = useState<'insight' | 'storybook'>('insight'); 
    
    // Storybook Configuration State
    const [selectedStyle, setSelectedStyle] = useState('miyazaki');
    const [characters, setCharacters] = useState<Character[]>([
        { id: '1', role: '宝宝', name: '小迪', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Momo', isDefault: true },
        { id: '2', role: '妈妈', name: '小迪妈妈', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MomoMom', isDefault: true },
        { id: '3', role: '爸爸', name: '大壮', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MomoDad', isDefault: true },
    ]);
    const [isAddingChar, setIsAddingChar] = useState(false);
    const [versions, setVersions] = useState<StoryVersion[]>([]);
    const [activeVerIdx, setActiveVerIdx] = useState<number>(-1); 
    
    // Generator State
    const [isGenerating, setIsGenerating] = useState(false);
    
    // Feedback State
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [feedbackText, setFeedbackText] = useState("");
    const [hasSubmittedFeedback, setHasSubmittedFeedback] = useState(false);
    const [analysisVersion, setAnalysisVersion] = useState(1);

    // Print Modal State
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
    const [printConfig, setPrintConfig] = useState<PrintConfig>({
        layout: '1up',
        size: 'A4',
        paper: 'coated',
        hasCover: true,
        address: '上海市浦东新区张江高科...',
    });
    const [orderStatus, setOrderStatus] = useState<'idle' | 'processing' | 'success'>('idle');

    // Title Editing State (Record)
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [tempTitle, setTempTitle] = useState(record.summaryTitle || "");

    // Title Editing State (Storybook)
    const [editingVerId, setEditingVerId] = useState<number | null>(null);
    const [tempVerTitle, setTempVerTitle] = useState("");
    
    // Refs
    const fileInputRefs = useRef<{[key: string]: HTMLInputElement | null}>({});

    // Reset local state when record changes via navigation
    useEffect(() => {
        setTempTitle(record.summaryTitle || "");
        setIsEditingTitle(false);
        setIsPlaying(false);
        setCurrentTime("00:00");
        setVersions([]); // Reset versions for new record demo
        setActiveVerIdx(-1);
    }, [record.id]);

    const handleChapterClick = (time: string) => {
        setCurrentTime(time);
        setIsPlaying(true);
    };

    const handleCharacterAvatarUpload = (charId: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCharacters(prev => prev.map(c => 
                    c.id === charId ? { ...c, avatar: reader.result as string } : c
                ));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCharacterNameChange = (charId: string, newName: string) => {
        setCharacters(prev => prev.map(c => 
            c.id === charId ? { ...c, name: newName } : c
        ));
    };

    const handleAddCharacter = (role: string) => {
        const newChar: Character = {
            id: `new_${Date.now()}`,
            role: role,
            name: role, // Default name matches role
            avatar: null
        };
        setCharacters([...characters, newChar]);
        setIsAddingChar(false);
    };

    const handleGenerate = () => {
        setIsGenerating(true);
        // Simulate API call delay
        setTimeout(() => {
            const newId = versions.length + 1;
            const newVersion: StoryVersion = {
                id: newId,
                title: `故事版 V${newId}`,
                style: ART_STYLES.find(s => s.id === selectedStyle)?.label || '默认',
                timestamp: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
                scenes: record.analysis?.scenes?.map(s => ({
                    ...s,
                    imageUrl: `https://picsum.photos/800/600?seed=${s.id}_${newId}_${selectedStyle}`,
                    isGenerated: true
                })) || [],
                coverImage: `https://picsum.photos/300/400?seed=cover_${newId}`
            };
            
            setVersions([...versions, newVersion]);
            setActiveVerIdx(versions.length); 
            setIsGenerating(false);
        }, 2500);
    };

    const handleSubmitFeedback = () => {
        if(!feedbackText.trim()) return;
        setHasSubmittedFeedback(true);
        setIsFeedbackModalOpen(false);
        setAnalysisVersion(prev => prev + 1);
        setFeedbackText(""); // clear or keep depending on UX, clearing for now
        // In real app, send to API here
    };

    const calculatePrintPrice = () => {
        let base = 29.9;
        if (printConfig.size === 'A4') base += 10;
        if (printConfig.paper === 'coated') base += 5;
        if (printConfig.hasCover) base += 28;
        return base.toFixed(1);
    };

    const handlePrintOrder = () => {
        setOrderStatus('processing');
        setTimeout(() => {
            setOrderStatus('success');
            setTimeout(() => {
                setOrderStatus('idle');
                setIsPrintModalOpen(false);
            }, 2000);
        }, 2000);
    };

    // --- Title Editing Handlers ---
    const handleSaveTitle = () => {
        if (tempTitle.trim() && tempTitle !== record.summaryTitle) {
            onUpdateTitle?.(record.id, tempTitle);
        }
        setIsEditingTitle(false);
    };

    const handleSaveVerTitle = () => {
        if (editingVerId !== null && tempVerTitle.trim()) {
            setVersions(prev => prev.map(v => 
                v.id === editingVerId ? { ...v, title: tempVerTitle } : v
            ));
        }
        setEditingVerId(null);
    };

    const currentScenes = activeVerIdx >= 0 ? versions[activeVerIdx].scenes : record.analysis?.scenes || [];

    return (
        <div className="fixed inset-0 z-[100] bg-[#fcfaf7] animate-slide-up flex flex-col h-full">
            
            {/* --- HEADER (Fixed) with Nav & Editing --- */}
            <div className="absolute top-0 left-0 right-0 h-20 bg-[#fcfaf7]/90 backdrop-blur-md z-30 flex items-end pb-4 px-4 justify-between border-b border-gray-100/50">
                 <button onClick={onClose} className="p-2 bg-white rounded-full border border-gray-200 text-gray-600 active:scale-95 transition-transform flex-shrink-0">
                     <ChevronDown size={20} />
                 </button>
                 
                 <div className="flex-1 px-4 flex items-center justify-center gap-2">
                     {/* Prev Button */}
                     <button 
                        onClick={onPrev} 
                        disabled={!hasPrev}
                        className={`p-1.5 rounded-full transition-colors ${hasPrev ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-200 cursor-not-allowed'}`}
                     >
                         <ChevronLeft size={20} />
                     </button>

                     <div className="text-center min-w-[120px] max-w-[200px]">
                        {isEditingTitle ? (
                            <div className="flex items-center gap-1">
                                <input 
                                    autoFocus
                                    value={tempTitle}
                                    onChange={(e) => setTempTitle(e.target.value)}
                                    onBlur={handleSaveTitle}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                                    className="w-full text-sm font-black text-slate-800 text-center bg-white border border-indigo-200 rounded-lg px-2 py-1 outline-none shadow-sm"
                                />
                                <button onMouseDown={handleSaveTitle} className="text-green-500"><Check size={16}/></button>
                            </div>
                        ) : (
                             <div className="group flex items-center justify-center gap-1.5 cursor-pointer" onClick={() => setIsEditingTitle(true)}>
                                 <h1 className="text-sm font-black text-slate-800 line-clamp-1">
                                    {record.summaryTitle || "未命名的故事"}
                                 </h1>
                                 <Edit2 size={12} className="text-gray-300 group-hover:text-indigo-500 transition-colors" />
                             </div>
                        )}
                         <p className="text-[10px] text-gray-400 font-bold mt-0.5">{new Date(record.timestamp).toLocaleDateString()}</p>
                     </div>

                     {/* Next Button */}
                     <button 
                        onClick={onNext} 
                        disabled={!hasNext}
                        className={`p-1.5 rounded-full transition-colors ${hasNext ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-200 cursor-not-allowed'}`}
                     >
                         <ChevronRight size={20} />
                     </button>
                 </div>

                 <div className="flex items-center gap-2 flex-shrink-0">
                    <button 
                        onClick={() => onToggleFavorite?.(record.id)}
                        className={`p-2 rounded-full border active:scale-95 transition-transform ${record.isFavorited ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-white border-gray-200 text-gray-400'}`}
                    >
                        <Heart size={18} fill={record.isFavorited ? "currentColor" : "none"} />
                    </button>
                 </div>
            </div>

            {/* --- SCROLLABLE CONTENT --- */}
            <div className="flex-1 overflow-y-auto pt-20 pb-24 no-scrollbar relative">
                
                {/* 1. COMPACT PLAYER */}
                <CompactPlayer 
                    isPlaying={isPlaying} 
                    currentTime={currentTime}
                    duration={record.duration} 
                    onToggle={() => setIsPlaying(!isPlaying)} 
                />

                {/* 2. CHAPTERS */}
                {record.analysis?.chapters && (
                    <SmartChapters 
                        chapters={record.analysis.chapters} 
                        onChapterClick={handleChapterClick}
                    />
                )}

                {/* 3. TABS */}
                <div className="px-6 mt-8 border-b border-gray-100 flex gap-6 sticky top-0 bg-[#fcfaf7] z-20 pt-2">
                    {[
                        { id: 'insight', label: '智能概览' },
                        { id: 'storybook', label: '故事绘本', isSpecial: true }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`pb-3 text-sm font-bold relative transition-colors ${
                                activeTab === tab.id 
                                ? (tab.isSpecial ? 'text-indigo-600' : 'text-slate-800') 
                                : 'text-gray-400'
                            }`}
                        >
                            {tab.isSpecial && <Sparkles size={12} className="inline mr-1 -mt-0.5" />}
                            {tab.label}
                            {activeTab === tab.id && (
                                <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-1 rounded-full ${tab.isSpecial ? 'bg-indigo-600' : 'bg-orange-500'}`}></div>
                            )}
                        </button>
                    ))}
                </div>

                <div className="p-6">
                    {/* TAB 1: INSIGHT */}
                    {activeTab === 'insight' && record.analysis && (
                        <div className="animate-fade-in space-y-6">
                            
                            {/* Version Indicator */}
                            <div className="flex justify-between items-center text-[10px] text-gray-400 px-1">
                                <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
                                    <BrainCircuit size={10} /> 分析版本 V{analysisVersion}.0
                                </span>
                                {analysisVersion > 1 && (
                                    <button className="flex items-center gap-1 text-indigo-500 font-bold">
                                        <History size={10} /> 查看历史
                                    </button>
                                )}
                            </div>

                            {/* Plot Summary */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <BookOpen size={12}/> 剧情梗概
                                </h3>
                                <p className="text-sm leading-relaxed text-slate-600 font-medium">
                                    {record.analysis.plotSummary}
                                </p>
                            </div>

                            {/* Cast */}
                            {record.analysis.cast && (
                                <div>
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <Users size={12}/> 登场角色
                                    </h3>
                                    <div className="flex gap-2">
                                        {record.analysis.cast.map((role, i) => (
                                            <span key={i} className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-bold">
                                                {role}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Emotion Graph */}
                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <TrendingUp size={12} /> 情绪曲线
                                </h3>
                                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                                    <EmotionChart data={record.analysis.emotionalTrend || []} />
                                </div>
                            </div>

                            {/* Derived Clips */}
                            {record.analysis.derivedClips && (
                                <DerivedCards clips={record.analysis.derivedClips} />
                            )}

                            {/* FOOTER: FEEDBACK TRIGGER */}
                            <div className="mt-12 border-t border-gray-100 pt-6">
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] text-gray-400">AI 分析可能存在偏差</p>
                                    <button 
                                        onClick={() => !hasSubmittedFeedback && setIsFeedbackModalOpen(true)}
                                        disabled={hasSubmittedFeedback}
                                        className={`text-xs font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-sm transition-colors border
                                            ${hasSubmittedFeedback 
                                                ? 'bg-green-50 text-green-600 border-green-200 cursor-default' 
                                                : 'bg-white text-slate-500 border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        {hasSubmittedFeedback ? (
                                            <><Check size={14} /> 已反馈</>
                                        ) : (
                                            <><MessageSquareWarning size={14} /> 报错/重新分析</>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: STORYBOOK */}
                    {activeTab === 'storybook' && (
                        <div className="animate-fade-in flex flex-col min-h-[50vh]">
                             
                             {/* STORYBOOK SUB-TABS (Versions) */}
                             {versions.length > 0 && (
                                 <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6 pb-2">
                                     {versions.map((v, i) => (
                                         editingVerId === i ? (
                                             <div key={v.id} className="flex-shrink-0 flex items-center gap-1 bg-indigo-50 border border-indigo-200 rounded-xl px-2 py-1">
                                                <input 
                                                    autoFocus
                                                    value={tempVerTitle}
                                                    onChange={(e) => setTempVerTitle(e.target.value)}
                                                    onBlur={handleSaveVerTitle}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveVerTitle()}
                                                    className="w-20 bg-transparent text-xs font-bold text-indigo-700 outline-none"
                                                />
                                                <button onMouseDown={handleSaveVerTitle} className="text-indigo-500"><Check size={12}/></button>
                                             </div>
                                         ) : (
                                             <button 
                                                key={v.id}
                                                onClick={() => setActiveVerIdx(i)}
                                                className={`
                                                    flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 group
                                                    ${activeVerIdx === i 
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200' 
                                                        : 'bg-white text-slate-600 border-gray-100'
                                                    }
                                                `}
                                             >
                                                 <BookOpen size={12} />
                                                 {v.title}
                                                 {activeVerIdx === i && (
                                                     <div 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingVerId(i);
                                                            setTempVerTitle(v.title);
                                                        }}
                                                        className="ml-1 p-1 bg-white/20 rounded-full hover:bg-white/30 cursor-pointer"
                                                     >
                                                        <Edit2 size={8} />
                                                     </div>
                                                 )}
                                             </button>
                                         )
                                     ))}
                                     <button 
                                        onClick={() => setActiveVerIdx(-1)}
                                        className={`
                                            flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2
                                            ${activeVerIdx === -1 
                                                ? 'bg-indigo-50 text-indigo-600 border-indigo-200' 
                                                : 'bg-white text-slate-400 border-gray-100'
                                            }
                                        `}
                                     >
                                         <Plus size={12} />
                                         新创作
                                     </button>
                                 </div>
                             )}

                            {/* Scenes List */}
                            {currentScenes.length > 0 ? (
                                <div className="space-y-4">
                                    {currentScenes.map((scene, idx) => (
                                        <SceneCard key={idx} scene={scene} index={idx} hasGenerated={activeVerIdx >= 0} />
                                    ))}
                                    
                                    {/* --- ONE-CLICK PRINT BUTTON (Only visible after generation) --- */}
                                    {activeVerIdx >= 0 && (
                                        <div className="mt-8 pt-4 border-t border-dashed border-gray-200">
                                            <button 
                                                onClick={() => setIsPrintModalOpen(true)}
                                                className="w-full py-4 bg-gradient-to-r from-orange-400 to-rose-500 text-white rounded-2xl shadow-xl shadow-orange-100 flex items-center justify-center gap-2 active:scale-95 transition-all group"
                                            >
                                                <Printer size={20} className="group-hover:animate-bounce" />
                                                <span className="font-black text-sm">✨ 定制实体绘本 (一键打印)</span>
                                            </button>
                                            <p className="text-center text-[10px] text-gray-400 mt-2">支持全国包邮 · 赠送精美相框</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-10 text-gray-400 text-xs">
                                    暂无分镜数据
                                </div>
                            )}

                             {/* GENERATOR WIZARD (When Creating New) */}
                             {activeVerIdx === -1 && (
                                <div className="mt-8 bg-white rounded-3xl p-6 shadow-lg border border-gray-100 relative overflow-hidden">
                                    
                                    <div className="flex items-center gap-2 mb-6">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                                            <Wand2 size={14} />
                                        </div>
                                        <h3 className="font-black text-slate-800 text-sm">定制您的专属绘本</h3>
                                    </div>

                                    {/* 1. Style Selector */}
                                    <div className="mb-6">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">第一步：选择画风</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {ART_STYLES.map(style => (
                                                <button
                                                    key={style.id}
                                                    onClick={() => setSelectedStyle(style.id)}
                                                    className={`
                                                        p-3 rounded-xl text-xs font-bold border text-left transition-all flex items-center justify-between
                                                        ${selectedStyle === style.id ? style.color + ' ring-1 ring-offset-1' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'}
                                                    `}
                                                >
                                                    {style.label}
                                                    {selectedStyle === style.id && <Check size={12} />}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* 2. Character Config (Horizontal Scroll) */}
                                    <div className="mb-6">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase">第二步：主角设定</label>
                                            <span className="text-[9px] text-gray-300">左右滑动选择</span>
                                        </div>
                                        
                                        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 snap-x">
                                            {characters.map(char => (
                                                <div key={char.id} className="snap-start flex-shrink-0 w-20 flex flex-col items-center gap-2 group relative">
                                                    {/* Avatar */}
                                                    <div 
                                                        onClick={() => fileInputRefs.current[char.id]?.click()}
                                                        className="w-20 h-20 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-center cursor-pointer hover:border-indigo-300 relative overflow-hidden transition-all shadow-sm"
                                                    >
                                                        {char.avatar ? (
                                                            <img src={char.avatar} className="w-full h-full object-cover" alt="avatar" />
                                                        ) : (
                                                            <div className="flex flex-col items-center gap-1 text-gray-300">
                                                                <Camera size={20} />
                                                            </div>
                                                        )}
                                                        
                                                        {/* Role Tag Overlay */}
                                                        <div className="absolute bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm py-0.5 text-center border-t border-gray-100">
                                                            <span className="text-[9px] font-bold text-slate-600">{char.role}</span>
                                                        </div>

                                                        <input 
                                                            type="file" 
                                                            ref={el => fileInputRefs.current[char.id] = el}
                                                            className="hidden" 
                                                            accept="image/*" 
                                                            onChange={(e) => handleCharacterAvatarUpload(char.id, e)} 
                                                        />
                                                    </div>

                                                    {/* Name Input */}
                                                    <input 
                                                        type="text" 
                                                        value={char.name}
                                                        onChange={(e) => handleCharacterNameChange(char.id, e.target.value)}
                                                        className="w-full text-center text-xs font-bold text-slate-700 bg-transparent outline-none placeholder:text-gray-300 focus:text-indigo-600"
                                                        placeholder="名字"
                                                    />

                                                    {/* Delete (only for non-defaults) */}
                                                    {!char.isDefault && (
                                                        <button 
                                                            onClick={() => setCharacters(characters.filter(c => c.id !== char.id))}
                                                            className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full text-gray-400 hover:text-red-500 shadow-md border border-gray-100 flex items-center justify-center"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}

                                            {/* Add Button Card */}
                                            <div className="snap-start flex-shrink-0 w-20 h-20 flex flex-col items-center gap-2">
                                                <button 
                                                    onClick={() => setIsAddingChar(true)}
                                                    className="w-20 h-20 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-1 text-gray-300 hover:text-indigo-500 hover:border-indigo-200 hover:bg-indigo-50 transition-all"
                                                >
                                                    <Plus size={24} />
                                                    <span className="text-[9px] font-bold">添加</span>
                                                </button>
                                            </div>
                                        </div>
                                        
                                        {/* Add Character Selection Panel */}
                                        {isAddingChar && (
                                            <div className="mt-2 bg-white p-3 rounded-2xl border border-indigo-100 shadow-sm animate-fade-in">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-[10px] font-bold text-gray-500">选择亲属关系</span>
                                                    <button onClick={() => setIsAddingChar(false)}><X size={14} className="text-gray-400"/></button>
                                                </div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    {FAMILY_ROLES.map(role => (
                                                        <button 
                                                            key={role}
                                                            onClick={() => handleAddCharacter(role)}
                                                            className="text-[10px] font-bold py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                                                        >
                                                            {role}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        
                                        <p className="text-[9px] text-gray-400 mt-2 px-1">
                                            提示：AI将根据上传的照片和角色设定生成一致的形象。
                                        </p>
                                    </div>

                                    {/* 3. Generate Action */}
                                    <div className="pt-4 border-t border-gray-50">
                                        <button 
                                            onClick={handleGenerate}
                                            disabled={isGenerating}
                                            className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-black shadow-lg shadow-slate-200 flex items-center justify-center gap-2 active:scale-95 transition-all"
                                        >
                                            {isGenerating ? <RotateCw size={16} className="animate-spin" /> : <Palette size={16} />}
                                            {isGenerating ? '正在绘制魔法...' : '开始生成绘本'} 
                                            {!isGenerating && <span className="text-[10px] font-normal opacity-70 bg-white/20 px-2 py-0.5 rounded-full">-20 豆</span>}
                                        </button>
                                    </div>
                                </div>
                             )}
                        </div>
                    )}
                </div>
            </div>

            {/* --- FEEDBACK MODAL --- */}
            {isFeedbackModalOpen && (
                <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white w-full max-w-xs rounded-3xl shadow-2xl p-6 relative animate-slide-up">
                        <button 
                            onClick={() => setIsFeedbackModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-300 hover:text-gray-600"
                        >
                            <X size={20} />
                        </button>
                        
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                                <AlertTriangle size={20} />
                            </div>
                            <h3 className="font-black text-slate-800">反馈给 AI</h3>
                        </div>
                        
                        <p className="text-xs text-gray-500 mb-4 font-medium">
                            请告诉我们哪里出错了，您的反馈将帮助 AI 立即重新分析本条录音。
                            <span className="block mt-1 text-orange-500 text-[10px]">* 每条录音仅限反馈一次</span>
                        </p>

                        <div className="flex flex-wrap gap-2 mb-3">
                            {['说话人识别错误', '文字转录错误', '情绪判断不准'].map(tag => (
                                <button 
                                    key={tag}
                                    onClick={() => setFeedbackText(prev => (prev ? prev + '，' : '') + tag)}
                                    className="text-[10px] bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg text-gray-600 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600 transition-colors"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>

                        <textarea 
                            value={feedbackText}
                            onChange={(e) => setFeedbackText(e.target.value)}
                            placeholder="请描述具体问题，例如：把外婆的声音识别成了奶奶..."
                            className="w-full h-24 bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-slate-700 outline-none focus:border-orange-300 focus:bg-white resize-none mb-4"
                        />

                        <button 
                            onClick={handleSubmitFeedback}
                            disabled={!feedbackText.trim()}
                            className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${feedbackText.trim() ? 'bg-orange-500 text-white shadow-lg shadow-orange-200 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                        >
                            <Send size={16} /> 提交并重新分析
                        </button>
                    </div>
                </div>
            )}

            {/* --- PRINT CONFIG MODAL --- */}
            {isPrintModalOpen && (
                <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-6 animate-fade-in">
                    <div className="bg-white w-full sm:max-w-sm rounded-t-[32px] sm:rounded-3xl shadow-2xl p-6 relative animate-slide-up max-h-[90vh] overflow-y-auto">
                        <button 
                            onClick={() => setIsPrintModalOpen(false)}
                            className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200"
                        >
                            <X size={18} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                                <Printer size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-slate-800">定制实体绘本</h3>
                                <p className="text-xs text-gray-400 font-bold">VoiceBud 官方制作 · 永久珍藏</p>
                            </div>
                        </div>

                        {/* Order Success State */}
                        {orderStatus === 'success' ? (
                            <div className="py-10 text-center animate-fade-in">
                                <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 size={40} />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-2">订单提交成功！</h3>
                                <p className="text-sm text-gray-500">绘本将很快寄送到您的手中。</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* 1. Specs */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 flex items-center gap-1.5"><LayoutTemplate size={12}/> 规格选择</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {(['1up', '2up', '4up'] as const).map(l => (
                                            <button
                                                key={l}
                                                onClick={() => setPrintConfig({...printConfig, layout: l})}
                                                className={`py-2 rounded-xl text-xs font-bold border transition-all ${printConfig.layout === l ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-gray-200 text-gray-500'}`}
                                            >
                                                {l === '1up' ? '单页1图' : l === '2up' ? '单页2图' : '单页4图'}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 2. Paper & Cover */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 flex items-center gap-1.5"><FileText size={12}/> 纸张与尺寸</label>
                                        <div className="flex flex-col gap-2">
                                            <button 
                                                onClick={() => setPrintConfig(p => ({...p, size: p.size === 'A4' ? 'A5' : 'A4'}))}
                                                className="flex justify-between items-center px-3 py-2 bg-gray-50 rounded-xl text-xs font-bold text-slate-700 border border-gray-100"
                                            >
                                                <span>{printConfig.size}</span>
                                                <span className="text-[9px] text-gray-400">切换</span>
                                            </button>
                                            <button 
                                                onClick={() => setPrintConfig(p => ({...p, paper: p.paper === 'coated' ? 'matte' : 'coated'}))}
                                                className="flex justify-between items-center px-3 py-2 bg-gray-50 rounded-xl text-xs font-bold text-slate-700 border border-gray-100"
                                            >
                                                <span>{printConfig.paper === 'coated' ? '高清铜版纸' : '护眼哑粉纸'}</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 flex items-center gap-1.5"><BookOpen size={12}/> 精装封皮</label>
                                        <button 
                                            onClick={() => setPrintConfig(p => ({...p, hasCover: !p.hasCover}))}
                                            className={`w-full h-[76px] rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${printConfig.hasCover ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-400'}`}
                                        >
                                            {printConfig.hasCover ? <CheckCircle2 size={20}/> : <X size={20}/>}
                                            <span className="text-xs font-bold">{printConfig.hasCover ? '需要精装' : '简装本'}</span>
                                        </button>
                                    </div>
                                </div>

                                {/* 3. Address */}
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 flex items-center gap-1.5"><MapPin size={12}/> 邮寄地址</label>
                                    <textarea 
                                        value={printConfig.address}
                                        onChange={(e) => setPrintConfig({...printConfig, address: e.target.value})}
                                        className="w-full h-20 bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs font-medium text-slate-700 outline-none focus:bg-white focus:border-indigo-300 resize-none"
                                        placeholder="请输入详细收货地址..."
                                    />
                                </div>

                                {/* 4. Total & Submit */}
                                <div className="pt-4 border-t border-gray-100">
                                    <div className="flex justify-between items-end mb-4">
                                        <div className="text-xs text-gray-500">
                                            预计费用 <span className="text-[10px] bg-gray-100 px-1 rounded">免运费</span>
                                        </div>
                                        <div className="text-2xl font-black text-slate-800 flex items-baseline gap-1">
                                            <span className="text-sm font-bold">¥</span>
                                            {calculatePrintPrice()}
                                        </div>
                                    </div>
                                    <button 
                                        onClick={handlePrintOrder}
                                        disabled={orderStatus === 'processing'}
                                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-slate-200 active:scale-95 transition-all"
                                    >
                                        {orderStatus === 'processing' ? (
                                            <>
                                                <RefreshCcw size={18} className="animate-spin" /> 处理中...
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingBag size={18} /> 立即支付并打印
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecordDetailView;
