
import React, { useState, useMemo, useEffect } from 'react';
import { RecordItem } from '../types';
import { 
  X, Play, Pause, ChevronLeft, 
  Candy, Flame, Umbrella, Sprout, Sparkles, 
  Music, Smile, Zap, CloudRain, Star, Circle, Heart, CircleHelp
} from 'lucide-react';

interface DailyPulseViewProps {
    dateKey: string;
    records: RecordItem[];
    onClose: () => void;
    onRecordClick?: (record: RecordItem) => void; 
    onToggleFavorite: (id: string) => void;
}

// --- MOOD CONFIG (Glass Marbles) ---
const MOOD_FILTERS = [
    { id: 'all', label: '全部', icon: Sparkles, gradient: 'from-amber-300 to-orange-400', shadow: 'shadow-orange-200', ring: 'ring-orange-200' },
    { id: 'sweet', label: '心尖糖', icon: Candy, gradient: 'from-pink-300 to-rose-400', shadow: 'shadow-pink-200', ring: 'ring-pink-200' },
    { id: 'funny', label: '小煤球', icon: Flame, gradient: 'from-slate-400 to-slate-600', shadow: 'shadow-slate-300', ring: 'ring-slate-300' },
    { id: 'sad', label: '小雨伞', icon: Umbrella, gradient: 'from-sky-300 to-blue-500', shadow: 'shadow-blue-200', ring: 'ring-blue-200' },
    { id: 'growth', label: '新嫩芽', icon: Sprout, gradient: 'from-emerald-300 to-teal-500', shadow: 'shadow-emerald-200', ring: 'ring-emerald-200' },
];

// Helper to map record mood/type to jar category
const getCategory = (r: RecordItem) => {
    const mood = r.mood?.toLowerCase() || '';
    if (r.type === 'laugh' || mood.includes('excit') || mood.includes('funny') || mood.includes('joy')) return 'funny';
    if (mood.includes('lov') || mood.includes('happy') || mood.includes('sweet')) return 'sweet';
    if (mood.includes('sad') || mood.includes('cry') || mood.includes('frustrat') || r.type === 'emotion') return 'sad';
    if (r.type === 'logic' || mood.includes('curious') || mood.includes('proud') || r.isMilestone) return 'growth';
    return 'sweet'; // Fallback
};

// --- SUB-COMPONENT: MEMORY TICKET ---
const MemoryTicket: React.FC<{ 
    record: RecordItem, 
    isPlaying: boolean,
    onPlayToggle: (e: React.MouseEvent) => void,
    onToggleFavorite: (e: React.MouseEvent) => void
}> = ({ record, isPlaying, onPlayToggle, onToggleFavorite }) => {
    
    const categoryId = getCategory(record);
    const categoryConfig = MOOD_FILTERS.find(j => j.id === categoryId) || MOOD_FILTERS[1];
    const MoodIcon = categoryConfig.icon;

    // Mapping gradient to simple text colors for the ticket UI
    const accentColor = 
        categoryId === 'sweet' ? 'text-pink-500' :
        categoryId === 'funny' ? 'text-slate-600' :
        categoryId === 'sad' ? 'text-blue-500' :
        categoryId === 'growth' ? 'text-emerald-500' : 'text-amber-500';
    
    const accentBg = 
         categoryId === 'sweet' ? 'bg-pink-50' :
         categoryId === 'funny' ? 'bg-slate-100' :
         categoryId === 'sad' ? 'bg-blue-50' :
         categoryId === 'growth' ? 'bg-emerald-50' : 'bg-amber-50';

    return (
        <div 
            className={`
                relative w-full bg-[#fffdf5] rounded-2xl shadow-sm border border-[#e8e4d9] mb-3
                transition-all duration-300 group overflow-hidden
                ${isPlaying ? 'ring-1 ring-orange-200 shadow-md' : 'hover:shadow-md'}
            `}
        >
            {/* Paper Texture Overlay (Subtle) */}
            <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#d4d0c2 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>
            
            {/* Left Accent Bar */}
            <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accentBg.replace('50', '300')}`}></div>

            <div className="relative z-10 p-4 flex gap-3 items-center">
                
                {/* Left: Mood Icon */}
                <div className={`
                    w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center 
                    ${accentBg} ${accentColor} border border-white/50 shadow-sm
                `}>
                    <MoodIcon 
                        size={18} 
                        className={`
                            ${categoryId === 'funny' ? 'animate-bounce' : ''}
                            ${categoryId === 'sweet' ? 'animate-pulse' : ''}
                        `} 
                    />
                </div>

                {/* Middle: Content */}
                <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-bold text-slate-800 font-serif leading-snug mb-1.5 line-clamp-2 ${isPlaying ? 'text-orange-600' : ''}`}>
                        “{record.transcript || record.summaryTitle}”
                    </h3>
                    
                    <div className="flex items-center gap-2">
                         <span className="text-[10px] font-medium text-gray-400 bg-white/60 px-1.5 py-0.5 rounded border border-gray-100">
                             {new Date(record.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                         </span>
                         {record.tags?.slice(0, 1).map(tag => (
                             <span key={tag} className="text-[10px] font-medium text-gray-400 opacity-80">
                                 {tag}
                             </span>
                         ))}
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1 pl-2">
                    {/* Favorite */}
                    <button 
                        onClick={onToggleFavorite}
                        className={`
                            w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90
                            ${record.isFavorited 
                                ? 'text-rose-500' 
                                : 'text-gray-300 hover:text-rose-300'
                            }
                        `}
                    >
                        <Heart size={18} fill={record.isFavorited ? "currentColor" : "none"} />
                    </button>

                    {/* Play Button - Simple Toggle */}
                    <button 
                        onClick={onPlayToggle}
                        className={`
                            w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm active:scale-95 ml-1
                            ${isPlaying 
                                ? 'bg-slate-800 text-white shadow-slate-200' 
                                : 'bg-white text-slate-800 border border-gray-100 hover:bg-slate-50'
                            }
                        `}
                    >
                        {isPlaying ? (
                            <div className="flex gap-0.5 items-center justify-center h-3">
                                <span className="w-1 h-3 bg-white rounded-full animate-pulse"></span>
                                <span className="w-1 h-2 bg-white rounded-full animate-pulse delay-75"></span>
                                <span className="w-1 h-3 bg-white rounded-full animate-pulse delay-150"></span>
                            </div>
                        ) : (
                            <Play size={16} fill="currentColor" className="ml-0.5"/>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- MAIN VIEW ---
const DailyPulseView: React.FC<DailyPulseViewProps> = ({ dateKey, records, onClose, onToggleFavorite }) => {
    const [selectedMood, setSelectedMood] = useState('all');
    const [playingRecordId, setPlayingRecordId] = useState<string | null>(null);
    const [isHelpOpen, setIsHelpOpen] = useState(false);

    // Filter Records
    const filteredRecords = useMemo(() => {
        if (selectedMood === 'all') return records;
        return records.filter(r => getCategory(r) === selectedMood);
    }, [records, selectedMood]);

    const handlePlayToggle = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (playingRecordId === id) {
            setPlayingRecordId(null);
        } else {
            setPlayingRecordId(id);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] bg-[#fcfaf7] animate-slide-up flex flex-col">
            
            {/* 1. Header & Glass Marble Filters */}
            <div className="relative z-20 bg-[#fcfaf7] pb-2">
                {/* Navbar */}
                <div className="pt-14 px-5 pb-4 flex items-center justify-between">
                    <button 
                        onClick={onClose} 
                        className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-600 transition-colors active:scale-95"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div className="flex items-center gap-2">
                        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                            {dateKey} <span className="text-gray-300">|</span> 记忆脉搏
                        </h2>
                        <button 
                            onClick={() => setIsHelpOpen(true)}
                            className="p-1 rounded-full text-gray-300 hover:text-orange-500 hover:bg-orange-50 transition-colors"
                        >
                            <CircleHelp size={16} />
                        </button>
                    </div>
                    <div className="w-8"></div> {/* Spacer */}
                </div>

                {/* The Glass Marble Shelf */}
                <div className="px-5">
                    <div className="flex justify-between items-start pt-2 pb-4">
                        {MOOD_FILTERS.map((marble) => {
                            const isSelected = selectedMood === marble.id;
                            const Icon = marble.icon;
                            return (
                                <button
                                    key={marble.id}
                                    onClick={() => setSelectedMood(marble.id)}
                                    className="flex flex-col items-center gap-2 group"
                                >
                                    {/* The Marble Sphere */}
                                    <div className={`
                                        relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                                        bg-gradient-to-br ${marble.gradient}
                                        ${isSelected ? `scale-110 shadow-lg ${marble.shadow} ring-2 ring-offset-2 ring-offset-[#fcfaf7] ${marble.ring}` : 'opacity-60 grayscale-[0.3] scale-95'}
                                    `}>
                                        {/* Glass Reflection Highlight */}
                                        <div className="absolute top-1 left-2 w-4 h-2 bg-white/40 rounded-[100%] rotate-[-45deg] blur-[0.5px]"></div>
                                        <div className="absolute bottom-1 right-2 w-3 h-3 bg-black/10 rounded-full blur-sm"></div>
                                        
                                        {/* Icon Inside Glass */}
                                        <Icon 
                                            size={18} 
                                            className={`text-white relative z-10 drop-shadow-sm ${isSelected ? 'scale-110' : ''}`} 
                                            strokeWidth={2.5}
                                        />
                                    </div>
                                    
                                    {/* Label */}
                                    <span className={`
                                        text-[10px] font-bold transition-colors
                                        ${isSelected ? 'text-slate-800' : 'text-gray-300'}
                                    `}>
                                        {marble.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 2. Ticket List */}
            <div className="flex-1 overflow-y-auto px-5 pb-24 bg-[#fcfaf7]">
                
                {filteredRecords.length > 0 ? (
                    <div className="animate-fade-in">
                        <div className="text-center mb-5 opacity-40">
                            <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase flex items-center justify-center gap-2">
                                <span className="w-8 h-[1px] bg-gray-300"></span>
                                {filteredRecords.length} MARBLES FOUND
                                <span className="w-8 h-[1px] bg-gray-300"></span>
                            </p>
                        </div>
                        
                        {filteredRecords.map(item => (
                            <MemoryTicket 
                                key={item.id} 
                                record={item} 
                                isPlaying={playingRecordId === item.id}
                                onPlayToggle={(e) => handlePlayToggle(e, item.id)}
                                onToggleFavorite={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                            />
                        ))}

                        <div className="h-12"></div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60 -mt-20 animate-fade-in">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
                            <Circle size={32} className="text-gray-300" strokeWidth={1.5} />
                        </div>
                        <p className="text-sm font-bold text-gray-500">这个罐子是空的哦</p>
                    </div>
                )}
            </div>

            {/* 3. HELP MODAL */}
            {isHelpOpen && (
                <div className="fixed inset-0 z-[70] bg-black/20 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in" onClick={() => setIsHelpOpen(false)}>
                    <div className="bg-white rounded-[2rem] p-6 shadow-2xl max-w-xs w-full animate-slide-up" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-black text-slate-800">关于情绪玻璃球</h3>
                            <button onClick={() => setIsHelpOpen(false)}><X size={20} className="text-gray-400"/></button>
                        </div>
                        <div className="space-y-4">
                            {[
                                { id: 'sweet', label: '心尖糖', desc: '温馨、撒娇、表白时刻', icon: Candy, color: 'text-pink-500', bg: 'bg-pink-50' },
                                { id: 'funny', label: '小煤球', desc: '搞笑、捣乱、崩溃现场', icon: Flame, color: 'text-slate-600', bg: 'bg-slate-100' },
                                { id: 'sad', label: '小雨伞', desc: '哭闹、受伤、求安慰', icon: Umbrella, color: 'text-blue-500', bg: 'bg-blue-50' },
                                { id: 'growth', label: '新嫩芽', desc: '童言无忌、奇怪知识、成长', icon: Sprout, color: 'text-emerald-600', bg: 'bg-emerald-50' }
                            ].map(j => (
                                <div key={j.id} className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${j.bg}`}>
                                        <j.icon size={18} className={j.color} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{j.label}</p>
                                        <p className="text-xs text-gray-400 font-medium">{j.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button 
                            onClick={() => setIsHelpOpen(false)} 
                            className="mt-8 w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-lg shadow-slate-200"
                        >
                            明白了
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DailyPulseView;
