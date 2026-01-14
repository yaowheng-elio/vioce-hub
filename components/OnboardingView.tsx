
import React, { useState, useEffect, useMemo } from 'react';
import { AppMode } from '../types';
import { 
  Wifi, Bluetooth, Mic2, CheckCircle2, ChevronRight, 
  Baby, UserCircle, Music, Calendar, Info, Sparkles, ShieldCheck
} from 'lucide-react';

interface OnboardingViewProps {
  onComplete: (name: string, birthDate: string, mode: AppMode) => void;
}

const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0); // 0: Pair, 1: Profile & Mode, 2: Voice Hub
  const [childName, setChildName] = useState('小迪'); // Pre-filled as requested
  const [birthDate, setBirthDate] = useState('2022-05-20');
  const [deviceFound, setDeviceFound] = useState(false);
  
  // Voice recording states
  const [recordingTarget, setRecordingTarget] = useState<'baby' | 'mom' | 'dad' | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({ baby: 0, mom: 0, dad: 0 });

  const calculatedMode = useMemo(() => {
    const birth = new Date(birthDate);
    const now = new Date();
    const ageInMonths = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    return ageInMonths < 24 ? AppMode.BABBLE : AppMode.DIALOG;
  }, [birthDate]);

  useEffect(() => {
    if (step === 0) {
      const timer = setTimeout(() => setDeviceFound(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const startSampling = (target: 'baby' | 'mom' | 'dad') => {
    setRecordingTarget(target);
    let p = 0;
    const interval = setInterval(() => {
      p += 10;
      setProgress(prev => ({ ...prev, [target]: p }));
      if (p >= 100) {
        clearInterval(interval);
        setRecordingTarget(null);
      }
    }, 100);
  };

  const handleFinish = () => {
    onComplete(childName, birthDate, calculatedMode);
  };

  return (
    <div className="h-full flex flex-col bg-[#fcfaf7] px-8 pt-20 animate-fade-in overflow-hidden relative">
      {/* Step Indicator */}
      <div className="flex gap-2 mb-10">
        {[0, 1, 2].map(i => (
          <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'w-8 bg-orange-500' : 'w-3 bg-orange-100'}`} />
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        {/* Step 0: Pairing */}
        {step === 0 && (
          <div className="animate-slide-up flex-1 flex flex-col">
            <h2 className="text-2xl font-black text-gray-800 mb-2">连接声芽设备</h2>
            <p className="text-gray-400 text-sm mb-12">开启设备并靠近手机，通过蓝牙安全绑定。</p>
            
            <div className="relative w-56 h-56 mx-auto mb-16 flex items-center justify-center">
               <div className={`absolute inset-0 bg-orange-100 rounded-full opacity-20 ${!deviceFound ? 'animate-ping' : ''}`}></div>
               <div className="relative w-40 h-40 bg-white rounded-full shadow-inner border border-orange-50 flex items-center justify-center z-10">
                  <Bluetooth size={48} className={`${deviceFound ? 'text-orange-500' : 'text-gray-300 animate-pulse'}`} />
               </div>
               
               {deviceFound && (
                 <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-full max-w-[200px] bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce z-20 border border-green-100">
                    <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white"><Wifi size={20}/></div>
                    <div className="text-left">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">搜索完成</p>
                      <p className="text-xs font-black text-gray-800">VoiceBud #728</p>
                    </div>
                 </div>
               )}
            </div>

            <div className="mt-auto pb-10">
              <button 
                onClick={() => setStep(1)} 
                disabled={!deviceFound}
                className={`w-full py-5 rounded-2xl font-black flex items-center justify-center gap-2 transition-all shadow-xl ${deviceFound ? 'bg-slate-900 text-white shadow-slate-200 active:scale-95' : 'bg-gray-100 text-gray-300 pointer-events-none'}`}
              >
                确认绑定并继续 <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Profile & Mode */}
        {step === 1 && (
          <div className="animate-slide-up flex-1 flex flex-col pb-10">
            <h2 className="text-2xl font-black text-gray-800 mb-2">宝宝档案</h2>
            <p className="text-gray-400 text-sm mb-8">建立档案，我们将为您定制专属成长模式。</p>
            
            <div className="space-y-4 mb-6">
              <div className="bg-white rounded-2xl p-4 border-2 border-orange-50 focus-within:border-orange-500 transition-colors shadow-sm">
                 <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-1">小名</p>
                 <input 
                  placeholder="如：小迪"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full bg-transparent text-gray-800 font-bold outline-none"
                />
              </div>

              <div className="bg-white rounded-2xl p-4 border-2 border-orange-50 focus-within:border-orange-500 transition-colors shadow-sm">
                 <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mb-1">出生日期</p>
                 <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-gray-400" />
                    <input 
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="bg-transparent text-gray-800 font-bold outline-none flex-1"
                    />
                 </div>
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-[2rem] p-6 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles size={40}/></div>
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-500 flex-shrink-0 shadow-sm">
                        {calculatedMode === AppMode.BABBLE ? <Baby size={24} /> : <Music size={24} />}
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-indigo-900 mb-1">
                            已自动匹配：{calculatedMode === AppMode.BABBLE ? '萌芽期模式' : '表达期模式'}
                        </h4>
                        <p className="text-[10px] text-indigo-700 leading-relaxed opacity-80">
                            {calculatedMode === AppMode.BABBLE 
                              ? '针对1-2岁：AI将敏锐捕捉第一次叫人、各种奇趣笑声和尝试发音的瞬间。' 
                              : '针对2-6岁：AI将深度解析逻辑金句、脑洞大开的故事和日常陪伴的情感互动。'}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-auto">
              <button 
                onClick={() => setStep(2)} 
                disabled={!childName}
                className={`w-full py-5 rounded-2xl font-black flex items-center justify-center gap-2 transition-all shadow-xl ${childName ? 'bg-slate-900 text-white shadow-slate-200 active:scale-95' : 'bg-gray-100 text-gray-300 pointer-events-none'}`}
              >
                确认信息并下一步 <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Voice Hub (Consolidated) */}
        {step === 2 && (
          <div className="animate-slide-up flex-1 flex flex-col pb-10">
            <h2 className="text-2xl font-black text-gray-800 mb-2">声纹实验室</h2>
            <div className="bg-orange-50 p-4 rounded-2xl mb-8 flex items-start gap-3 border border-orange-100">
                <ShieldCheck className="text-orange-500 flex-shrink-0" size={18} />
                <p className="text-[11px] text-orange-700 leading-relaxed">
                   <strong>录入声纹的意义：</strong><br/>
                   1. 嘈杂环境精准识别：在电视或背景音中锁定宝宝声音。<br/>
                   2. 深度关系分析：智能区分“谁在陪宝宝”，统计有效陪伴时长。
                </p>
            </div>

            <div className="space-y-4 flex-1">
                {/* Voice Entry: Child */}
                <div 
                    onClick={() => !recordingTarget && startSampling('baby')}
                    className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex items-center justify-between shadow-sm ${progress.baby === 100 ? 'border-green-100 bg-green-50/30' : 'border-gray-100 bg-white active:border-orange-500'}`}
                >
                    <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${progress.baby === 100 ? 'bg-green-100 text-green-600' : 'bg-orange-50 text-orange-500'}`}>
                            {recordingTarget === 'baby' ? <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent animate-spin rounded-full"></div> : <Baby size={24} />}
                        </div>
                        <div>
                            <p className="text-sm font-black text-gray-800">{childName} 的声纹</p>
                            <p className="text-[10px] text-gray-400">{progress.baby === 100 ? '已就绪' : recordingTarget === 'baby' ? '正在采样...' : '建立宝宝专属特征'}</p>
                        </div>
                    </div>
                    {progress.baby === 100 ? <CheckCircle2 size={20} className="text-green-500" /> : <Mic2 size={18} className="text-gray-300" />}
                </div>

                {/* Voice Entry: Parents */}
                <div className="grid grid-cols-2 gap-3">
                    {(['mom', 'dad'] as const).map(role => (
                        <div 
                            key={role}
                            onClick={() => !recordingTarget && startSampling(role)}
                            className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex flex-col items-center gap-3 shadow-sm ${progress[role] === 100 ? 'border-green-100 bg-green-50/30' : 'border-gray-100 bg-white active:border-indigo-500'}`}
                        >
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${progress[role] === 100 ? 'bg-green-100 text-green-600' : 'bg-indigo-50 text-indigo-500'}`}>
                                {recordingTarget === role ? <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent animate-spin rounded-full"></div> : <UserCircle size={24} />}
                            </div>
                            <p className="text-xs font-black text-gray-800">{role === 'mom' ? '妈妈' : '爸爸'}声纹</p>
                            {progress[role] === 100 && <CheckCircle2 size={16} className="text-green-500" />}
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-auto space-y-4">
              <div className="flex items-center gap-2 justify-center text-[10px] text-gray-400">
                  <Info size={12} /> 若跳过，AI 将使用通用识别（嘈杂环境效果略差）
              </div>
              <button 
                onClick={handleFinish}
                className="w-full py-5 rounded-2xl font-black flex items-center justify-center gap-2 bg-slate-900 text-white shadow-xl shadow-slate-200 active:scale-95 transition-all"
              >
                {Object.values(progress).some((p: any) => p > 0) ? '保存声纹并开启' : '直接开启声芽之旅'} <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OnboardingView;
