
import React, { useState, useMemo } from 'react';
import { RecordItem } from '../types';
import { 
  X, ChevronLeft, Quote, Heart, Search, Filter, 
  Play, Pause, Share2
} from 'lucide-react';

interface QuotesLibraryViewProps {
  records: RecordItem[];
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
}

const QuotesLibraryView: React.FC<QuotesLibraryViewProps> = ({ records, onClose, onToggleFavorite }) => {
  const [filterType, setFilterType] = useState<'all' | 'favorites'>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Filter for quotes/speech/logic types
  const quoteRecords = useMemo(() => {
      let filtered = records.filter(r => 
          r.type === 'speech' || r.type === 'logic' || r.category === 'quote' || r.transcript
      );
      
      if (filterType === 'favorites') {
          filtered = filtered.filter(r => r.isFavorited);
      }
      
      // Sort by date desc
      return filtered.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [records, filterType]);

  const togglePlay = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setPlayingId(playingId === id ? null : id);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#fcfaf7] animate-slide-up flex flex-col">
       
       {/* Header */}
       <div className="pt-14 px-5 pb-4 bg-white border-b border-gray-100 flex items-center justify-between z-20">
           <div className="flex items-center gap-2">
               <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600">
                   <ChevronLeft size={24} />
               </button>
               <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                   <Quote size={20} className="text-indigo-500 fill-indigo-500" /> 金句馆
               </h2>
           </div>
           
           {/* Filter Switch */}
           <div className="flex bg-gray-100 rounded-full p-1 relative">
               {/* Sliding bg */}
               <div className={`absolute top-1 bottom-1 w-[50%] bg-white rounded-full shadow-sm transition-all duration-300 ${filterType === 'favorites' ? 'left-[48%]' : 'left-1'}`}></div>
               
               <button 
                  onClick={() => setFilterType('all')}
                  className={`relative z-10 px-4 py-1 text-xs font-bold transition-colors ${filterType === 'all' ? 'text-slate-800' : 'text-gray-400'}`}
               >
                   全部
               </button>
               <button 
                  onClick={() => setFilterType('favorites')}
                  className={`relative z-10 px-4 py-1 text-xs font-bold transition-colors flex items-center gap-1 ${filterType === 'favorites' ? 'text-rose-500' : 'text-gray-400'}`}
               >
                   <Heart size={10} fill={filterType === 'favorites' ? "currentColor" : "none"} /> 收藏
               </button>
           </div>
       </div>

       {/* Content List */}
       <div className="flex-1 overflow-y-auto p-5 pb-24 bg-[#fcfaf7]">
           {quoteRecords.length > 0 ? (
               <div className="grid gap-4">
                   {quoteRecords.map(item => (
                       <div 
                           key={item.id} 
                           className={`
                               bg-white rounded-2xl p-5 border shadow-sm transition-all
                               ${playingId === item.id ? 'border-indigo-200 ring-2 ring-indigo-50' : 'border-gray-100'}
                           `}
                       >
                           {/* Quote Content */}
                           <div className="relative mb-3">
                               <Quote size={24} className="absolute -top-1 -left-1 text-indigo-100 rotate-180" />
                               <p className="relative z-10 text-base font-black text-slate-800 leading-relaxed px-4">
                                   {item.transcript || item.summaryTitle}
                               </p>
                           </div>

                           {/* Meta & Actions */}
                           <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                               <div className="flex flex-col">
                                   <span className="text-[10px] font-bold text-gray-400">
                                       {new Date(item.timestamp).toLocaleDateString()}
                                   </span>
                                   <div className="flex gap-1 mt-1">
                                       {item.tags.map(t => (
                                           <span key={t} className="text-[9px] text-indigo-400 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                                               {t}
                                           </span>
                                       ))}
                                   </div>
                               </div>

                               <div className="flex items-center gap-3">
                                   <button 
                                      onClick={() => onToggleFavorite(item.id)}
                                      className={`p-2 rounded-full transition-colors ${item.isFavorited ? 'bg-rose-50 text-rose-500' : 'bg-gray-50 text-gray-300 hover:text-rose-300'}`}
                                   >
                                       <Heart size={16} fill={item.isFavorited ? "currentColor" : "none"} />
                                   </button>
                                   <button 
                                      onClick={(e) => togglePlay(e, item.id)}
                                      className={`p-2 rounded-full transition-colors ${playingId === item.id ? 'bg-indigo-500 text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                                   >
                                       {playingId === item.id ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                                   </button>
                               </div>
                           </div>
                       </div>
                   ))}
               </div>
           ) : (
               <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                   <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                       <Quote size={32} className="text-gray-300" />
                   </div>
                   <p className="text-sm font-bold">暂时没有相关金句</p>
               </div>
           )}
       </div>

    </div>
  );
};

export default QuotesLibraryView;
