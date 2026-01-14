
import React, { useState, useEffect } from 'react';
import TabBar from './components/TabBar';
import HomeView from './components/HomeView';
import TimelineView from './components/TimelineView';
import MagicView from './components/MagicView';
import ProfileView from './components/ProfileView';
import LoginView from './components/LoginView';
import OnboardingView from './components/OnboardingView';
import WeeklyReportView from './components/WeeklyReportView';
import QuotesLibraryView from './components/QuotesLibraryView';
import RecordDetailView from './components/RecordDetailView'; // Import globally
import RadarDetailView from './components/RadarDetailView'; // IMPORT NEW COMPONENT
import MilestoneTimelineView from './components/MilestoneTimelineView'; // IMPORT NEW MILESTONE VIEW
import { Tab, AppMode, TimelineModalType, ViewScope, TimelineParams, UserSession, RecordItem } from './types';
import { MOCK_DEVICE, MOCK_RECORDS, MOCK_MAGIC_ITEMS } from './constants';
import { Wifi, Battery, Signal } from 'lucide-react';
import { WeeklyInsight } from './services/geminiService';

const App: React.FC = () => {
  const [session, setSession] = useState<UserSession>({
    isLoggedIn: false,
    isInitialized: false
  });
  
  const [currentTab, setCurrentTab] = useState<Tab>(Tab.HOME);
  const [appMode, setAppMode] = useState<AppMode>(AppMode.DIALOG);
  const [timelineParams, setTimelineParams] = useState<TimelineParams | null>(null);
  const [targetBadgeId, setTargetBadgeId] = useState<string | null>(null);
  
  // NEW OVERLAY STATES
  const [activeOverlay, setActiveOverlay] = useState<'NONE' | 'WEEKLY_REPORT' | 'QUOTES_LIBRARY' | 'RADAR_DETAIL' | 'MILESTONES'>('NONE');
  const [weeklyInsightData, setWeeklyInsightData] = useState<WeeklyInsight | null>(null);
  
  // GLOBAL STATE FOR records
  const [records, setRecords] = useState<RecordItem[]>(MOCK_RECORDS);
  const [globalSelectedRecord, setGlobalSelectedRecord] = useState<RecordItem | null>(null);

  const handleToggleFavorite = (id: string) => {
    setRecords(prev => prev.map(r => 
        r.id === id ? { ...r, isFavorited: !r.isFavorited } : r
    ));
    // Also update the global selected record if it matches
    if (globalSelectedRecord && globalSelectedRecord.id === id) {
        setGlobalSelectedRecord(prev => prev ? { ...prev, isFavorited: !prev.isFavorited } : null);
    }
  };

  const handleNavigateToTimeline = (modal: TimelineModalType, scope: ViewScope = 'week') => {
    setTimelineParams({ modal, scope });
    setCurrentTab(Tab.TIMELINE);
  };

  const handleBadgeClick = (badgeId: string) => {
      setTargetBadgeId(badgeId);
      setCurrentTab(Tab.PROFILE);
  };

  // --- NEW HANDLERS ---
  const handleOpenWeeklyReport = (insight: WeeklyInsight | null) => {
      setWeeklyInsightData(insight);
      setActiveOverlay('WEEKLY_REPORT');
  };

  const handleOpenQuotesLibrary = () => {
      setActiveOverlay('QUOTES_LIBRARY');
  };

  const handleOpenRadarDetail = () => {
      setActiveOverlay('RADAR_DETAIL');
  };

  const handleOpenMilestones = () => {
      setActiveOverlay('MILESTONES');
  };

  const handleOpenBadgeGallery = () => {
      setTargetBadgeId('GALLERY'); // Special ID to open wall without selection
      setCurrentTab(Tab.PROFILE);
  };
  
  const handleOpenRecordFromReport = (recordId: string) => {
      // Find the record
      const record = records.find(r => r.id === recordId) || records[0]; // Fallback to first if not found in mock
      if (record) {
          setGlobalSelectedRecord(record);
          // If we are in milestone view, we might want to keep it open underneath or close it? 
          // Current behavior: `activeOverlay` switches to NONE so record detail shows. 
          // Ideally, we might want stacking, but for MVP, closing overlay works.
          setActiveOverlay('NONE'); 
      }
  };

  const handleLoginSuccess = (phone: string) => {
    if (phone === 'GUEST_SKIP') {
      // Auto-initialize for guest/test mode
      setSession({
        isLoggedIn: true,
        isInitialized: true,
        phoneNumber: 'GUEST',
        childName: '小迪',
        childBirthDate: '2021-05-20'
      });
      setAppMode(AppMode.DIALOG);
    } else {
      setSession(prev => ({ ...prev, isLoggedIn: true, phoneNumber: phone }));
    }
  };

  const handleInitComplete = (childName: string, birthDate: string, mode: AppMode) => {
    setSession(prev => ({ ...prev, isInitialized: true, childName, childBirthDate: birthDate }));
    setAppMode(mode);
  };

  const renderContent = () => {
    if (!session.isLoggedIn) {
      return <LoginView onLoginSuccess={handleLoginSuccess} />;
    }

    if (!session.isInitialized) {
      return <OnboardingView onComplete={handleInitComplete} />;
    }

    switch (currentTab) {
      case Tab.HOME:
        return (
          <HomeView 
            mode={appMode} 
            setMode={setAppMode} 
            deviceStatus={MOCK_DEVICE} 
            onNavigate={handleNavigateToTimeline}
            onBadgeClick={handleBadgeClick}
            onOpenWeeklyReport={handleOpenWeeklyReport}
            onOpenQuotesLibrary={handleOpenQuotesLibrary}
            onOpenBadgeGallery={handleOpenBadgeGallery}
            onOpenRadarDetail={handleOpenRadarDetail}
            onOpenMilestones={handleOpenMilestones}
          />
        );
      case Tab.TIMELINE:
        return (
          <TimelineView 
            records={records} 
            initialParams={timelineParams}
            onClearParams={() => setTimelineParams(null)}
            onToggleFavorite={handleToggleFavorite}
          />
        );
      case Tab.MAGIC:
        return <MagicView magicItems={MOCK_MAGIC_ITEMS} />;
      case Tab.PROFILE:
        return (
            <ProfileView 
                deviceStatus={MOCK_DEVICE} 
                records={records}
                onToggleFavorite={handleToggleFavorite}
                initialBadgeId={targetBadgeId}
            />
        );
      default:
        return (
            <HomeView 
                mode={appMode} 
                setMode={setAppMode} 
                deviceStatus={MOCK_DEVICE} 
                onNavigate={handleNavigateToTimeline} 
                onBadgeClick={handleBadgeClick}
                onOpenWeeklyReport={handleOpenWeeklyReport}
                onOpenQuotesLibrary={handleOpenQuotesLibrary}
                onOpenBadgeGallery={handleOpenBadgeGallery}
                onOpenRadarDetail={handleOpenRadarDetail}
                onOpenMilestones={handleOpenMilestones}
            />
        );
    }
  };

  return (
    <div className="w-full h-screen bg-[#111] flex items-center justify-center p-4 font-nunito selection:bg-indigo-100 overflow-hidden">
      <div className="w-full max-w-[390px] h-[90vh] max-h-[844px] bg-[#fcfaf7] rounded-[40px] relative shadow-[0_0_0_10px_#222,0_0_0_12px_#444,0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden ring-1 ring-white/10">
        
        {/* iOS Status Bar Simulation */}
        <div className="absolute top-0 left-0 right-0 h-12 px-6 flex items-end justify-between pb-2 text-slate-900 z-50 select-none pointer-events-none">
            <span className="text-sm font-bold tracking-tight pl-2">9:41</span>
            <div className="flex items-center gap-1.5 pr-1">
                <Signal size={14} strokeWidth={2.5} />
                <Wifi size={14} strokeWidth={2.5} />
                <Battery size={18} strokeWidth={2.5} className="ml-0.5" />
            </div>
        </div>

        {/* Dynamic Island */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[100px] h-[30px] bg-black rounded-full z-50 pointer-events-none"></div>

        <main className="flex-1 relative overflow-hidden">
          {renderContent()}
        </main>

        {session.isLoggedIn && session.isInitialized && (
          <TabBar currentTab={currentTab} onTabChange={setCurrentTab} />
        )}
        
        {/* FULL SCREEN OVERLAYS */}
        {activeOverlay === 'WEEKLY_REPORT' && (
            <WeeklyReportView 
                insight={weeklyInsightData} 
                onClose={() => setActiveOverlay('NONE')} 
                onOpenRecord={handleOpenRecordFromReport}
            />
        )}

        {activeOverlay === 'QUOTES_LIBRARY' && (
            <QuotesLibraryView 
                records={records}
                onClose={() => setActiveOverlay('NONE')}
                onToggleFavorite={handleToggleFavorite}
            />
        )}

        {activeOverlay === 'RADAR_DETAIL' && (
            <RadarDetailView 
                onClose={() => setActiveOverlay('NONE')}
                onOpenRecord={handleOpenRecordFromReport}
            />
        )}

        {activeOverlay === 'MILESTONES' && (
            <MilestoneTimelineView 
                onClose={() => setActiveOverlay('NONE')}
                onOpenRecord={handleOpenRecordFromReport}
            />
        )}

        {/* GLOBAL RECORD DETAIL OVERLAY */}
        {globalSelectedRecord && (
             <RecordDetailView 
                record={globalSelectedRecord}
                onClose={() => setGlobalSelectedRecord(null)}
                onToggleFavorite={handleToggleFavorite}
            />
        )}
        
        <div className="absolute bottom-1 left-0 right-0 flex justify-center pb-2 pointer-events-none z-50">
             <div className="w-32 h-1 bg-slate-300 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default App;
