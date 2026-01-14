
import React, { useState, useEffect, useRef } from 'react';
import { MagicProject, MagicToolType } from '../types';
import { 
  BookOpen, Mic2, Image as ImageIcon, Sparkles, ArrowRight, Loader2, Star, ShoppingBag, 
  Printer, Wand2, Palette, Share2, Crown, Zap, Music, Smile, ChevronRight, X, Play, Book, Quote,
  Languages, CheckCircle2, MessageCircle, Box, Camera, Aperture, Settings, ImagePlus, RotateCw, Download,
  Eraser, Layers, Eye, Music2, Disc, Sliders, AlertOctagon, Upload, RefreshCw, AudioLines, Hourglass, Bell
} from 'lucide-react';
import { generateStoryFromRecord, StoryResult, editImageWithGemini, translateBabyLanguage, BabyTranslation, composeLaughterSong, CompositionResult } from '../services/geminiService';

const MOCK_PROJECTS: MagicProject[] = [
    { id: 'p1', type: 'storybook', title: '小迪和月亮饼干', coverUrl: 'https://picsum.photos/300/400?seed=moon', createdAt: '2023-10-24', status: 'completed' },
];

const SAMPLE_RECORDS = [
    { id: 'r1', text: "妈妈，月亮是不是被咬了一口的饼干？", date: '10-24 19:30', tag: '金句', type: 'speech' },
    { id: 'r2', text: "我梦见坐着西瓜飞船去撞太阳！", date: '10-23 08:15', tag: '脑洞', type: 'speech' },
    { id: 'r3', text: "(哼唱) 啦啦啦...水...泡泡...", date: '10-22 20:00', tag: '哼唱', type: 'humming' },
    { id: 'r5', text: "Aa... ma... da... (连续音节)", date: '10-24 10:00', tag: '婴语', type: 'babble' },
    { id: 'r6', text: "(咯咯大笑)", date: '10-24 11:00', tag: '笑声', type: 'laugh' },
];

interface MagicViewProps {
  magicItems: MagicProject[];
}

const MagicView: React.FC<MagicViewProps> = ({ magicItems }) => {
  const [projects, setProjects] = useState<MagicProject[]>(MOCK_PROJECTS);
  const [activeStudio, setActiveStudio] = useState<MagicToolType | 'translator' | null>(null);

  // Studio States
  const [storyStep, setStoryStep] = useState(0); 
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [storyStyle, setStoryStyle] = useState("宫崎骏水彩");
  const [storyResult, setStoryResult] = useState<StoryResult | null>(null);
  
  // Image Editor States
  const [editorStep, setEditorStep] = useState(0); 
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  const [editResult, setEditResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStartTool = (type: MagicToolType | 'translator') => {
      setActiveStudio(type);
      setStoryStep(0);
      setEditorStep(0);
      setSelectedRecord(null);
      setSelectedImage(null);
      setEditPrompt("");
      setEditResult(null);
  };

  const closeStudio = () => setActiveStudio(null);

  // --- Story Functions ---
  const handleStoryGenerate = async () => {
      if (!selectedRecord) return;
      setStoryStep(2); 
      const result = await generateStoryFromRecord(selectedRecord.text, storyStyle);
      setTimeout(() => {
          setStoryResult(result);
          setStoryStep(3);
          const newProject: MagicProject = {
              id: `p${Date.now()}`,
              type: 'storybook',
              title: result.title,
              coverUrl: `https://picsum.photos/300/400?seed=${result.title}`,
              createdAt: new Date().toISOString().split('T')[0],
              status: 'completed'
          };
          setProjects([newProject, ...projects]);
      }, 3000);
  };

  // --- Image Editor Functions ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setSelectedImage(reader.result as string);
              setEditorStep(1);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleImageEdit = async () => {
      if (!selectedImage || !editPrompt) return;
      setEditorStep(2); // Loading
      try {
          // Remove data:image/xxx;base64, prefix for the API
          const base64Data = selectedImage.split(',')[1]; 
          const result = await editImageWithGemini(base64Data, editPrompt);
          if (result) {
              setEditResult(result);
              setEditorStep(3);
          } else {
              alert("生成失败，请重试");
              setEditorStep(1);
          }
      } catch (e) {
          console.error(e);
          setEditorStep(1);
      }
  };

  const Header = () => (
      <div className="flex justify-between items-center mb-6 px-1">
          <div className="flex items-center gap-2">
             <div className="text-orange-500"><Sparkles size={24} fill="currentColor"/></div>
             <h1 className="text-2xl font-black text-slate-800 tracking-tight">魔法工坊</h1>
          </div>
          <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-400 shadow-sm border border-gray-100 hover:text-slate-600 active:scale-95 transition-all">
              <Bell size={20} />
          </button>
      </div>
  );

  const Dashboard = () => (
      <div className="space-y-8 animate-fade-in pb-24">
          
        {/* HERO CARD: Storybook */}
        <div className="bg-gradient-to-b from-[#FFF0E5] to-[#FFF5F0] rounded-[32px] p-6 shadow-sm border border-orange-50 relative overflow-hidden">
            <div className="flex justify-between items-start mb-5 relative z-10">
                <div>
                    <h2 className="text-2xl font-black text-slate-800 mb-1">魔法绘本</h2>
                    <p className="text-sm font-bold text-[#FF8F75]">把咿呀学语变成童话故事</p>
                </div>
                <div className="bg-white px-3 py-1.5 rounded-full shadow-sm text-xs font-bold text-slate-600 cursor-pointer active:scale-95 transition-transform">
                    查看绘本库
                </div>
            </div>

            {/* Preview Covers */}
            <div className="flex gap-4 mb-8 relative z-10">
                {/* Cover 1 */}
                <div className="flex-1">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-lg mb-2 relative group transform rotate-[-2deg] hover:rotate-0 transition-transform duration-300">
                        <img src="https://picsum.photos/300/400?seed=fairy" className="w-full h-full object-cover" alt="Fairy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    </div>
                    <div className="pl-1">
                        <p className="text-sm font-black text-slate-800">花园小精灵</p>
                        <p className="text-[10px] text-gray-400 font-bold">吉卜力风格</p>
                    </div>
                </div>
                {/* Cover 2 */}
                <div className="flex-1 mt-4">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-lg mb-2 relative group transform rotate-[2deg] hover:rotate-0 transition-transform duration-300">
                         <img src="https://picsum.photos/300/400?seed=space" className="w-full h-full object-cover" alt="Space" />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    </div>
                     <div className="pl-1">
                        <p className="text-sm font-black text-slate-800">太空大冒险</p>
                        <p className="text-[10px] text-gray-400 font-bold">皮克斯风格</p>
                     </div>
                </div>
            </div>

            {/* Big CTA */}
            <button 
                onClick={() => handleStartTool('storybook')}
                className="w-full py-4 bg-[#FF7E67] text-white rounded-2xl font-black text-lg shadow-xl shadow-orange-200 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform relative z-10 group"
            >
                <BookOpen size={20} className="group-hover:animate-bounce" /> 生成故事
            </button>
            
            {/* Background Decor */}
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-orange-100 rounded-full blur-3xl opacity-60"></div>
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-white/40 to-transparent pointer-events-none"></div>
        </div>

        {/* TOOLS GRID */}
        <div className="grid grid-cols-2 gap-4">
             {/* AI Image Edit */}
            <div 
                onClick={() => handleStartTool('image_editor')}
                className="bg-white p-5 rounded-[32px] shadow-sm border border-gray-100 relative overflow-hidden group active:scale-[0.98] transition-transform cursor-pointer h-48 flex flex-col justify-between"
            >
                <div>
                    <div className="flex justify-between items-start mb-4">
                         <div className="w-12 h-12 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Camera size={22} />
                        </div>
                        <div className="bg-pink-100 text-pink-500 text-[9px] font-black px-2 py-0.5 rounded-md">
                            公测版
                        </div>
                    </div>
                    <h3 className="text-base font-black text-slate-800 mb-1">AI 风格修图</h3>
                    <p className="text-xs text-gray-400 font-bold">让照片变艺术画作</p>
                </div>
                
                {/* Decor */}
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-pink-50 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute bottom-4 right-4 text-pink-200">
                    <Wand2 size={40} className="opacity-20 transform -rotate-12" />
                </div>
            </div>

            {/* Baby Translator */}
            <div 
                onClick={() => handleStartTool('translator')}
                className="bg-white p-5 rounded-[32px] shadow-sm border border-gray-100 relative overflow-hidden group active:scale-[0.98] transition-transform cursor-pointer h-48 flex flex-col justify-between"
            >
                <div>
                    <div className="w-12 h-12 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <AudioLines size={22} />
                    </div>
                    <h3 className="text-base font-black text-slate-800 mb-1">婴语翻译</h3>
                    <p className="text-xs text-gray-400 font-bold">听懂宝宝的第一句话</p>
                </div>

                {/* Decor */}
                 <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-yellow-50 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-opacity"></div>
                 <div className="absolute bottom-0 right-0">
                     <svg width="80" height="40" viewBox="0 0 80 40" className="text-yellow-100 fill-current opacity-50">
                         <path d="M0 40 C 20 20, 40 40, 60 20 L 80 40 Z" />
                         <path d="M20 40 C 40 10, 60 40, 80 10 L 100 40 Z" opacity="0.5" />
                     </svg>
                 </div>
            </div>
        </div>

        {/* RECENT CREATIONS */}
        <div>
            <div className="flex justify-between items-center mb-5 px-2">
                <h2 className="text-lg font-black text-slate-800">最近的魔法创作</h2>
                <button className="text-xs font-bold text-[#FF7E67]">查看全部</button>
            </div>
            
            <div className="space-y-4">
                {/* Item 1: Generating */}
                <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm flex items-center gap-5 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-yellow-400"></div>
                    <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                        <Hourglass size={24} className="animate-spin-slow" />
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <h4 className="font-black text-slate-800 text-base">睡前故事</h4>
                            <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-bold flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse"></div> 生成中
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 font-bold">正在生成《瞌睡熊》...</p>
                    </div>
                </div>

                {/* Item 2: Completed */}
                <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm flex items-center gap-5 relative overflow-hidden group">
                     <div className="w-14 h-14 bg-orange-100 rounded-2xl overflow-hidden relative shadow-inner">
                         <img src="https://picsum.photos/100/100?seed=bath" className="w-full h-full object-cover" alt="Bath" />
                         <div className="absolute bottom-0 right-0 p-1 bg-black/50 rounded-tl-lg">
                             <ImageIcon size={8} className="text-white" />
                         </div>
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                            <h4 className="font-black text-slate-800 text-base">洗澡时间</h4>
                            <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-bold">
                                已完成
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 font-bold">昨天 · 2个版本</p>
                    </div>
                    <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-[#FF7E67] hover:text-white transition-colors shadow-sm">
                        <Download size={18} />
                    </button>
                </div>
            </div>
        </div>
      </div>
  );

  return (
    <div className="px-5 pt-6 pb-24 h-full overflow-y-auto bg-[#FFFBF9] no-scrollbar">
       <Header />
       <Dashboard />
       
       {/* STORYBOOK STUDIO MODAL */}
       {activeStudio === 'storybook' && (
           <div className="fixed inset-0 z-50 bg-[#fafafa] animate-slide-up flex flex-col">
               <div className="px-5 py-4 bg-white/90 border-b border-gray-100 flex items-center justify-between">
                   <button onClick={closeStudio} className="p-2 -ml-2 text-gray-600"><X size={24} /></button>
                   <h2 className="font-bold text-lg">魔法绘本</h2>
                   <div className="w-8"></div>
               </div>
               <div className="flex-1 overflow-y-auto p-5 pb-24">
                   {storyStep === 0 && (
                       <div>
                           <h3 className="font-bold text-xl mb-6 text-gray-800">选择灵感记录</h3>
                           {SAMPLE_RECORDS.filter(r => r.type === 'speech').map(rec => (
                               <div key={rec.id} onClick={() => { setSelectedRecord(rec); setStoryStep(1); }} className="bg-white p-4 rounded-2xl border border-gray-100 mb-3 cursor-pointer">
                                   <p className="font-bold text-gray-800 text-sm mb-1 line-clamp-1">"{rec.text}"</p>
                                   <p className="text-[10px] text-gray-400">{rec.date}</p>
                               </div>
                           ))}
                       </div>
                   )}
                   {storyStep === 2 && (
                       <div className="flex flex-col items-center justify-center py-20 text-center">
                           <Loader2 size={40} className="text-indigo-600 animate-spin mb-4" />
                           <p className="text-sm text-gray-500">AI 正在绘图，请稍候...</p>
                       </div>
                   )}
               </div>
           </div>
       )}

       {/* IMAGE EDITOR STUDIO MODAL */}
       {activeStudio === 'image_editor' && (
           <div className="fixed inset-0 z-50 bg-[#fafafa] animate-slide-up flex flex-col">
               <div className="px-5 py-4 bg-white/90 border-b border-gray-100 flex items-center justify-between">
                   <button onClick={closeStudio} className="p-2 -ml-2 text-gray-600"><X size={24} /></button>
                   <h2 className="font-bold text-lg flex items-center gap-2">
                       <ImagePlus size={20} className="text-violet-500"/> AI 修图师
                   </h2>
                   <div className="w-8"></div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-5 pb-24">
                   {/* STEP 0: UPLOAD */}
                   {editorStep === 0 && (
                       <div className="h-full flex flex-col items-center justify-center text-center">
                           <div 
                             onClick={() => fileInputRef.current?.click()}
                             className="w-64 h-64 bg-gray-100 rounded-3xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                           >
                               <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                                   <Upload size={24} className="text-gray-400" />
                               </div>
                               <p className="text-sm font-bold text-gray-600">上传照片</p>
                               <p className="text-xs text-gray-400 mt-1">支持 JPG, PNG</p>
                           </div>
                           <input 
                             type="file" 
                             ref={fileInputRef} 
                             className="hidden" 
                             accept="image/*"
                             onChange={handleImageUpload}
                           />
                       </div>
                   )}

                   {/* STEP 1: PROMPT INPUT */}
                   {editorStep === 1 && selectedImage && (
                       <div className="animate-fade-in">
                           <div className="mb-6 rounded-2xl overflow-hidden shadow-lg border border-gray-200">
                               <img src={selectedImage} alt="Original" className="w-full h-auto" />
                           </div>
                           
                           <div className="mb-6">
                               <label className="block text-sm font-bold text-gray-700 mb-2">你想怎么修改这张照片？</label>
                               <div className="relative">
                                   <textarea 
                                     value={editPrompt}
                                     onChange={(e) => setEditPrompt(e.target.value)}
                                     placeholder="例如：把背景换成星空，或者加一个复古滤镜..."
                                     className="w-full bg-white border border-gray-200 rounded-2xl p-4 h-32 text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none resize-none"
                                   />
                                   <div className="absolute bottom-3 right-3 text-violet-500">
                                       <Wand2 size={16} />
                                   </div>
                               </div>
                           </div>

                           <button 
                             onClick={handleImageEdit}
                             disabled={!editPrompt.trim()}
                             className={`w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${editPrompt.trim() ? 'bg-violet-600 active:scale-95 shadow-violet-200' : 'bg-gray-300 cursor-not-allowed'}`}
                           >
                               <Sparkles size={18} /> 开始施法
                           </button>
                       </div>
                   )}

                   {/* STEP 2: LOADING */}
                   {editorStep === 2 && (
                       <div className="h-full flex flex-col items-center justify-center text-center">
                           <div className="relative">
                               <div className="w-20 h-20 border-4 border-violet-100 rounded-full animate-pulse"></div>
                               <div className="absolute inset-0 flex items-center justify-center">
                                   <Loader2 size={32} className="text-violet-600 animate-spin" />
                               </div>
                           </div>
                           <h3 className="mt-6 text-lg font-bold text-gray-800">正在重绘现实...</h3>
                           <p className="text-xs text-gray-400 mt-2">Gemini 2.5 正在发挥想象力</p>
                       </div>
                   )}

                   {/* STEP 3: RESULT */}
                   {editorStep === 3 && editResult && (
                       <div className="animate-fade-in">
                           <div className="mb-6 relative rounded-2xl overflow-hidden shadow-xl border border-gray-200 group">
                               <img src={editResult} alt="Edited" className="w-full h-auto" />
                               <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-md font-bold">
                                   AI Generated
                               </div>
                           </div>

                           <div className="flex gap-3">
                               <button 
                                 onClick={() => setEditorStep(1)}
                                 className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600 flex items-center justify-center gap-2"
                               >
                                   <RefreshCw size={16} /> 再试一次
                               </button>
                               <button className="flex-1 py-3 bg-violet-600 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-violet-200">
                                   <Download size={16} /> 保存照片
                               </button>
                           </div>
                           
                           <div className="mt-8 bg-violet-50 p-4 rounded-xl border border-violet-100">
                               <p className="text-xs font-bold text-violet-800 mb-1">提示词</p>
                               <p className="text-xs text-violet-600">"{editPrompt}"</p>
                           </div>
                       </div>
                   )}
               </div>
           </div>
       )}

       {/* BABY TRANSLATOR PLACEHOLDER */}
       {activeStudio === 'translator' && (
           <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center animate-fade-in" onClick={closeStudio}>
               <div className="bg-white rounded-[32px] p-8 w-full max-w-sm text-center animate-scale-up" onClick={e => e.stopPropagation()}>
                   <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                       <Languages size={40} className="text-yellow-600" />
                   </div>
                   <h3 className="text-xl font-black text-slate-800 mb-2">婴语翻译官</h3>
                   <p className="text-sm text-gray-500 mb-8 px-4">
                       上传或录制宝宝的咿呀学语，AI 将尝试解读其中隐藏的情绪密码！<br/>(即将上线)
                   </p>
                   <button onClick={closeStudio} className="w-full py-3.5 bg-slate-900 text-white rounded-2xl font-bold">
                       知道了
                   </button>
               </div>
           </div>
       )}
    </div>
  );
};

export default MagicView;
