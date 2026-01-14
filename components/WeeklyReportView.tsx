
import React, { useState } from 'react';
import { WeeklyInsight } from '../services/geminiService';
import { 
  X, ChevronLeft, Calendar, BrainCircuit, Sparkles, 
  TrendingUp, Activity, Clock, HeartHandshake,
  ShieldCheck, AlertTriangle, GraduationCap, Gamepad2, 
  CheckCircle2, AlertCircle, MessageCircle, FileText,
  Stamp, Star, ChevronRight, Bookmark, Play, BookOpen,
  ArrowRight, Sun, Cloud, Music, Smile, CloudRain, Wind, Mic, Trophy, Medal,
  CloudSun
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface WeeklyReportViewProps {
  insight: WeeklyInsight | null;
  onClose: () => void;
  onOpenRecord: (recordId: string) => void;
}

// --- MOCK DATA ---
const HISTORY_REPORTS = [
    { id: 'w4', week: 4, date: "10.23 - 10.29", theme: "情绪急救与认知突破", score: 92 },
    { id: 'w3', week: 3, date: "10.16 - 10.22", theme: "空间构建能力跃升", score: 88 },
];

const REPORT_DATA = {
    meta: {
        week: 4,
        date: "10.23 - 10.29",
        title: "本周成长档案",
        score: 92,
        aiComment: "这周爸爸的情绪稳定性极佳，尤其是在周五晚上的'草莓摔倒事件'中，成为了孩子的定海神针。"
    },
    dashboard: {
        duration: "12.5",
        interactionDensity: "高",
        moodWeather: {
            sunny: 3, // 开心
            cloudy: 1, // 捣乱/多云
            rainy: 1, // 哭闹/阴雨
            summary: "本周朵朵的心情多云转晴，虽然有小规模降雨（摔倒），但因为草莓的出现，彩虹也出来啦！"
        }
    },
    wordCloud: {
        topWords: [
            { text: "爸爸", count: 45, size: "lg", rotation: -5 },
            { text: "草莓", count: 12, size: "md", rotation: 10 },
            { text: "鼻涕", count: 8, size: "sm", rotation: -15 },
            { text: "一百万倍", count: 5, size: "sm", rotation: 5 },
            { text: "不要", count: 4, size: "xs", rotation: -8 },
        ],
        insight: "本周含“爸”量超标，看来爸爸这周表现不错哦！"
    },
    topMoments: [
        { id: 'm1', rank: 1, title: '心尖尖上的草莓', duration: "19min", type: 'gold' },
        { id: 'm2', rank: 2, title: '鼻涕虫的逆袭', duration: "45s", type: 'silver' },
        { id: 'm3', rank: 3, title: '拼积木挑战', duration: "8min", type: 'bronze' },
    ],
    caseStudy: {
        title: "意外摔倒与情绪急救",
        date: "周五 19:30",
        scene: "朵朵爬椅子摔倒 -> 爷爷责怪桌子 -> 爸爸共情安抚",
        goodPoints: [
            { title: "情绪验证 (Validation)", desc: "爸爸说的'疼一百万倍'非常棒，你认可了孩子的痛苦。" },
            { title: "及时响应", desc: "在哭声响起后3秒内给予了拥抱，建立了安全依恋。" }
        ],
        warningPoints: [
            { title: "归因外化风险", desc: "长辈提到的'打桌子'属于归因外化，建议私下沟通。" }
        ],
        expertTip: {
            title: "当孩子摔倒时，为什么不能说“不哭”？",
            content: "压抑情绪会延长痛苦。建议话术：“吓了一跳吧？” “爸爸抱着你。”"
        }
    },
    growth: {
        vocab: [
            { word: "心尖尖", type: "情感表达", desc: "开始理解深层情感词汇" },
            { word: "一百万倍", type: "修辞夸张", desc: "认知能力发展" }
        ],
        logic: {
            title: "因果关系萌芽",
            desc: "录音中孩子问“为什么是爸爸回来，不是妈妈回来？”，说明开始对家庭分工产生好奇。"
        }
    },
    actionPlan: {
        todos: [
            { type: 'game', title: "玩一次乐高迷宫", desc: "锻炼空间规划", icon: Gamepad2, color: 'bg-orange-100 text-orange-500' },
            { type: 'book', title: "读《痛痛飞走啦》", desc: "针对摔倒进行心理建设", icon: BookOpen, color: 'bg-blue-100 text-blue-500' },
            { type: 'trip', title: "去公园捡树叶", desc: "自然观察力", icon: Sun, color: 'bg-green-100 text-green-500' },
        ],
        fortune: "下周宜：给孩子一个大大的拥抱，忌：玩手机时敷衍回答。"
    }
};

// --- VISUAL COMPONENTS ---

// 1. Excellent Parent Stamp
const ExcellenceStamp = () => (
  <div className="absolute -top-4 -right-4 transform rotate-12 opacity-90 z-20 pointer-events-none mix-blend-multiply">
      <div className="w-24 h-24 rounded-full border-4 border-red-600 flex items-center justify-center animate-pulse-slow">
          <div className="w-[92%] h-[92%] border border-red-600 rounded-full flex flex-col items-center justify-center text-red-700">
              <Star size={20} fill="currentColor" className="mb-1" />
              <span className="text-sm font-black tracking-widest">优秀家长</span>
              <span className="text-[9px] font-bold uppercase tracking-tight mt-0.5">VoiceBud Certified</span>
          </div>
      </div>
  </div>
);

// 2. Hand-drawn Style Card
const HandDrawnCard: React.FC<{ 
    children: React.ReactNode, 
    className?: string, 
    title?: React.ReactNode, 
    color?: 'cream' | 'white' | 'blue' | 'pink' | 'dark'
}> = ({ children, className = "", title, color = 'white' }) => {
    
    const bgColors = {
        cream: 'bg-[#fffbf0]',
        white: 'bg-white',
        blue: 'bg-[#e0f7fa]',
        pink: 'bg-[#fce4ec]',
        dark: 'bg-stone-800 text-white'
    };

    return (
        <div className={`relative rounded-2xl shadow-sm border border-stone-200 p-5 ${bgColors[color]} ${className}`} style={{ boxShadow: '3px 3px 0px rgba(0,0,0,0.05)' }}>
            {title && (
                <div className={`relative z-10 mb-4 pb-2 border-b border-dashed ${color === 'dark' ? 'border-white/20' : 'border-stone-300/50'}`}>
                    {title}
                </div>
            )}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
};

const StatItem: React.FC<{ 
    icon: any, 
    label: string, 
    value: string, 
    colorClass: string 
}> = ({ icon: Icon, label, value, colorClass }) => (
    <div className={`flex items-center gap-3 p-3 rounded-xl ${colorClass}`}>
        <div className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center">
            <Icon size={16} />
        </div>
        <div>
            <p className="text-[10px] font-bold opacity-70 uppercase">{label}</p>
            <p className="text-sm font-black">{value}</p>
        </div>
    </div>
);

// 3. Mood Weather Forecast (Updated with Icons)
const MoodWeatherForecast = () => {
    const { sunny, rainy, cloudy, summary } = REPORT_DATA.dashboard.moodWeather;
    
    // Create an array of icons based on counts
    // Order: Sunny -> Cloudy -> Rainy
    const icons = [
        ...Array(sunny).fill({ icon: Sun, color: 'text-orange-500', bg: 'bg-orange-100', label: '晴' }),
        ...Array(cloudy).fill({ icon: Cloud, color: 'text-indigo-400', bg: 'bg-indigo-100', label: '多云' }), 
        ...Array(rainy).fill({ icon: CloudRain, color: 'text-blue-500', bg: 'bg-blue-100', label: '雨' }),
    ];

    return (
        <div className="mt-4 mb-2">
            <div className="flex flex-wrap items-center justify-start gap-3 bg-white/60 rounded-2xl p-4 border border-stone-100">
                {icons.map((Item, i) => (
                     <div key={i} className={`flex flex-col items-center animate-bounce-gentle`} style={{ animationDelay: `${i * 0.1}s` }}>
                        <div className={`w-9 h-9 ${Item.bg} rounded-full flex items-center justify-center shadow-sm border border-white/50`}>
                            <Item.icon size={18} className={Item.color} />
                        </div>
                     </div>
                ))}
                
                {/* Add a small legend/counter if needed, or just let the icons speak */}
                <div className="ml-auto flex items-center gap-2 text-[9px] font-bold text-gray-400 bg-white px-2 py-1 rounded-full border border-gray-100 shadow-sm">
                    <span className="flex items-center gap-1"><Sun size={8} className="text-orange-500"/> {sunny}</span>
                    <span className="flex items-center gap-1"><Cloud size={8} className="text-indigo-400"/> {cloudy}</span>
                    <span className="flex items-center gap-1"><CloudRain size={8} className="text-blue-500"/> {rainy}</span>
                </div>
            </div>
            
            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 flex gap-3 items-start mt-3">
                 <Sun className="text-orange-400 flex-shrink-0 mt-0.5" size={16} />
                 <p className="text-xs text-stone-600 font-medium leading-relaxed">
                     {summary}
                 </p>
            </div>
        </div>
    );
};

// 4. Soot Sprite Word Cloud
const SootSpriteCloud = () => {
    return (
        <div className="relative h-48 bg-[#fdfbf7] rounded-xl overflow-hidden border border-stone-100 mb-2">
            {/* Background dots */}
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '20px 20px' }}></div>
            
            {REPORT_DATA.wordCloud.topWords.map((word, i) => {
                // Determine CSS based on mock data size
                const sizeClass = word.size === 'lg' ? 'w-16 h-16' : word.size === 'md' ? 'w-12 h-12' : 'w-9 h-9';
                const fontSize = word.size === 'lg' ? 'text-xs' : 'text-[9px]';
                // Mock positions for layout
                const positions = [
                    { top: '20%', left: '40%' },
                    { top: '50%', left: '15%' },
                    { top: '60%', left: '65%' },
                    { top: '15%', left: '70%' },
                    { top: '40%', left: '80%' },
                ];
                const pos = positions[i] || { top: '50%', left: '50%' };

                return (
                    <div 
                        key={i}
                        className={`absolute flex flex-col items-center justify-center transition-transform hover:scale-110 cursor-pointer`}
                        style={{ ...pos, transform: `rotate(${word.rotation}deg)` }}
                    >
                        {/* The Soot Sprite (Coal Ball) */}
                        <div className={`${sizeClass} bg-stone-800 rounded-full relative flex items-center justify-center shadow-lg`}>
                            {/* Fuzzy edges simulated with box-shadow or simplified shape */}
                            <div className="absolute -inset-1 bg-stone-800 blur-[2px] rounded-full opacity-50"></div>
                            
                            {/* Eyes */}
                            <div className="relative w-full h-full flex items-center justify-center gap-[2px] pb-1">
                                <div className="w-[30%] h-[30%] bg-white rounded-full flex items-center justify-center">
                                    <div className="w-[30%] h-[30%] bg-black rounded-full translate-x-[20%]"></div>
                                </div>
                                <div className="w-[30%] h-[30%] bg-white rounded-full flex items-center justify-center">
                                    <div className="w-[30%] h-[30%] bg-black rounded-full translate-x-[-20%]"></div>
                                </div>
                            </div>
                        </div>
                        
                        {/* The Sign/Coal Chunk with Text */}
                        <div className="bg-white px-2 py-0.5 rounded border border-stone-800 -mt-2 relative z-10 shadow-sm transform -rotate-2">
                            <span className={`${fontSize} font-black text-stone-800 whitespace-nowrap`}>
                                {word.text} <span className="text-orange-500">{word.count}</span>
                            </span>
                        </div>
                    </div>
                );
            })}
            
            <div className="absolute bottom-2 left-2 right-2 bg-white/80 backdrop-blur-sm p-2 rounded-lg border border-stone-100 flex items-center gap-2">
                 <MessageCircle size={14} className="text-stone-400" />
                 <p className="text-[10px] text-stone-500 font-bold">{REPORT_DATA.wordCloud.insight}</p>
            </div>
        </div>
    );
};

// 5. Film Strip Top Moments (Updated: No Images, Text Only Cards)
const FilmStripRanking = ({ onOpenRecord }: { onOpenRecord: (id: string) => void }) => {
    return (
        <div className="relative -mx-5 bg-stone-900 py-6 mb-2 overflow-hidden">
             {/* Sprocket Holes Top */}
             <div className="absolute top-2 left-0 right-0 h-4 flex justify-between px-2 opacity-30">
                 {Array.from({length: 20}).map((_, i) => <div key={i} className="w-3 h-2 bg-white rounded-sm"></div>)}
             </div>

             <div className="px-5 mb-3 flex items-center gap-2">
                 <Trophy size={14} className="text-yellow-400" />
                 <h3 className="text-xs font-black text-white uppercase tracking-widest">本周高光时刻 TOP 3</h3>
             </div>

             <div className="flex gap-4 overflow-x-auto no-scrollbar px-5 snap-x">
                 {REPORT_DATA.topMoments.map((item, i) => (
                     <div 
                        key={item.id} 
                        onClick={() => onOpenRecord(item.id)}
                        className="snap-center flex-shrink-0 w-44 bg-stone-800 rounded-xl p-4 border border-stone-700 relative group cursor-pointer active:scale-95 transition-transform flex flex-col justify-between"
                     >
                         {/* Rank Badge */}
                         <div className="absolute -top-2 -right-2 z-10">
                             {item.rank === 1 && <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center text-yellow-900 font-black text-xs shadow-lg border-2 border-yellow-200">1</div>}
                             {item.rank === 2 && <div className="w-6 h-6 bg-slate-300 rounded-full flex items-center justify-center text-slate-800 font-black text-xs shadow-lg border-2 border-slate-100">2</div>}
                             {item.rank === 3 && <div className="w-6 h-6 bg-amber-700 rounded-full flex items-center justify-center text-amber-100 font-black text-xs shadow-lg border-2 border-amber-600">3</div>}
                         </div>

                         <div>
                             <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center mb-3">
                                <Play size={14} className="text-white/80 fill-white/80" />
                             </div>
                             <h4 className="text-xs font-bold text-white mb-1 line-clamp-2 leading-relaxed">
                                 {item.title}
                             </h4>
                         </div>
                         
                         <div className="mt-3 pt-3 border-t border-white/10">
                             <span className="text-[10px] text-stone-400 font-medium font-mono">{item.duration}</span>
                         </div>
                     </div>
                 ))}
             </div>

             {/* Sprocket Holes Bottom */}
             <div className="absolute bottom-2 left-0 right-0 h-4 flex justify-between px-2 opacity-30">
                 {Array.from({length: 20}).map((_, i) => <div key={i} className="w-3 h-2 bg-white rounded-sm"></div>)}
             </div>
        </div>
    );
};


const WeeklyReportView: React.FC<WeeklyReportViewProps> = ({ insight, onClose, onOpenRecord }) => {
  const [viewMode, setViewMode] = useState<'current' | 'history'>('current');

  return (
    <div className="fixed inset-0 z-[100] bg-stone-900/60 backdrop-blur-sm animate-fade-in flex flex-col items-center justify-end sm:justify-center p-0 sm:p-4">
      
      {/* --- THE ARCHIVE FOLDER CONTAINER --- */}
      <div className="w-full max-w-md h-[95vh] sm:h-[90vh] bg-[#fbf8f1] sm:rounded-[24px] rounded-t-[24px] shadow-2xl overflow-hidden flex flex-col relative transition-all duration-300">
          
          {/* Header Area (Folder Tab Style) */}
          <div className="bg-[#f2e6d6] pt-14 pb-4 px-6 relative z-20 border-b border-[#e6d8c5]">
              <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-stone-800/5 text-stone-600 transition-colors">
                          <X size={24} />
                      </button>
                      <div>
                          <h2 className="text-xl font-black text-stone-800 font-serif tracking-tight">亲子成长档案</h2>
                          <div className="flex items-center gap-2 mt-0.5">
                              <span className="bg-stone-800 text-[#fbf8f1] text-[10px] font-bold px-1.5 py-0.5 rounded">CONFIDENTIAL</span>
                              <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">
                                  WEEK {REPORT_DATA.meta.week}
                              </p>
                          </div>
                      </div>
                  </div>
                  <button 
                      onClick={() => setViewMode(viewMode === 'current' ? 'history' : 'current')} 
                      className="bg-white/50 hover:bg-white text-stone-600 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm border border-white/60 transition-all active:scale-95"
                  >
                      {viewMode === 'current' ? '往期档案' : '返回本周'}
                  </button>
              </div>
          </div>

          {/* MAIN SCROLLABLE CONTENT */}
          {viewMode === 'current' ? (
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-20 pt-6 relative z-10 space-y-5 bg-[#fbf8f1]">
                
                {/* 1. SCORE TICKET */}
                <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200 flex justify-between items-start relative overflow-hidden group">
                     <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#ffb7b2]"></div>
                     <div className="pl-4 flex-1">
                         <div className="flex items-center gap-2 mb-2">
                             <BrainCircuit size={16} className="text-stone-400" />
                             <span className="text-xs font-black text-stone-400 uppercase tracking-widest">AI 育儿官点评</span>
                         </div>
                         <p className="text-sm text-stone-700 font-serif leading-relaxed italic pr-2">
                             “{REPORT_DATA.meta.aiComment}”
                         </p>
                     </div>
                     <div className="flex flex-col items-center justify-center pl-4 border-l border-dashed border-stone-200">
                         <span className="text-4xl font-black text-[#ffb7b2] font-serif">{REPORT_DATA.meta.score}</span>
                         <span className="text-[9px] font-bold text-stone-400 uppercase">成长分</span>
                     </div>
                     {/* Perforated edge visual */}
                     <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#fbf8f1]"></div>
                     <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#fbf8f1]"></div>
                </div>

                {/* 2. DASHBOARD & MOOD WEATHER */}
                <HandDrawnCard 
                    title={
                        <h3 className="text-sm font-black text-stone-700 flex items-center gap-2">
                            <Sun size={16} className="text-orange-400" /> 心情天气预报
                        </h3>
                    }
                >
                    <MoodWeatherForecast />
                    
                    <div className="grid grid-cols-2 gap-4 mt-6 border-t border-dashed border-stone-100 pt-4">
                        <StatItem icon={Clock} label="有效陪伴" value={`${REPORT_DATA.dashboard.duration}h`} colorClass="bg-[#e0f7fa] text-[#006064]" />
                        <StatItem icon={HeartHandshake} label="互动密度" value={REPORT_DATA.dashboard.interactionDensity} colorClass="bg-[#fce4ec] text-[#880e4f]" />
                    </div>
                </HandDrawnCard>

                {/* 3. WORD CLOUD (NEW) */}
                <HandDrawnCard 
                    title={
                        <h3 className="text-sm font-black text-stone-700 flex items-center gap-2">
                            <Mic size={16} className="text-stone-600" /> 声音关键词云
                        </h3>
                    }
                >
                    <SootSpriteCloud />
                </HandDrawnCard>

                {/* 4. TOP MOMENTS (NEW - FILM STRIP) */}
                <FilmStripRanking onOpenRecord={onOpenRecord} />

                {/* 5. CASE STUDY */}
                <div className="relative">
                    <HandDrawnCard className="border-l-4 border-l-[#ffb7b2]">
                        <div className="flex justify-between items-center mb-4 border-b border-dashed border-stone-200 pb-2">
                             <h3 className="text-sm font-black text-stone-800 flex items-center gap-2">
                                <ShieldCheck size={16} className="text-[#ffb7b2]" /> 关键复盘
                             </h3>
                             <span className="text-[10px] bg-stone-100 px-2 py-0.5 rounded text-stone-500 font-bold">{REPORT_DATA.caseStudy.date}</span>
                        </div>
                        
                        <ExcellenceStamp />

                        <div className="bg-[#fffdf5] p-3 rounded-lg text-xs text-stone-600 font-medium italic border border-[#f0e6d2] mb-4">
                            场景: "{REPORT_DATA.caseStudy.scene}"
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="text-xs font-black text-[#56AB91] mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                                    <CheckCircle2 size={14} /> 做得好的
                                </h4>
                                {REPORT_DATA.caseStudy.goodPoints.map((p, i) => (
                                    <div key={i} className="pl-4 border-l-2 border-[#b4f8c8] mb-2">
                                        <p className="text-xs font-bold text-stone-700">{p.title}</p>
                                        <p className="text-[10px] text-stone-500 mt-0.5 leading-relaxed">{p.desc}</p>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <h4 className="text-xs font-black text-[#ffab91] mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                                    <AlertCircle size={14} /> 值得注意
                                </h4>
                                {REPORT_DATA.caseStudy.warningPoints.map((p, i) => (
                                    <div key={i} className="pl-4 border-l-2 border-[#ffccbc] mb-2">
                                        <p className="text-xs font-bold text-stone-700">{p.title}</p>
                                        <p className="text-[10px] text-stone-500 mt-0.5 leading-relaxed">{p.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Sticky Note */}
                        <div className="mt-4 bg-[#fff9c4] p-4 shadow-sm transform -rotate-1 relative mx-2">
                             <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-4 bg-white/40 rotate-1 backdrop-blur-sm"></div>
                             <div className="flex items-center gap-2 mb-1">
                                 <GraduationCap size={14} className="text-amber-700" />
                                 <span className="text-xs font-black text-amber-800 uppercase">专家 Tips</span>
                             </div>
                             <p className="text-xs font-bold text-amber-900 mb-1">{REPORT_DATA.caseStudy.expertTip.title}</p>
                             <p className="text-[10px] text-amber-900/80 leading-relaxed font-medium">
                                 {REPORT_DATA.caseStudy.expertTip.content}
                             </p>
                        </div>
                    </HandDrawnCard>
                </div>

                {/* 6. NEXT WEEK PLAN */}
                <HandDrawnCard color="cream">
                    <h3 className="text-sm font-black text-stone-700 mb-4 flex items-center gap-2">
                        <Sun size={16} className="text-[#F4D03F]" /> 下周宜做什么？
                    </h3>
                    
                    <div className="space-y-3 mb-4">
                        {REPORT_DATA.actionPlan.todos.map((todo, i) => (
                            <div key={i} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-stone-100 shadow-sm">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${todo.color}`}>
                                    <todo.icon size={16} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xs font-bold text-stone-800">{todo.title}</h4>
                                    <p className="text-[10px] text-stone-400">{todo.desc}</p>
                                </div>
                                <div className="w-4 h-4 rounded-full border-2 border-stone-200"></div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-stone-800 text-[#fbf8f1] p-3 rounded-xl relative overflow-hidden">
                        <div className="absolute -right-2 -top-2 text-stone-700 opacity-20"><Sparkles size={40} /></div>
                        <p className="text-[10px] font-bold opacity-60 uppercase mb-1">FORTUNE OF THE WEEK</p>
                        <p className="text-xs font-medium leading-relaxed">
                            {REPORT_DATA.actionPlan.fortune}
                        </p>
                    </div>
                </HandDrawnCard>

                <div className="text-center pb-8 opacity-40">
                    <Stamp size={24} className="mx-auto mb-2 text-stone-400" />
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                        Confidential Family Archive
                    </p>
                </div>

            </div>
          ) : (
            /* HISTORY VIEW (Clean File List) */
            <div className="flex-1 overflow-y-auto px-5 pb-20 pt-6 bg-[#fbf8f1] relative z-10">
                <div className="space-y-3">
                    {HISTORY_REPORTS.map(report => (
                        <div 
                            key={report.id} 
                            onClick={() => setViewMode('current')}
                            className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center justify-between group active:scale-95 transition-transform cursor-pointer hover:border-stone-300"
                        >
                            <div className="pl-2">
                                 <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">
                                     Week {report.week} · {report.date}
                                 </p>
                                 <h4 className="text-sm font-black text-stone-800 font-serif">{report.theme}</h4>
                            </div>
                            <div className="flex items-center gap-3">
                                 <div className="text-center bg-stone-50 px-2 py-1 rounded-lg">
                                     <span className="block text-lg font-black text-stone-800 font-serif leading-none">{report.score}</span>
                                     <span className="text-[8px] text-stone-400 font-bold uppercase">分</span>
                                 </div>
                                 <ChevronRight size={16} className="text-stone-300" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          )}

      </div>
    </div>
  );
};

export default WeeklyReportView;
