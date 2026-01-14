
// ... (imports remain similar, keeping existing content)
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { RecordItem, TimelineParams, RecordType, FullRecording } from '../types';
import { MOCK_FULL_RECORDINGS } from '../constants';
import RecordDetailView from './RecordDetailView';
import DailyPulseView from './DailyPulseView'; // IMPORT NEW COMPONENT
import { 
  Play, Sparkles, Smile, Quote, Trophy, 
  Search, History, Heart,
  BrainCircuit, Mic2, Music,
  ChevronDown, CalendarDays, Layers, Filter, Check, Star,
  X, ArrowRight, Loader2, Sparkle, Gift, Archive, ChevronLeft,
  CassetteTape, FileAudio, Clock, Smartphone, BookOpen, Share2, Wand2,
  Disc, LayoutGrid, ChevronRight, Activity, Frown, Volume2, Image as ImageIcon,
  MessageCircle, PlayCircle
} from 'lucide-react';

interface TimelineViewProps {
  records: RecordItem[];
  initialParams?: TimelineParams | null;
  onClearParams?: () => void;
  onToggleFavorite?: (id: string) => void;
}

// ==========================================
// 1. DESIGN TOKENS & UTILS
// ==========================================
const THEME = {
    bg: 'bg-[#fcfaf7]',
    cardShape: 'rounded-[24px]',
};

// ==========================================
// 2. DAILY PULSE DASHBOARD (New Entry Card)
// ==========================================
const DailyPulseCard: React.FC<{ 
    sparks: RecordItem[], 
    episodes: RecordItem[],
    dateLabel: string,
    onClick: () => void 
}> = ({ sparks, episodes, dateLabel, onClick }) => {
    // 1. Calculate Stats
    const quoteCount = sparks.filter(r => r.type === 'speech' || r.type === 'logic' || r.type === 'quote').length;
    const laughCount = sparks.filter(r => r.type === 'laugh' || r.type === 'humming').length;
    
    const totalDuration = [...sparks, ...episodes].reduce((acc, cur) => acc + cur.duration, 0);
    const companionTime = (totalDuration / 60).toFixed(1); 

    // 2. Determine Mood & Theme
    const isHappyDay = laughCount >= sparks.filter(r => r.type === 'emotion' && r.mood !== 'happy').length;
    
    const theme = isHappyDay 
        ? {
            bg: 'bg-gradient-to-br from-orange-400 via-amber-400 to-rose-400',
            shadow: 'shadow-orange-200',
            textColor: 'text-white',
            badgeBg: 'bg-white/20 border-white/20 text-white',
          }
        : {
            bg: 'bg-gradient-to-br from-blue-400 via-indigo-400 to-purple-400',
            shadow: 'shadow-blue-200',
            textColor: 'text-white',
            badgeBg: 'bg-white/20 border-white/20 text-white',
          };

    // 3. AI Summary
    const summaryText = isHappyDay 
        ? `宝宝今天化身“开心果”，家里充满了${laughCount}次大笑声。`
        : `今天宝宝情绪比较细腻，需要更多的抱抱和倾听。`;

    return (
        <div 
            onClick={onClick}
            className={`
                w-full ${theme.bg} rounded-[32px] p-6 mb-6 shadow-xl ${theme.shadow} 
                relative overflow-hidden group cursor-pointer active:scale-[0.98] transition-all
            `}
        >
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-10 translate-x-10"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/5 rounded-full blur-2xl translate-y-10 -translate-x-10"></div>

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1 opacity-90">
                            <Sparkles size={14} className="text-white animate-pulse" />
                            <span className="text-xs font-bold text-white uppercase tracking-wider">今日成长脉搏</span>
                        </div>
                        <h3 className="text-lg font-black text-white leading-snug pr-8">
                            “{summaryText}”
                        </h3>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                        <ChevronRight size={18} className="text-white" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className={`flex items-center gap-3 p-3 rounded-2xl backdrop-blur-sm border ${theme.badgeBg}`}>
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                            <Quote size={14} className="text-white fill-white" />
                        </div>
                        <div>
                            <p className="text-[10px] opacity-80 font-bold uppercase">金句</p>
                            <p className="text-sm font-black">{quoteCount}</p>
                        </div>
                    </div>
                    <div className={`flex items-center gap-3 p-3 rounded-2xl backdrop-blur-sm border ${theme.badgeBg}`}>
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                            <Smile size={16} className="text-white" />
                        </div>
                        <div>
                            <p className="text-[10px] opacity-80 font-bold uppercase">笑声</p>
                            <p className="text-sm font-black">{laughCount}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// 3. EPISODE CARD (Clean Minimalist Horizontal)
// ==========================================
const EpisodeCard: React.FC<{ item: RecordItem, onClick: () => void }> = ({ item, onClick }) => {
    // Estimate word count: ~3.5 chars per second average for speech
    const wordCount = Math.floor(item.duration * 3.5);
    
    return (
        <div 
            onClick={onClick}
            className={`
                min-w-[160px] w-[160px] h-[90px] bg-white p-4 rounded-[20px] border border-gray-100 shadow-sm 
                flex flex-col justify-center gap-1 cursor-pointer active:scale-95 transition-transform snap-center
            `}
        >
             <h3 className="text-sm font-black text-slate-800 leading-tight line-clamp-2">
                 {item.summaryTitle || item.transcript || "未命名故事"}
             </h3>
             <p className="text-[10px] font-bold text-gray-400 mt-1">
                {wordCount} 字 · {Math.floor(item.duration / 60)}分{item.duration % 60}秒
             </p>
        </div>
    );
};

// ==========================================
// 4. DAILY GROUP (Layout Container)
// ==========================================
const DailyGroup: React.FC<{ 
    dateKey: string, 
    records: RecordItem[],
    onRecordClick: (record: RecordItem) => void,
    onOpenPulse: (sparks: RecordItem[], date: string) => void,
    sectionRef: (el: HTMLDivElement | null) => void
}> = ({ dateKey, records, onRecordClick, onOpenPulse, sectionRef }) => {
    const dateObj = new Date(records[0].timestamp);
    const dateLabel = dateObj.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' });
    
    // Categorize Content
    const episodes = records.filter(r => r.duration > 60); // Type B: Stories (>1 min)
    const sparks = records.filter(r => r.duration <= 60);  // Type A: Sparks

    return (
        <div ref={sectionRef} className="mb-8 scroll-mt-32">
            {/* Date Header */}
            <div className="px-5 mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-slate-800 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-800 tracking-tight">
                        {dateLabel}
                    </h3>
                </div>
            </div>

            {/* 1. DAILY PULSE DASHBOARD */}
            {sparks.length > 0 && (
                <div className="px-5">
                    <DailyPulseCard 
                        sparks={sparks} 
                        episodes={episodes}
                        dateLabel={dateLabel} 
                        onClick={() => onOpenPulse(sparks, dateKey)} 
                    />
                </div>
            )}

            {/* 2. EPISODES LIST (Horizontal Scroll) */}
            {episodes.length > 0 && (
                <div className="mt-4 mb-2">
                    <div className="flex items-center gap-2 mb-3 px-5">
                        <BookOpen size={14} className="text-orange-500" />
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">今日故事卡片</span>
                    </div>
                    {/* Scroll Container */}
                    <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-4 snap-x">
                        {episodes.map(story => (
                            <EpisodeCard key={story.id} item={story} onClick={() => onRecordClick(story)} />
                        ))}
                         {/* Padding element for right side scroll */}
                         <div className="w-2 flex-shrink-0"></div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ==========================================
// 5. CALENDAR OVERLAY & OTHER MODALS
// ==========================================
const CalendarOverlay: React.FC<{
    isOpen: boolean,
    onClose: () => void,
    records: RecordItem[],
    onDateSelect: (dateStr: string) => void
}> = ({ isOpen, onClose, records, onDateSelect }) => {
    if (!isOpen) return null;

    const today = new Date();
    const days = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' });
        
        const count = records.filter(r => {
             const rd = new Date(r.timestamp);
             return rd.getDate() === d.getDate() && rd.getMonth() === d.getMonth();
        }).length;

        days.push({ dateObj: d, dateStr, count });
    }

    return (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm animate-fade-in flex flex-col justify-end" onClick={onClose}>
             <div className="bg-white w-full rounded-t-[32px] p-6 shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                         <CalendarDays className="text-orange-500"/> 记忆日历
                     </h3>
                     <button onClick={onClose} className="p-2 bg-gray-50 rounded-full"><X size={16}/></button>
                 </div>
                 
                 <div className="grid grid-cols-7 gap-2 mb-6">
                     {['日','一','二','三','四','五','六'].map(d => (
                         <div key={d} className="text-center text-xs font-bold text-gray-300 mb-2">{d}</div>
                     ))}
                     
                     {days.map((day, idx) => {
                         let bgClass = 'bg-gray-100 text-gray-400';
                         if (day.count > 0) bgClass = 'bg-orange-100 text-orange-600 font-bold border border-orange-200';
                         if (day.count > 3) bgClass = 'bg-orange-300 text-white font-bold shadow-sm';
                         if (day.count > 6) bgClass = 'bg-orange-500 text-white font-black shadow-md';
                         
                         const isToday = idx === days.length - 1;

                         return (
                             <button 
                                key={idx}
                                onClick={() => {
                                    if (day.count > 0) {
                                        onDateSelect(day.dateObj.toLocaleDateString()); 
                                        onClose();
                                    }
                                }}
                                className={`aspect-square rounded-xl flex flex-col items-center justify-center text-xs relative ${bgClass}`}
                             >
                                 {day.dateObj.getDate()}
                                 {isToday && <div className="absolute -bottom-1 w-1 h-1 bg-indigo-500 rounded-full"></div>}
                             </button>
                         )
                     })}
                 </div>

                 <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold bg-gray-50 px-4 py-2 rounded-full">
                     <span>少</span>
                     <div className="flex gap-1">
                         <div className="w-3 h-3 rounded-full bg-gray-100"></div>
                         <div className="w-3 h-3 rounded-full bg-orange-100"></div>
                         <div className="w-3 h-3 rounded-full bg-orange-300"></div>
                         <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                     </div>
                     <span>多 (记录数)</span>
                 </div>
             </div>
        </div>
    );
};

const TimeCapsuleSidebar: React.FC<{
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    todayRecord?: RecordItem | null
}> = ({ isOpen, setIsOpen, todayRecord }) => {
    if(!isOpen) return null;
    return (
        <>
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[100] animate-fade-in" onClick={() => setIsOpen(false)}></div>
            <div className="fixed inset-y-0 left-0 w-72 bg-white z-[101] shadow-2xl p-6 animate-slide-right flex flex-col">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                        <Gift className="text-orange-500" /> 时光宝盒
                    </h2>
                    <button onClick={() => setIsOpen(false)} className="p-2 bg-gray-50 rounded-full"><X size={16}/></button>
                </div>
                
                <div className="space-y-4">
                     <div className="bg-gradient-to-br from-orange-50 to-rose-50 p-5 rounded-2xl border border-orange-100 shadow-sm">
                         <h3 className="font-bold text-orange-800 mb-2 flex items-center gap-2"><Sparkles size={14}/> 今日胶囊</h3>
                         <p className="text-xs text-orange-600 opacity-80 leading-relaxed">
                             {todayRecord ? "发现1年前的今天，宝宝第一次叫妈妈！快去听听那感动的瞬间。" : "今天暂时没有历史重现哦，去创造新的回忆吧！"}
                         </p>
                     </div>
                </div>
            </div>
        </>
    );
};

const RawRecordsOverlay: React.FC<{
    isOpen: boolean,
    onClose: () => void
}> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[110] bg-[#fcfaf7] animate-slide-up flex flex-col">
             <div className="pt-14 px-5 pb-4 bg-white border-b flex items-center gap-3">
                 <button onClick={onClose}><ChevronLeft/></button>
                 <h2 className="font-bold text-lg">原始录音归档</h2>
             </div>
             <div className="flex-1 p-5 overflow-y-auto">
                 {MOCK_FULL_RECORDINGS.slice(0, 10).map(file => (
                     <div key={file.id} className="bg-white p-4 rounded-xl mb-3 shadow-sm flex items-center gap-3">
                         <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400"><FileAudio size={20}/></div>
                         <div className="flex-1 overflow-hidden">
                             <p className="text-sm font-bold truncate">{file.filename}</p>
                             <p className="text-xs text-gray-400">{file.size}</p>
                         </div>
                     </div>
                 ))}
             </div>
        </div>
    );
};

// ==========================================
// 6. MAIN VIEW
// ==========================================

const TimelineView: React.FC<TimelineViewProps> = ({ records, onToggleFavorite }) => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false); 
    const [isRawListOpen, setIsRawListOpen] = useState(false);
    
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
    
    const [pulseListDate, setPulseListDate] = useState<string | null>(null);
    const [pulseListItems, setPulseListItems] = useState<RecordItem[]>([]);
    
    // Sort records to ensure consistent navigation order
    const sortedRecords = useMemo(() => {
        return [...records].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [records]);

    const selectedRecordIndex = useMemo(() => 
        selectedRecordId ? sortedRecords.findIndex(r => r.id === selectedRecordId) : -1,
    [selectedRecordId, sortedRecords]);

    const selectedRecord = useMemo(() => 
        selectedRecordIndex >= 0 ? sortedRecords[selectedRecordIndex] : null, 
    [selectedRecordIndex, sortedRecords]);
    
    const dateRefs = useRef<Record<string, HTMLDivElement | null>>({});

    const groupedRecords = useMemo(() => {
        const groups: Record<string, RecordItem[]> = {};
        sortedRecords.forEach(r => {
            const d = new Date(r.timestamp).toLocaleDateString();
            if (!groups[d]) groups[d] = [];
            groups[d].push(r);
        });
        return groups;
    }, [sortedRecords]);

    const featuredRecord = useMemo(() => {
         return records.find(r => r.interestScore && r.interestScore > 90);
    }, [records]);

    const handleOpenPulse = (items: RecordItem[], date: string) => {
        setPulseListItems(items);
        setPulseListDate(date);
    };

    const handleDateSelect = (dateStr: string) => {
        const targetKey = Object.keys(groupedRecords).find(k => k.includes(dateStr) || dateStr.includes(k));
        
        if (targetKey && dateRefs.current[targetKey]) {
            dateRefs.current[targetKey]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // Navigation Handlers
    const handlePrevRecord = () => {
        if (selectedRecordIndex > 0) {
            setSelectedRecordId(sortedRecords[selectedRecordIndex - 1].id);
        }
    };

    const handleNextRecord = () => {
        if (selectedRecordIndex < sortedRecords.length - 1) {
            setSelectedRecordId(sortedRecords[selectedRecordIndex + 1].id);
        }
    };

    // Local update mock
    const handleUpdateTitle = (id: string, newTitle: string) => {
        // In a real app, this would dispatch an action or API call
        // For now, we are just updating the local record item to reflect in UI
        const record = records.find(r => r.id === id);
        if (record) {
            record.summaryTitle = newTitle;
            // Force re-render not strictly needed as RecordDetail manages its own temp state 
            // but good for list view updates. React state update for 'records' prop would be better.
        }
    };

    return (
        <div className={`h-full flex flex-col ${THEME.bg} relative overflow-hidden`}>
            {/* 1. TOP HEADER */}
            <div className="pt-14 px-5 pb-2 flex items-center justify-between bg-[#fcfaf7] z-30 relative transition-transform duration-300">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsCalendarOpen(true)}
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm bg-white border border-gray-100 text-gray-500 hover:bg-gray-50 active:scale-95"
                    >
                        <CalendarDays size={20} />
                    </button>

                    <button 
                        onClick={() => setIsSidebarOpen(true)}
                        className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-white flex items-center justify-center shadow-md shadow-orange-200 active:scale-95 transition-transform relative overflow-hidden"
                    >
                        <Gift size={20} className={featuredRecord ? "animate-bounce" : ""} />
                    </button>
                </div>

                <h2 className="text-lg font-black text-slate-800 tracking-tight absolute left-1/2 -translate-x-1/2">
                    时光流
                </h2>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsRawListOpen(true)}
                        className="w-10 h-10 rounded-full bg-white border border-gray-100 text-gray-500 flex items-center justify-center shadow-sm hover:bg-indigo-50 hover:text-indigo-500 hover:border-indigo-100 transition-colors active:scale-95"
                    >
                        <CassetteTape size={20} />
                    </button>

                    <button 
                        onClick={() => setIsSearchOpen(true)}
                        className="w-10 h-10 rounded-full bg-white border border-gray-100 text-gray-500 flex items-center justify-center shadow-sm hover:bg-gray-50 active:scale-95 transition-transform"
                    >
                        <Search size={20} />
                    </button>
                </div>
            </div>

            {/* 2. MAIN LIST */}
            <div className="flex-1 overflow-y-auto pt-4 pb-32 no-scrollbar scroll-smooth">
                {Object.keys(groupedRecords).length === 0 ? (
                    <div className="text-center py-20 text-gray-300">
                            <History size={48} className="mx-auto mb-4 opacity-50" />
                            <p className="text-sm font-bold">暂无时光记录</p>
                    </div>
                ) : (
                    Object.keys(groupedRecords).map(dateKey => (
                        <DailyGroup 
                            key={dateKey}
                            dateKey={dateKey}
                            records={groupedRecords[dateKey]}
                            onRecordClick={(r) => setSelectedRecordId(r.id)}
                            onOpenPulse={handleOpenPulse}
                            sectionRef={(el) => (dateRefs.current[dateKey] = el)}
                        />
                    ))
                )}
                
                <div className="text-center py-8 opacity-40">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-300 mx-auto mb-2"></div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">End of Memory</p>
                </div>
            </div>

            {/* 3. OVERLAYS */}
            {selectedRecord && (
                <RecordDetailView 
                    record={selectedRecord} 
                    onClose={() => setSelectedRecordId(null)} 
                    onToggleFavorite={onToggleFavorite}
                    onPrev={handlePrevRecord}
                    onNext={handleNextRecord}
                    hasPrev={selectedRecordIndex > 0}
                    hasNext={selectedRecordIndex < sortedRecords.length - 1}
                    onUpdateTitle={handleUpdateTitle}
                />
            )}
            
            {/* --- REPLACED WITH DAILY PULSE VIEW --- */}
            {pulseListDate && (
                <DailyPulseView 
                    dateKey={pulseListDate}
                    records={pulseListItems}
                    onClose={() => setPulseListDate(null)}
                    onRecordClick={(r) => setSelectedRecordId(r.id)}
                    onToggleFavorite={(id) => onToggleFavorite?.(id)}
                />
            )}

            <TimeCapsuleSidebar 
                isOpen={isSidebarOpen} 
                setIsOpen={setIsSidebarOpen}
                todayRecord={featuredRecord}
            />
            
            <CalendarOverlay 
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                records={records}
                onDateSelect={handleDateSelect}
            />

            <RawRecordsOverlay 
                isOpen={isRawListOpen} 
                onClose={() => setIsRawListOpen(false)} 
            />
        </div>
    );
};

export default TimelineView;
