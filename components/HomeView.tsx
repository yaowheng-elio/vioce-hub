
import React, { useState, useEffect, useMemo } from 'react';
import { AppMode, DeviceStatus, TimelineModalType, ViewScope } from '../types';
import { MOCK_RECORDS, MOCK_BADGES } from '../constants';
import { generateWeeklyInsight, WeeklyInsight } from '../services/geminiService';
import { 
  Quote, Heart, Trophy, ChevronRight, Sparkles, 
  BrainCircuit, TrendingUp,
  Battery, Gift, Sprout, Star, ArrowUpRight
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts';

interface HomeViewProps {
  mode: AppMode;
  deviceStatus: DeviceStatus;
  setMode: (mode: AppMode) => void;
  onNavigate: (modal: TimelineModalType, scope: ViewScope) => void;
  onBadgeClick: (badgeId: string) => void;
  // NEW PROPS
  onOpenWeeklyReport: (insight: WeeklyInsight | null) => void;
  onOpenQuotesLibrary: () => void;
  onOpenBadgeGallery: () => void;
  onOpenRadarDetail: () => void; 
  onOpenMilestones: () => void; // Added Prop for Milestones
}

// Updated Data Structure for 5 Dimensions + Comparison
const RADAR_PREVIEW_DATA = [
  { subject: '语言表达', current: 92, last: 80, fullMark: 100 },
  { subject: '情绪管理', current: 75, last: 60, fullMark: 100 },
  { subject: '逻辑认知', current: 85, last: 82, fullMark: 100 },
  { subject: '社交互动', current: 88, last: 70, fullMark: 100 },
  { subject: '创造想象', current: 95, last: 85, fullMark: 100 },
];

const HomeView: React.FC<HomeViewProps> = ({ 
    mode, deviceStatus, onNavigate, onBadgeClick, 
    onOpenWeeklyReport, onOpenQuotesLibrary, onOpenBadgeGallery, onOpenRadarDetail, onOpenMilestones
}) => {
  const [weeklyInsight, setWeeklyInsight] = useState<WeeklyInsight | null>(null);

  useEffect(() => {
    const loadInsight = async () => {
        const insight = await generateWeeklyInsight(MOCK_RECORDS);
        setWeeklyInsight(insight);
    };
    loadInsight();
  }, []);

  return (
    <div className="h-full flex flex-col bg-[#fcfaf7] overflow-hidden">
       <div className="flex-1 overflow-y-auto px-5 pb-32 no-scrollbar">
           {/* Top Profile */}
           <div className="pt-14 pb-4 flex justify-between items-center">
               <div>
                   <h1 className="text-2xl font-black text-slate-800 tracking-tight">你好, 小迪爸爸</h1>
                   <p className="text-xs text-orange-500 font-bold mt-1">捕捉到 3 个新的成长瞬间 ✨</p>
               </div>
               <div className="w-11 h-11 rounded-full bg-orange-100 p-0.5 border border-white shadow-sm overflow-hidden">
                   <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Momo" alt="Avatar" className="w-full h-full" />
               </div>
           </div>

           {/* Quick Status & Anniversary Card */}
           <div className="flex gap-3 mb-6">
                <div className="flex-1 bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center text-orange-500"><Gift size={16}/></div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">时光倒计时</p>
                        <p className="text-xs font-black text-gray-800">42天 后入园</p>
                    </div>
                </div>
                <div className="bg-white px-4 py-3 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2">
                    <Battery size={14} className="text-emerald-400" />
                    <span className="text-xs font-black text-gray-800">82%</span>
                </div>
           </div>

           {/* Weekly Insight Hero -> Opens WeeklyReportView */}
           <div 
             onClick={() => onOpenWeeklyReport(weeklyInsight)}
             className="bg-gradient-to-br from-orange-400 to-rose-500 rounded-[2.5rem] p-6 text-white shadow-xl shadow-orange-100 relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform mb-6"
           >
                <div className="absolute top-0 right-0 p-6 opacity-20"><BrainCircuit size={100} /></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="px-2 py-0.5 rounded-md bg-white/20 text-[10px] font-bold backdrop-blur-md border border-white/10 flex items-center gap-1">
                            <Sparkles size={10} className="text-yellow-300"/> 本周成长摘要
                        </div>
                    </div>
                    {weeklyInsight ? (
                        <>
                            <h2 className="text-xl font-bold leading-snug mb-3">
                                {weeklyInsight.headline}
                            </h2>
                            <p className="text-xs text-orange-50 leading-relaxed opacity-90 font-medium line-clamp-2">
                                {weeklyInsight.summary}
                            </p>
                        </>
                    ) : (
                        <div className="animate-pulse space-y-2">
                            <div className="h-6 bg-white/20 rounded w-3/4"></div>
                            <div className="h-4 bg-white/20 rounded w-full"></div>
                        </div>
                    )}
                    <div className="mt-4 flex items-center gap-1 text-[10px] font-bold opacity-80">
                        查看深度解析 <ChevronRight size={12} />
                    </div>
                </div>
           </div>

           {/* Recently Won Badges -> Header opens Badge Gallery */}
           <div className="mb-6 overflow-hidden">
               <div className="flex justify-between items-center mb-3 px-1">
                   <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                       <Trophy size={16} className="text-yellow-500" /> 近期勋章
                   </h3>
                   <button 
                        onClick={onOpenBadgeGallery}
                        className="text-[10px] font-bold text-orange-500 hover:text-orange-600 transition-colors"
                    >
                       勋章馆 >
                   </button>
               </div>
               <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 px-1">
                   {MOCK_BADGES.filter(b => b.unlockedAt).slice(0, 5).map(badge => {
                       const Icon = badge.icon;
                       return (
                       <button 
                          key={badge.id} 
                          onClick={() => onBadgeClick(badge.id)}
                          className={`
                            relative min-w-[100px] w-[100px] aspect-[3/4] rounded-2xl p-2 flex flex-col items-center justify-between shadow-sm active:scale-95 transition-transform overflow-hidden
                            bg-gradient-to-br ${badge.visualTheme}
                          `}
                       >
                           {/* Shine Effect */}
                           <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none"></div>
                           
                           {/* Icon (Styled) */}
                           <div className="flex-1 flex items-center justify-center relative z-10">
                                <div className="bg-white/20 p-2.5 rounded-full backdrop-blur-sm shadow-inner border border-white/20">
                                    <Icon size={24} className="text-white drop-shadow-md" strokeWidth={2} />
                                </div>
                           </div>
                           
                           {/* Label */}
                           <div className="w-full text-center relative z-10">
                                <p className="text-[10px] font-black text-white truncate w-full shadow-black/10 drop-shadow-sm">{badge.title}</p>
                                <div className="flex justify-center gap-0.5 mt-1">
                                    {Array.from({length: 3}).map((_, i) => (
                                        <Star key={i} size={6} className={`${i < badge.level ? 'text-yellow-300 fill-yellow-300' : 'text-white/30'}`} />
                                    ))}
                                </div>
                           </div>
                       </button>
                   )})}
               </div>
           </div>

           {/* Feature Grid -> Quotes click opens QuotesLibraryView */}
           <div className="grid grid-cols-2 gap-3 mb-6">
                <div onClick={onOpenQuotesLibrary} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-32 cursor-pointer active:scale-95 transition-transform">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center"><Quote size={20} /></div>
                    <div>
                        <p className="text-xs font-bold text-gray-400">金句录入</p>
                        <p className="text-lg font-black text-slate-800">1,248 <span className="text-[10px] font-normal opacity-50">条</span></p>
                    </div>
                </div>
                <div onClick={onOpenMilestones} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-32 cursor-pointer active:scale-95 transition-transform">
                    <div className="w-10 h-10 bg-yellow-50 text-yellow-500 rounded-2xl flex items-center justify-center"><Heart size={20} /></div>
                    <div>
                        <p className="text-xs font-bold text-gray-400">里程碑</p>
                        <p className="text-lg font-black text-slate-800">12 <span className="text-[10px] font-normal opacity-50">枚</span></p>
                    </div>
                </div>
           </div>

           {/* NEW Radar Chart Section */}
           <div 
             onClick={onOpenRadarDetail}
             className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-gray-100 mb-6 cursor-pointer active:scale-[0.99] transition-transform relative group"
            >
                {/* Header */}
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                        <TrendingUp size={16} className="text-orange-500" /> 多维能力评估
                    </h3>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
                        <ArrowUpRight size={10} /> 较上月提升
                    </div>
                </div>

                <div className="h-64 w-full -ml-2 relative">
                     {/* Overlay hint */}
                     <div className="absolute inset-0 flex items-center justify-center z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-white/10 backdrop-blur-[1px] rounded-3xl pointer-events-none">
                         <span className="bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full">点击查看详情与证据</span>
                     </div>

                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={RADAR_PREVIEW_DATA}>
                            <PolarGrid stroke="#f3f4f6" strokeWidth={2} />
                            <PolarAngleAxis 
                                dataKey="subject" 
                                tick={{ fill: '#6b7280', fontSize: 10, fontWeight: 700 }} 
                            />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            
                            {/* Last Month (Comparison Layer) */}
                            <Radar 
                                name="Last Month" 
                                dataKey="last" 
                                stroke="#cbd5e1" 
                                strokeWidth={2} 
                                strokeDasharray="4 4" // Dashed line for comparison
                                fill="transparent" 
                                fillOpacity={0} 
                            />

                            {/* Current Month */}
                            <Radar 
                                name="Current Month" 
                                dataKey="current" 
                                stroke="#f97316" 
                                strokeWidth={3} 
                                fill="#f97316" 
                                fillOpacity={0.2} 
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>

                <div className="text-center text-[10px] text-gray-400 font-bold -mt-2">
                    基于 AI 对本月 128 条录音的深度分析
                </div>
           </div>
       </div>
    </div>
  );
};

export default HomeView;
