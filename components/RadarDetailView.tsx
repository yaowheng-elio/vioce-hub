
import React, { useState } from 'react';
import { 
  X, TrendingUp, Sparkles, BrainCircuit, HeartHandshake, 
  Palette, MessageCircle, ChevronDown, ChevronUp, Play, Star,
  Zap, ArrowUpRight, Pause
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts';

interface RadarDetailViewProps {
  onClose: () => void;
  onOpenRecord: (id: string) => void;
}

// --- MOCK DATA FOR 5 DIMENSIONS ---
const RADAR_DATA = [
  { subject: '语言表达', fullMark: 100, current: 92, last: 80, icon: MessageCircle, color: 'text-blue-500', bg: 'bg-blue-50' },
  { subject: '情绪管理', fullMark: 100, current: 75, last: 60, icon: HeartHandshake, color: 'text-rose-500', bg: 'bg-rose-50' },
  { subject: '逻辑认知', fullMark: 100, current: 85, last: 82, icon: BrainCircuit, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { subject: '社交互动', fullMark: 100, current: 88, last: 70, icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50' },
  { subject: '创造想象', fullMark: 100, current: 95, last: 85, icon: Palette, color: 'text-purple-500', bg: 'bg-purple-50' },
];

// --- MOCK EVIDENCE DATA ---
const EVIDENCE_DATA: Record<string, any[]> = {
    '语言表达': [
        { id: 'e1', title: '使用了"像...一样"的比喻句', score: '+5', date: '10-24', recordId: 'c2', transcript: '草莓红红的，亮晶晶的，像妈妈戒指上的宝石。' },
        { id: 'e2', title: '准确使用关联词"因为...所以"', score: '+3', date: '10-23', recordId: 'm5', transcript: '因为他在家里打棒球，会把花瓶打碎的。' },
    ],
    '情绪管理': [
        { id: 'e3', title: '摔倒后自我安抚', score: '+8', date: '10-24', recordId: 'c9', transcript: '我不哭了，我是勇敢的小哥哥。' },
        { id: 'e4', title: '表达对妈妈的爱', score: '+5', date: '10-22', recordId: 'e3', transcript: '我爱你就像天上的星星那么多。' },
    ],
    '逻辑认知': [
        { id: 'e5', title: '理解因果关系', score: '+6', date: '10-21', recordId: 'd2_3', transcript: '下雨是因为云撞到了山，痛哭了对不对？' },
        { id: 'e6', title: '观察到影子变化', score: '+4', date: '10-23', recordId: 'n3', transcript: '为什么中午的时候，我的影子变短了？' },
    ],
    '社交互动': [
        { id: 'e7', title: '主动分享食物', score: '+5', date: '10-24', recordId: 'c3', transcript: '爸爸，这个最大的给你，你也吃一口。' },
        { id: 'e8', title: '礼貌用语', score: '+2', date: '10-24', recordId: 'c1', transcript: '谢谢妈妈！' },
    ],
    '创造想象': [
        { id: 'e9', title: '赋予物体生命 (拟人)', score: '+6', date: '10-20', recordId: 'n1', transcript: '胡萝卜有奇怪的味道，像是泥土在生气。' },
        { id: 'e10', title: '积木构建想象', score: '+7', date: '10-19', recordId: 'y2', transcript: '长颈鹿不用低头就能进去的电梯。' },
    ]
};

const RadarDetailView: React.FC<RadarDetailViewProps> = ({ onClose, onOpenRecord }) => {
    const [expandedDim, setExpandedDim] = useState<string | null>('创造想象');
    const [playingEvidenceId, setPlayingEvidenceId] = useState<string | null>(null);

    const handleEvidenceClick = (id: string) => {
        if (playingEvidenceId === id) {
            setPlayingEvidenceId(null);
        } else {
            setPlayingEvidenceId(id);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-[#fcfaf7] animate-slide-up flex flex-col overflow-hidden">
            {/* Header */}
            <div className="pt-14 pb-4 px-6 bg-white shadow-sm border-b border-gray-100 z-20 flex justify-between items-center">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                    <TrendingUp className="text-orange-500" /> 能力成长罗盘
                </h2>
                <button onClick={onClose} className="p-2 bg-gray-50 rounded-full text-gray-500 hover:bg-gray-100">
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto pb-20 no-scrollbar">
                
                {/* 1. Radar Chart Section */}
                <div className="bg-white m-4 rounded-[2rem] p-6 shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                        <Sparkles size={80} className="text-orange-300" />
                    </div>
                    
                    <div className="flex justify-center mb-2">
                        <div className="flex gap-4 text-xs font-bold">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-orange-500 opacity-80"></div>
                                <span className="text-slate-700">本月 (Current)</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-full border-2 border-slate-300 border-dashed"></div>
                                <span className="text-slate-400">上月 (Last)</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-64 w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={RADAR_DATA}>
                                <PolarGrid stroke="#f3f4f6" strokeWidth={1.5} />
                                <PolarAngleAxis 
                                    dataKey="subject" 
                                    tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 800 }} 
                                />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                
                                {/* Last Month (Comparison) */}
                                <Radar 
                                    name="上月" 
                                    dataKey="last" 
                                    stroke="#cbd5e1" 
                                    strokeWidth={2} 
                                    strokeDasharray="4 4"
                                    fill="transparent" 
                                />
                                
                                {/* Current Month */}
                                <Radar 
                                    name="本月" 
                                    dataKey="current" 
                                    stroke="#f97316" 
                                    strokeWidth={3} 
                                    fill="#f97316" 
                                    fillOpacity={0.2} 
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-2 bg-orange-50 rounded-xl p-3 text-xs text-orange-800 font-medium leading-relaxed border border-orange-100 flex gap-2">
                        <Sparkles size={16} className="text-orange-500 flex-shrink-0 mt-0.5" />
                        <div>
                            <strong>AI 洞察：</strong> 本月“创造想象”与“语言表达”能力显著提升！相比上月，孩子开始频繁使用比喻句，并在玩耍中构建了完整的世界观。
                        </div>
                    </div>
                </div>

                {/* 2. Dimensions Breakdown */}
                <div className="px-5 space-y-3">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">各项能力详情与证据</h3>
                    
                    {RADAR_DATA.map((dim) => {
                        const isExpanded = expandedDim === dim.subject;
                        const evidence = EVIDENCE_DATA[dim.subject] || [];
                        const growth = dim.current - dim.last;
                        
                        return (
                            <div key={dim.subject} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300">
                                {/* Header */}
                                <button 
                                    onClick={() => setExpandedDim(isExpanded ? null : dim.subject)}
                                    className={`w-full p-4 flex items-center justify-between ${isExpanded ? 'bg-gray-50/50' : 'bg-white'}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dim.bg} ${dim.color}`}>
                                            <dim.icon size={20} />
                                        </div>
                                        <div className="text-left">
                                            <div className="font-black text-slate-800 text-sm flex items-center gap-2">
                                                {dim.subject}
                                                <span className="text-xs font-bold text-slate-800">{dim.current}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-[10px] font-bold text-green-500">
                                                <ArrowUpRight size={10} /> 较上月 +{growth}
                                            </div>
                                        </div>
                                    </div>
                                    {isExpanded ? <ChevronUp size={20} className="text-gray-300"/> : <ChevronDown size={20} className="text-gray-300"/>}
                                </button>

                                {/* Evidence List (Expanded) */}
                                {isExpanded && (
                                    <div className="px-4 pb-4 animate-fade-in">
                                        <div className="space-y-2 mt-2">
                                            {evidence.map(ev => {
                                                const isPlaying = playingEvidenceId === ev.id;
                                                return (
                                                    <div 
                                                        key={ev.id} 
                                                        onClick={() => handleEvidenceClick(ev.id)}
                                                        className={`
                                                            bg-white border rounded-xl p-3 relative group active:scale-[0.98] transition-all cursor-pointer shadow-sm
                                                            ${isPlaying ? 'border-orange-400 bg-orange-50/10 ring-1 ring-orange-200' : 'border-gray-100 hover:border-orange-200'}
                                                        `}
                                                    >
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded font-black">
                                                                能力加分 {ev.score}
                                                            </span>
                                                            <span className="text-[10px] text-gray-300">{ev.date}</span>
                                                        </div>
                                                        <h4 className="text-xs font-bold text-slate-700 mb-1">{ev.title}</h4>
                                                        
                                                        {/* Transcript / Playback Area */}
                                                        <div className={`
                                                            flex items-center gap-2 mt-2 p-2 rounded-lg text-xs italic transition-all
                                                            ${isPlaying ? 'bg-orange-100 text-orange-700 font-bold' : 'bg-gray-50 text-slate-500'}
                                                        `}>
                                                            {isPlaying ? (
                                                                <div className="flex items-center gap-3 w-full">
                                                                    <Pause size={12} className="fill-current flex-shrink-0" />
                                                                    <span className="flex-1 not-italic">正在重温...</span>
                                                                    <div className="flex gap-0.5 items-end h-3">
                                                                         <span className="w-0.5 h-2 bg-orange-500 rounded-full animate-[bounce_1s_infinite]"></span>
                                                                         <span className="w-0.5 h-3 bg-orange-500 rounded-full animate-[bounce_1.2s_infinite] animation-delay-75"></span>
                                                                         <span className="w-0.5 h-1.5 bg-orange-500 rounded-full animate-[bounce_0.8s_infinite] animation-delay-150"></span>
                                                                         <span className="w-0.5 h-2.5 bg-orange-500 rounded-full animate-[bounce_1.1s_infinite]"></span>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    <Play size={10} className="flex-shrink-0" />
                                                                    <p className="line-clamp-1">"{ev.transcript}"</p>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default RadarDetailView;
