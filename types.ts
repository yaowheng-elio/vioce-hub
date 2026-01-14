
export enum AppMode {
  BABBLE = 'BABBLE', // 1-2 Years (Focus on sounds/first words)
  DIALOG = 'DIALOG'  // 2-6 Years (Focus on logic/sentences)
}

export enum Tab {
  HOME = 'HOME',
  TIMELINE = 'TIMELINE',
  MAGIC = 'MAGIC',
  PROFILE = 'PROFILE'
}

export type TimelineModalType = 'quotes' | 'milestones' | 'insight' | 'weekly_report' | 'monthly_report';
export type ViewScope = 'day' | 'week' | 'month';

export interface TimelineParams {
  modal: TimelineModalType | null;
  scope: 'day' | 'week' | 'month';
}

export type RecordType = 
  | 'laugh'       // 笑声
  | 'babble'      // 萌芽婴语
  | 'humming'     // 哼唱韵律
  | 'speech'      // 语言交互
  | 'logic'       // 逻辑金句
  | 'emotion';    // 情感表达

export type RecordCategory = 'quote' | 'milestone' | 'translation' | 'emotion' | 'general' | 'health';

// NEW: Badge Categories based on the 4 Halls
export type BadgeCategory = 'ability' | 'milestone' | 'bond' | 'easter_egg';

// NEW: Badge Levels (0=Locked, 4=Diamond)
export type BadgeLevel = 0 | 1 | 2 | 3 | 4; 

export interface Badge {
  id: string;
  category: BadgeCategory;
  title: string;
  icon: any; // Changed to any to accept React Component Type
  description: string;
  level: BadgeLevel; 
  currentValue?: number; // For progress bars
  targetValues?: number[]; // Thresholds for next levels [Bronze, Silver, Gold, Diamond]
  unlockedAt?: string;
  relatedRecordIds?: string[]; // THE ASSET LINK: IDs of records that contributed to this badge
  hiddenCondition?: string; // Description for locked easter eggs
  visualTheme: string; // NEW: Hex color or Tailwind class for the badge background to match design
}

/**
 * Metadata for child development milestones
 */
export interface MilestoneMeta {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'social' | 'speech' | 'cognitive' | 'physical';
  difficulty: number;
}

export interface AcousticData {
  pitch: number; // 0-100 (Low to High)
  energy: number; // 0-100 (Quiet to Loud)
  pace: number; // Words per minute estimate or relative speed 0-100
  clarity: number; // 0-100
}

export interface Chapter {
    startTime: string; // "00:15"
    title: string;
    emoji: string;
    description?: string;
    isHighlight?: boolean; // Does this contain a key moment?
}

export interface StoryScene {
    id: string;
    timestamp: string;
    title: string;
    narrative: string;
    visualPrompt: string;
    isGenerated: boolean;
    imageUrl?: string;
}

export interface DerivedClip {
    id: string;
    type: 'quote' | 'interaction';
    title: string;
    transcript: string;
    tags: string[];
    timestamp: string; // Original time in parent
}

export interface AnalysisData {
  emotionalTrend: { time: string, value: number, label: string }[];
  interpretation?: string; 
  newWords?: string[];
  keyQuotes?: string[]; // NEW: Extracted quotes from long recordings
  complexityScore?: number;
  badges?: string[];
  acoustic?: AcousticData; // NEW: Audio signal analysis
  subtext?: string; // NEW: "What baby actually meant"
  
  // NEW FOR LONG STORIES
  plotSummary?: string;
  cast?: string[];
  chapters?: Chapter[];
  scenes?: StoryScene[];
  derivedClips?: DerivedClip[];
  magicPromptSuggestion?: {
      title: string;
      concept: string;
  };
}

export interface RecordItem {
  id: string;
  timestamp: string;
  duration: number; // seconds. <300s = Short/Fragment, >300s = Story/Highlight
  type: RecordType;
  category: RecordCategory;
  transcript?: string;
  summaryTitle?: string;
  mood?: string;
  tags: string[];
  isHighlight?: boolean;
  isHero?: boolean; 
  isMilestone?: boolean;
  isFavorited?: boolean; // NEW: support for favoriting
  milestoneTitle?: string;
  milestoneId?: string;
  analysis?: AnalysisData;
  interestScore?: number; // 0-100 score for highlighting logic
}

export interface FullRecording {
  id: string;
  timestamp: string;
  duration: number; // in seconds, usually long
  size: string; // e.g. "14.2 MB"
  filename: string;
  device: string;
}

export type MagicToolType = 'storybook' | 'poster' | 'clone' | 'composer' | 'translator' | 'image_editor';

export interface MagicProject {
  id: string;
  type: MagicToolType;
  title: string;
  coverUrl: string;
  createdAt: string;
  status: 'draft' | 'generating' | 'completed' | 'printing';
}

export interface ChildProfile {
  name: string;
  birthDate?: string; // Important for anniversaries
  ageMonth: number;
  mode: AppMode;
}

export interface DeviceStatus {
  battery: number;
  isOnline: boolean;
  isRecording: boolean;
  isPrivacyMode: boolean;
}

export interface UserSession {
  isLoggedIn: boolean;
  isInitialized: boolean;
  phoneNumber?: string;
  childName?: string;
  childBirthDate?: string;
}

export interface SemanticSearchResult {
  records: RecordItem[];
  reasoning: string;
}
