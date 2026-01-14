
import React, { useState, useMemo } from 'react';
import { 
  X, ChevronLeft, Flag, Lock, CheckCircle2, 
  Trophy, Medal, Calendar, Play, Pause, Quote, Mountain, 
  MapPin, Footprints, Share2, Crown, Sparkles, Star, AudioLines
} from 'lucide-react';
import { RecordItem } from '../types';
import { MOCK_RECORDS } from '../constants';

interface MilestoneTimelineProps {
  onClose: () => void;
  onOpenRecord: (id: string) => void;
}

interface MilestoneNode {
  id: string;
  title: string;
  category: 'speech' | 'cognitive' | 'social' | 'motor';
  status: 'locked' | 'unlocked';
  unlockDate?: string;
  age?: string; // e.g., "2岁3个月"
  description: string;
  aiCommentary?: string; // The "Grand" copy
  relatedRecordId?: string; // Link to evidence
  icon: any;
  colorTheme: string;
}

// --- MOCK MILESTONE DATA (The Mountain Path) ---
const MILESTONES: MilestoneNode[] = [
    {
        id: 'ms_future_1',
        title: '完整背诵古诗',
        category: 'cognitive',
        status: 'locked',
        description: '第一次独立、流畅地背诵一首四句古诗。',
        icon: ScrollText,
        colorTheme: 'from-indigo-400 to-purple-500',
        age: '预计 3岁6个月'
    },
    {
        id: 'ms_future_2',
        title: '能动性道歉',
        category: 'social',
        status: 'locked',
        description: '做错事后，在无人引导的情况下主动说“对不起”。',
        icon: HeartHandshake,
        colorTheme: 'from-rose-400 to-pink-500',
        age: '预计 3岁2个月'
    },
    {
        id: 'ms_current',
        title: '词汇量突破 1000',
        category: 'speech',
        status: 'unlocked',
        unlockDate: '2023-10-28',
        age: '2岁5个月',
        description: '掌握的有效词汇量（含名词、动词、形容词）达到里程碑级突破。',
        aiCommentary: '2023年10月28日，小迪的语言世界迎来了寒武纪大爆发。1000个词汇，意味着他拥有了1000把探索世界的钥匙。从此，世界不再是模糊的影，而是清晰的名。',
        relatedRecordId: 'm5', // Mock link
        icon: Library,
        colorTheme: 'from-blue-400 to-cyan-500'
    },
    {
        id: 'ms_prev_1',
        title: '学会“分享”',
        category: 'social',
        status: 'unlocked',
        unlockDate: '2023-10-24',
        age: '2岁4个月',
        description: '主动将自己喜欢的食物或玩具递给他人。',
        aiCommentary: '2023年10月24日，在吃草莓的时刻，小迪学会了“分享”。这是他战胜自我中心本能的胜利，也是他走向广阔社交世界的第一步。',
        relatedRecordId: 'c3', // Linked to the strawberry sharing clip
        icon: Gift,
        colorTheme: 'from-amber-400 to-orange-500'
    },
    {
        id: 'ms_prev_2',
        title: '逻辑复述',
        category: 'cognitive',
        status: 'unlocked',
        unlockDate: '2023-10-15',
        age: '2岁3个月',
        description: '能够包含因果关系地复述一个简短的故事。',
        aiCommentary: '2023年10月15日，小迪不仅记住了故事，更理解了逻辑。当他说出“因为...所以...”的那一刻，理性的光芒开始在他眼中闪烁。',
        relatedRecordId: 'm5',
        icon: BrainCircuit,
        colorTheme: 'from-emerald-400 to-teal-500'
    },
    {
        id: 'ms_start',
        title: '第一次叫妈妈',
        category: 'speech',
        status: 'unlocked',
        unlockDate: '2022-05-20',
        age: '1岁0个月',
        description: '清晰、有意识地对着目前喊出“妈妈”。',
        aiCommentary: '2022年5月20日，这是一声划破宇宙寂静的呼唤。这声“妈妈”，是依恋关系的最高加冕，是世界上最动听的音符。',
        relatedRecordId: 'e3', // Mock
        icon: Baby,
        colorTheme: 'from-rose-400 to-red-500'
    }
];

import { ScrollText, HeartHandshake, Library, Gift, BrainCircuit, Baby } from 'lucide-react';

// --- CERTIFICATE MODAL ---
const CertificateModal: React.FC<{
    milestone: MilestoneNode;
    onClose: () => void;
}> = ({ milestone, onClose }) => {
    const [isPlaying, setIsPlaying] = useState(false);

    return (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-sm bg-[#fffbf0] rounded-2xl relative overflow-hidden shadow-2xl animate-scale-up border-4 border-double border-[#e6d8c5]" 
                onClick={e => e.stopPropagation()}
            >
                {/* Certificate Decor */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200"></div>
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                    <Trophy size={120} className="text-amber-900" />
                </div>

                <div className="p-8 text-center relative z-10">
                    {/* Header */}
                    <div className="inline-flex items-center gap-2 mb-2 opacity-60">
                         <Crown size={14} className="text-amber-700"/>
                         <span className="text-[10px] font-black tracking-[0.2em] text-amber-900 uppercase">CERTIFICATE OF GROWTH</span>
                         <Crown size={14} className="text-amber-700"/>
                    </div>
                    
                    <h2 className="text-2xl font-black text-slate-900 mb-1 font-serif tracking-tight">成长里程碑证书</h2>
                    <div className="w-16 h-1 bg-amber-400 mx-auto mb-6 rounded-full"></div>

                    {/* Badge Icon */}
                    <div className={`w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br ${milestone.colorTheme} p-1 shadow-xl shadow-amber-100/50 relative`}>
                        <div className="w-full h-full bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/40">
                             <milestone.icon size={48} className="text-white drop-shadow-md" />
                        </div>
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-black px-3 py-0.5 rounded-full border-2 border-white shadow-sm whitespace-nowrap">
                            {milestone.unlockDate}
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-slate-800 mb-4">{milestone.title}</h3>

                    {/* The Grand AI Copy */}
                    <div className="bg-white/60 p-4 rounded-xl border border-amber-100 mb-6 relative">
                        <Quote size={20} className="absolute -top-2 -left-1 text-amber-300 fill-amber-300" />
                        <p className="text-sm text-slate-600 font-serif leading-relaxed text-justify indent-6">
                            {milestone.aiCommentary}
                        </p>
                        <Quote size={20} className="absolute -bottom-2 -right-1 text-amber-300 fill-amber-300 rotate-180" />
                    </div>

                    {/* Evidence Player Button (Inline) */}
                    {milestone.relatedRecordId && (
                        <div className="mb-4">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsPlaying(!isPlaying);
                                }}
                                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all
                                    ${isPlaying 
                                        ? 'bg-amber-50 text-amber-600 border border-amber-200' 
                                        : 'bg-slate-900 text-white'
                                    }
                                `}
                            >
                                {isPlaying ? (
                                    <>
                                        <Pause size={16} fill="currentColor" /> 正在重温 (00:12)
                                    </>
                                ) : (
                                    <>
                                        <Play size={16} fill="currentColor" /> 重温那一刻
                                    </>
                                )}
                            </button>
                            
                            {/* Visualizer Animation */}
                            {isPlaying && (
                                <div className="mt-3 flex justify-center items-center gap-1 h-6">
                                    {[...Array(16)].map((_, i) => (
                                        <div 
                                            key={i} 
                                            className="w-1 bg-amber-400 rounded-full animate-bounce" 
                                            style={{ 
                                                height: Math.random() * 20 + 4 + 'px', 
                                                animationDuration: '0.8s', 
                                                animationDelay: i * 0.05 + 's' 
                                            }}
                                        ></div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex justify-between items-end border-t border-amber-100 pt-4 opacity-50">
                        <div className="text-left">
                            <p className="text-[8px] font-bold uppercase tracking-wider">Awarded To</p>
                            <p className="font-script text-lg text-slate-800">Duoduo</p>
                        </div>
                        <div className="text-right">
                             <div className="w-12 h-12 border-2 border-amber-800 rounded-full flex items-center justify-center opacity-40 rotate-12">
                                 <span className="text-[8px] font-black text-amber-900 text-center leading-tight">VOICE<br/>BUD<br/>VERIFIED</span>
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MilestoneTimelineView: React.FC<MilestoneTimelineProps> = ({ onClose, onOpenRecord }) => {
  const [selectedMilestone, setSelectedMilestone] = useState<MilestoneNode | null>(null);

  // Sorting Logic: Unlocked (Newest -> Oldest) then Locked
  const sortedMilestones = useMemo(() => {
    const unlocked = MILESTONES.filter(m => m.status === 'unlocked')
        .sort((a, b) => {
            if (!a.unlockDate || !b.unlockDate) return 0;
            return new Date(b.unlockDate).getTime() - new Date(a.unlockDate).getTime();
        });
    const locked = MILESTONES.filter(m => m.status === 'locked');
    return [...unlocked, ...locked];
  }, []);

  const handleNodeClick = (ms: MilestoneNode) => {
      if (ms.status === 'unlocked') {
          setSelectedMilestone(ms);
      }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#fcfaf7] animate-slide-up flex flex-col">
       {/* Header */}
       <div className="pt-14 px-5 pb-4 bg-white/90 backdrop-blur-sm border-b border-gray-100 z-20 flex items-center justify-between sticky top-0">
           <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600">
               <ChevronLeft size={24} />
           </button>
           <div className="text-center">
               <h2 className="text-lg font-black text-slate-800 flex items-center justify-center gap-2">
                   <Mountain size={20} className="text-orange-500" /> 成长里程碑
               </h2>
           </div>
           <div className="w-10"></div>
       </div>

       {/* TIMELINE CONTENT */}
       <div className="flex-1 overflow-y-auto px-6 py-8 relative">
           
           {/* Stats Header */}
           <div className="mb-10 text-center">
               <p className="text-sm text-gray-400 font-medium mb-1">已攀登</p>
               <div className="text-3xl font-black text-slate-800 font-serif mb-2">560 天</div>
               <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-bold">
                   <Flag size={12} fill="currentColor" /> 已插上 {sortedMilestones.filter(m => m.status === 'unlocked').length} 面旗帜
               </div>
           </div>

           {/* The Path Line */}
           <div className="absolute left-[2.25rem] top-24 bottom-0 w-0.5 bg-gray-200 border-l-2 border-dashed border-gray-300"></div>

           <div className="space-y-12 relative z-10 pb-20">
               {sortedMilestones.map((ms, index) => {
                   const isLocked = ms.status === 'locked';
                   const Icon = ms.icon;
                   
                   return (
                       <div 
                           key={ms.id} 
                           onClick={() => handleNodeClick(ms)}
                           className={`relative pl-12 group ${!isLocked ? 'cursor-pointer' : ''}`}
                       >
                           {/* Timeline Node/Dot */}
                           <div className={`
                               absolute left-0 w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300 z-10
                               ${isLocked 
                                   ? 'bg-gray-100 border-gray-200 text-gray-300' 
                                   : `bg-white border-white shadow-lg ring-4 ring-opacity-20 ${ms.colorTheme.replace('from-', 'ring-').split(' ')[0]} text-white`
                               }
                           `}>
                               {isLocked ? (
                                   <Lock size={16} />
                               ) : (
                                   <div className={`w-full h-full rounded-full flex items-center justify-center bg-gradient-to-br ${ms.colorTheme}`}>
                                       <Icon size={18} />
                                   </div>
                               )}
                           </div>

                           {/* Content Card */}
                           <div className={`
                               rounded-2xl p-5 border transition-all duration-300
                               ${isLocked 
                                   ? 'bg-gray-50 border-gray-100 opacity-60' 
                                   : 'bg-white border-gray-100 shadow-sm group-hover:shadow-md group-hover:border-orange-200 group-active:scale-[0.98]'
                               }
                           `}>
                               <div className="flex justify-between items-start mb-2">
                                   <div>
                                       <div className="flex items-center gap-2 mb-1">
                                           <h3 className={`font-black text-base ${isLocked ? 'text-gray-400' : 'text-slate-800'}`}>
                                               {ms.title}
                                           </h3>
                                           {!isLocked && (
                                               <Sparkles size={14} className="text-yellow-400 fill-yellow-400 animate-pulse" />
                                           )}
                                       </div>
                                       <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                            {isLocked ? '待解锁目标' : ms.unlockDate} · {ms.age}
                                       </p>
                                   </div>
                                   {isLocked ? (
                                       <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                           <MapPin size={16} className="text-gray-300" />
                                       </div>
                                   ) : (
                                        <div className="bg-orange-50 px-2 py-1 rounded text-[10px] font-bold text-orange-500">
                                            查看证书
                                        </div>
                                   )}
                               </div>
                               
                               <p className="text-xs text-gray-500 leading-relaxed font-medium">
                                   {ms.description}
                               </p>

                               {!isLocked && (
                                   <div className="mt-3 flex items-center gap-2 text-[10px] text-gray-400">
                                       <Footprints size={12} />
                                       <span>点击查看这一刻的荣耀证明</span>
                                   </div>
                               )}
                           </div>
                       </div>
                   );
               })}
           </div>

           {/* Journey Start Marker (Visually at bottom) */}
           <div className="pl-12 relative opacity-50 pb-8">
               <div className="absolute left-1 top-0 w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center border-4 border-white">
                   <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
               </div>
               <p className="text-xs font-bold text-gray-400 pt-1.5">旅程的起点 · 出生</p>
           </div>
       </div>

       {/* OVERLAYS */}
       {selectedMilestone && (
           <CertificateModal 
               milestone={selectedMilestone} 
               onClose={() => setSelectedMilestone(null)} 
           />
       )}
    </div>
  );
};

export default MilestoneTimelineView;
