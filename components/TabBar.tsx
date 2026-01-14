
import React from 'react';
import { Tab } from '../types';
import { LayoutGrid, AudioLines, Sparkles, CircleUser } from 'lucide-react';

interface TabBarProps {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const TabBar: React.FC<TabBarProps> = ({ currentTab, onTabChange }) => {
  const tabs = [
    { id: Tab.HOME, icon: LayoutGrid, label: '首页' },
    { id: Tab.TIMELINE, icon: AudioLines, label: '时光' },
    { id: Tab.MAGIC, icon: Sparkles, label: '魔法' },
    { id: Tab.PROFILE, icon: CircleUser, label: '我的' },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 z-50 bg-[#f8f6f2]/95 backdrop-blur-lg border-t border-gray-200/50 pb-7 pt-2">
      <div className="flex items-center justify-around h-12 px-2">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex-1 flex flex-col items-center justify-center gap-1 group active:scale-95 transition-transform py-1"
            >
              <div className={`relative p-1 rounded-xl transition-all duration-300 ${isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'}`}>
                 <tab.icon 
                  size={24} 
                  strokeWidth={isActive ? 2.5 : 2}
                  className={`transition-all duration-300 ${isActive ? 'scale-110 drop-shadow-sm' : ''}`}
                />
              </div>
              <span className={`text-[10px] font-bold tracking-tight transition-all duration-300 ${isActive ? 'text-indigo-600 scale-105' : 'text-gray-400'}`}>
                  {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TabBar;
