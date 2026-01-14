
import { AppMode, ChildProfile, DeviceStatus, MagicProject, RecordItem, MilestoneMeta, Badge, FullRecording } from './types';
import { 
  Mic2, Smile, Languages, BookOpen, Baby, User, CircleHelp, Globe, 
  MessageCircle, Wand2, Camera, Moon, Users, Repeat, Star, Trophy,
  Bird, Music, Cloud, Radio, Drum, HandMetal, Sparkles
} from 'lucide-react';

export const MOCK_CHILD: ChildProfile = {
  name: "小迪",
  birthDate: "2021-05-20",
  ageMonth: 36,
  mode: AppMode.DIALOG
};

// ================= BADGE SYSTEM CONFIGURATION =================
// Themes are now Tailwind Gradient Classes
export const MOCK_BADGES: Badge[] = [
  // 1. First Words (Milestone - Gold/Amber)
  { 
    id: 'b_first_words', category: 'milestone', title: '初次发声', icon: Baby, 
    description: '第一次清晰地说出有意义的词汇', level: 1, 
    currentValue: 1, targetValues: [1], 
    unlockedAt: '2023-01-15',
    visualTheme: 'from-amber-400 to-orange-500 shadow-orange-200', 
    relatedRecordIds: ['m5']
  },
  // 2. Sing Along Star (Ability - Pink/Rose)
  { 
    id: 'b_singer', category: 'ability', title: '小小歌唱家', icon: Mic2, 
    description: '跟着音乐哼唱或者唱歌累计10次', level: 2, 
    currentValue: 15, targetValues: [10, 50, 100], 
    unlockedAt: '2023-08-05',
    visualTheme: 'from-rose-400 to-pink-600 shadow-pink-200', 
    relatedRecordIds: ['m4', 'd2_2']
  },
  // 3. Bedtime Ballad (Bond - Indigo/Purple)
  { 
    id: 'b_bedtime', category: 'bond', title: '睡前故事大王', icon: Moon, 
    description: '累计记录30次睡前故事时刻', level: 0, // LOCKED EXAMPLE
    currentValue: 12, targetValues: [30], 
    visualTheme: 'from-indigo-400 to-violet-600 shadow-indigo-200', 
    relatedRecordIds: ['m1']
  },
  // 4. Nature's Echo (Ability - Emerald/Teal)
  { 
    id: 'b_nature', category: 'ability', title: "自然倾听者", icon: Bird, 
    description: '识别并模仿大自然的声音', level: 3, 
    currentValue: 8, targetValues: [1, 5, 20], 
    unlockedAt: '2023-06-20',
    visualTheme: 'from-emerald-400 to-teal-600 shadow-emerald-200', 
    relatedRecordIds: ['a2']
  },
  // 5. Instrument (Ability - Yellow/Lime)
  { 
    id: 'b_instrument', category: 'ability', title: '节奏感大师', icon: Music, 
    description: '对乐器声音产生反应或互动', level: 1, 
    currentValue: 2, targetValues: [1, 10], 
    unlockedAt: '2023-11-01',
    visualTheme: 'from-yellow-400 to-lime-500 shadow-yellow-200', 
    relatedRecordIds: ['d2_2']
  },
  // 6. Storyteller Supreme (Ability - Sky/Blue)
  { 
    id: 'b_storyteller', category: 'ability', title: '绘本演说家', icon: Cloud, 
    description: '绘声绘色地讲述一个超过1分钟的故事', level: 0, // LOCKED EXAMPLE
    currentValue: 0, targetValues: [1], 
    visualTheme: 'from-sky-400 to-blue-600 shadow-sky-200', 
    relatedRecordIds: []
  },
  // 7. Rhythm Master (Ability - Orange/Red)
  { 
    id: 'b_rhythm', category: 'ability', title: '律动达人', icon: Drum, 
    description: '精准地跟上节拍敲击', level: 2, 
    currentValue: 40, targetValues: [10, 50, 100], 
    unlockedAt: '2023-07-01',
    visualTheme: 'from-orange-400 to-red-500 shadow-orange-200', 
    relatedRecordIds: ['m4']
  },
  // 8. Mystery / Unlocked (Easter Egg - Violet/Fuchsia)
  { 
    id: 'b_mystery', category: 'easter_egg', title: '社交小蝴蝶', icon: Sparkles, 
    description: '单日识别超过10个不同的人声', level: 0, // LOCKED MYSTERY
    visualTheme: 'from-violet-500 to-fuchsia-600 shadow-violet-200', 
    hiddenCondition: '单日识别 > 10人声'
  },
  // 9. Voice Recorder Virtuoso (Milestone - Green)
  { 
    id: 'b_recorder', category: 'milestone', title: '声音收藏家', icon: Radio, 
    description: '累计录音时长超过100小时', level: 0, // LOCKED PROGRESS
    currentValue: 82, targetValues: [100], 
    visualTheme: 'from-green-400 to-emerald-600 shadow-green-200', 
    hiddenCondition: 'Record > 100 hours'
  }
];

export const MOCK_DEVICE: DeviceStatus = {
  battery: 82,
  isOnline: true,
  isRecording: false,
  isPrivacyMode: false
};

const now = new Date();
const getDateOffset = (days: number, hours: number, minutes: number = 0) => {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
};

export const MILESTONE_DEFINITIONS: MilestoneMeta[] = [
    { id: 'first_laugh', title: '天使微笑', description: '第一次发出咯咯的笑声', icon: '😆', category: 'social', difficulty: 1 },
    { id: 'babble_start', title: '外星语', description: '开始连续发出咿呀音节', icon: '💬', category: 'speech', difficulty: 1 },
    { id: 'first_papa', title: '叫爸爸', description: '清晰地喊出“爸爸”', icon: '👨', category: 'speech', difficulty: 2 },
    { id: 'first_mama', title: '叫妈妈', description: '清晰地喊出“妈妈”', icon: '👩', category: 'speech', difficulty: 2 },
    { id: 'first_song', title: '小小歌手', description: '完整哼唱一段旋律', icon: '🎵', category: 'speech', difficulty: 3 },
    { id: 'first_why', title: '十万个为什么', description: '第一次问“为什么”', icon: '❓', category: 'cognitive', difficulty: 2 },
    { id: 'complex_sentence', title: '演说家', description: '说出包含主谓宾的长句', icon: '🗣️', category: 'speech', difficulty: 3 },
];

export const MOCK_RECORDS: RecordItem[] = [
  // ================= TODAY =================
  {
    id: 'm1', 
    timestamp: getDateOffset(0, 15, 30), 
    duration: 1140, // 19 minutes
    type: 'speech', 
    category: 'general', // EPISODE
    summaryTitle: "草莓、眼泪与勇敢的爬桌子教训", 
    transcript: "（吃草莓的声音）爸爸，这个草莓好甜呀，是妈妈买的吗？... （攀爬声）哎呀！（大哭）... 桌子太滑了... 呜呜呜... 爸爸呼呼... （擦鼻涕声）不要把鼻涕虫吃进去！... 我们去搭积木吧。", 
    mood: "complex", // Mixed mood
    tags: ['#成长教训', '#父爱', '#童言无忌'], 
    isHighlight: true, 
    interestScore: 98,
    analysis: {
        plotSummary: "宝宝开心地吃草莓，中途顽皮爬桌子不慎摔倒，爆发了剧烈的哭闹。爸爸耐心安抚，告诉宝宝桌子危险。最后宝宝情绪平复，甚至关于'鼻涕虫'开了个玩笑，并转移注意力去找积木玩。",
        cast: ["小迪 (宝宝)", "爸爸 (安抚者)", "妈妈 (话题)"],
        emotionalTrend: [
            { time: '02:00', value: 90, label: '开心' },
            { time: '05:12', value: 10, label: '痛哭' },
            { time: '08:00', value: 40, label: '委屈' },
            { time: '13:00', value: 70, label: '平复' },
            { time: '18:00', value: 85, label: '快乐' }
        ],
        chapters: [
            { startTime: '00:15', title: '草莓品鉴会', emoji: '🍓', description: '温馨的吃播时刻' },
            { startTime: '05:12', title: '小意外发生', emoji: '⚠️', description: '爬桌子摔倒，情绪爆发', isHighlight: true },
            { startTime: '08:30', title: '爸爸的道理', emoji: '❤️', description: '耐心的安抚与教育' },
            { startTime: '13:40', title: '鼻涕虫大作战', emoji: '😂', description: '破涕为笑的瞬间' },
            { startTime: '15:00', title: '积木时光', emoji: '🧱', description: '情绪完全恢复' }
        ],
        scenes: [
          { id: 's1', timestamp: '00:15', title: '红红的草莓', narrative: '周末的午后，阳光洒在餐桌上。小迪捧着一颗大大的红草莓，眼神里满是惊喜，爸爸在对面温柔地看着他。', visualPrompt: '温馨的家庭写实风，阳光明媚的餐厅，3岁的亚洲小男孩捧着草莓，表情开心，背景虚化有爸爸的身影', isGenerated: false },
          { id: 's2', timestamp: '05:12', title: '调皮的攀爬', narrative: '为了拿到果盘里最大的那颗草莓，小迪试图爬上高高的餐桌，小手紧紧抓着桌沿，脚丫悬空晃动。', visualPrompt: '略带紧张感的仰视构图，小男孩努力攀爬木质餐桌，动作顽皮，光影捕捉动感', isGenerated: false },
          { id: 's3', timestamp: '05:20', title: '意外滑落', narrative: '哎呀！桌子太滑了，小迪失去了平衡，“咕噜噜”从椅子上滑了下来，一屁股坐在了地板上。', visualPrompt: '动态模糊效果，小男孩滑倒在地板上的瞬间，表情惊讶大于疼痛，周围散落着几个草莓', isGenerated: false },
          { id: 's4', timestamp: '05:30', title: '眼泪大爆发', narrative: '疼痛和委屈涌上心头，小迪张大嘴巴大哭起来，眼泪像断了线的珍珠，爸爸焦急地赶来蹲下身。', visualPrompt: '特写小男孩哭泣的脸庞，晶莹的泪珠，爸爸宽厚的手出现在画面边缘准备安抚', isGenerated: false },
          { id: 's5', timestamp: '08:30', title: '爸爸的怀抱', narrative: '爸爸把小迪抱在怀里，轻声说着“呼呼痛痛飞走”，小迪把头埋在爸爸肩膀上，抽泣声渐渐变小。', visualPrompt: '暖色调，爸爸单膝跪地紧紧抱着孩子，侧面剪影，体现父爱的安全感和温暖', isGenerated: false },
          { id: 's6', timestamp: '13:40', title: '鼻涕虫玩笑', narrative: '爸爸拿着纸巾帮小迪擦脸，开玩笑说“别把鼻涕虫吃进去”，小迪挂着泪珠“扑哧”一声笑了出来。', visualPrompt: '近景，小男孩脸上挂着泪痕但露出了笑容，爸爸的手拿着纸巾，氛围轻松治愈', isGenerated: false },
          { id: 's7', timestamp: '15:00', title: '重新出发', narrative: '心情变好的小迪拉着爸爸的手走向积木区，他们决定一起搭一座不需要爬高也能玩的城堡。', visualPrompt: '远景，父子俩手牵手走向客厅积木角的背影，地毯上散落着彩色积木，岁月静好', isGenerated: false }
        ],
        derivedClips: [
            { id: 'c1', type: 'interaction', title: '谢谢妈妈', transcript: '这个草莓是妈妈给我买的！谢谢妈妈！', tags: ['#感恩', '#甜蜜'], timestamp: '01:20' },
            { id: 'c2', type: 'quote', title: '草莓像宝石', transcript: '草莓红红的，亮晶晶的，像妈妈戒指上的宝石。', tags: ['#比喻', '#观察'], timestamp: '00:45' },
            { id: 'c3', type: 'interaction', title: '分享时刻', transcript: '爸爸，这个最大的给你，你也吃一口，甜不甜？', tags: ['#分享', '#爱'], timestamp: '02:10' },
            { id: 'c4', type: 'interaction', title: '惊险攀爬', transcript: '(用力的喘气声) 我够得着... 我长高了！', tags: ['#尝试'], timestamp: '05:05' },
            { id: 'c5', type: 'quote', title: '桌子坏蛋', transcript: '呜呜... 桌子是大坏蛋，它推我的屁股！', tags: ['#归因', '#委屈'], timestamp: '06:15' },
            { id: 'c6', type: 'interaction', title: '爸爸的道理', transcript: '(爸爸) 桌子不是坏蛋，是因为我们没有坐好，下次要请爸爸帮忙好不好？', tags: ['#教育'], timestamp: '08:30' },
            { id: 'c7', type: 'interaction', title: '呼呼痛痛', transcript: '爸爸呼呼... 痛痛飞到天上去，变成云彩。', tags: ['#想象力', '#安抚'], timestamp: '09:20' },
            { id: 'c8', type: 'quote', title: '鼻涕虫', transcript: '不要把鼻涕虫吃进去！它是咸的吗？', tags: ['#童言无忌', '#幽默'], timestamp: '13:42' },
            { id: 'c9', type: 'interaction', title: '擦干眼泪', transcript: '(深呼吸) 我不哭了，我是勇敢的小哥哥。', tags: ['#自我调节'], timestamp: '14:10' },
            { id: 'c10', type: 'interaction', title: '积木约定', transcript: '我们要搭一个城堡，给草莓住，这样它们就不会摔倒了。', tags: ['#创造力', '#复原'], timestamp: '16:15' }
        ],
        magicPromptSuggestion: {
            title: "草莓、眼泪与勇气的各种",
            concept: "记录小迪从贪吃草莓到不慎摔倒，最终在爸爸安抚下破涕为笑的温馨成长故事。"
        },
        keyQuotes: ["不要把鼻涕虫吃进去", "草莓是妈妈买的"],
        subtext: "虽然是一次小事故，但爸爸的安抚非常及时且有效，宝宝展现了很好的情绪复原力。"
    }
  },
  {
    id: 'm2', timestamp: getDateOffset(0, 8, 15), duration: 25, type: 'logic', category: 'quote', // SPARK (<60s)
    summaryTitle: "牙膏的哲学", transcript: "牙膏是不是牙齿的冰淇淋？因为它们都凉凉的。", mood: "curious", tags: ['#脑洞', '#比喻'], isHighlight: true, interestScore: 95, isFavorited: true
  },
  { // Cluster start - Low scores
    id: 'm3_c1', timestamp: getDateOffset(0, 8, 45), duration: 5, type: 'babble', category: 'general', transcript: "ba ba ma...", mood: "happy", tags: [], interestScore: 20
  },
  { 
    id: 'm3_c2', timestamp: getDateOffset(0, 8, 48), duration: 4, type: 'babble', category: 'general', transcript: "ge ge da...", mood: "happy", tags: [], interestScore: 20
  },
  {
    id: 'm4', timestamp: getDateOffset(0, 9, 30), duration: 45, type: 'humming', category: 'general', // SPARK
    summaryTitle: "上学路上的歌", transcript: "(哼唱小星星变奏曲)", mood: "excited", tags: ['#唱歌'], isHighlight: false, interestScore: 50
  },
  {
    id: 'm5', timestamp: getDateOffset(0, 10, 15), duration: 1200, type: 'speech', category: 'milestone', // EPISODE
    summaryTitle: "第一次完整复述绘本", transcript: "大卫不可以！因为他在家里打棒球，会把花瓶打碎的。然后妈妈说不可以，大卫就哭了。但是最后妈妈还是抱抱他了，说大卫乖...", mood: "proud", 
    isMilestone: true, milestoneTitle: "逻辑复述", tags: ['#阅读', '#记忆力'], isHighlight: true, interestScore: 98,
    analysis: {
        emotionalTrend: [
            { time: '00:00', value: 50, label: '专注' },
            { time: '05:00', value: 70, label: '紧张' },
            { time: '10:00', value: 40, label: '难过' },
            { time: '15:00', value: 95, label: '开心' }
        ],
        keyQuotes: ["因为他在家里打棒球，会把花瓶打碎的", "妈妈还是抱抱他了"],
        subtext: "宝宝不仅记住了情节，还理解了故事中的情感转折（被批评->被爱）。"
    }
  },
  {
    id: 'n1', timestamp: getDateOffset(0, 11, 45), duration: 12, type: 'emotion', category: 'emotion', // SPARK
    summaryTitle: "不想吃胡萝卜", transcript: "胡萝卜有奇怪的味道，像是泥土在生气。", mood: "frustrated", tags: ['#挑食', '#比喻'], isHighlight: false, interestScore: 70
  },
  {
    id: 'n3', timestamp: getDateOffset(0, 13, 0), duration: 30, type: 'logic', category: 'quote', // SPARK
    summaryTitle: "影子的发现", transcript: "为什么中午的时候，我的影子变短了？它是不是也回家吃饭了？", mood: "curious", tags: ['#观察力'], isHighlight: true, isHero: true, interestScore: 92
  },
  {
    id: 'a3', timestamp: getDateOffset(0, 17, 15), duration: 8, type: 'laugh', category: 'emotion', // SPARK
    summaryTitle: "和爸爸玩飞高高", transcript: "(兴奋的尖叫和笑声)", mood: "excited", tags: ['#亲子互动'], isHighlight: false, interestScore: 85
  },
  {
    id: 'e3', timestamp: getDateOffset(0, 20, 30), duration: 40, type: 'speech', category: 'milestone', // SPARK
    summaryTitle: "爱的表达", transcript: "妈妈，我爱你就像天上的星星那么多，数都数不清。", mood: "loving", 
    isHero: true, tags: ['#情感表达'], isHighlight: true, interestScore: 100, isFavorited: true
  },

  // ================= YESTERDAY (1 Day Ago) =================
  {
    id: 'y1', timestamp: getDateOffset(1, 9, 0), duration: 18, type: 'logic', category: 'quote',
    summaryTitle: "时间的形状", transcript: "昨天去哪儿了？是不是被月亮吃掉了？", mood: "curious", tags: ['#时间'], isHighlight: true, interestScore: 90, isFavorited: true
  },
  {
    id: 'y2', timestamp: getDateOffset(1, 10, 30), duration: 480, type: 'speech', category: 'general', // EPISODE
    summaryTitle: "积木城堡的构造", transcript: "我要搭一个最高的楼，给长颈鹿住。这边是电梯，长颈鹿不用低头就能进去。那边是滑梯...", mood: "focused", tags: ['#创造力'], isHighlight: true, interestScore: 75,
    analysis: {
        emotionalTrend: [
            { time: '01:00', value: 60, label: '思考' },
            { time: '04:00', value: 85, label: '得意' },
            { time: '07:00', value: 50, label: '遇到困难' }
        ],
        keyQuotes: ["长颈鹿不用低头就能进去", "这是给大象的滑梯"],
        subtext: "空间构建能力很强，开始考虑使用者的需求（长颈鹿的身高）。"
    }
  },
  { // Cluster: Laughter
    id: 'y3_c1', timestamp: getDateOffset(1, 14, 0), duration: 5, type: 'laugh', category: 'emotion', transcript: "(挠痒痒笑声)", mood: "joy", tags: [], interestScore: 80
  },
  {
    id: 'y4', timestamp: getDateOffset(1, 19, 0), duration: 25, type: 'speech', category: 'general',
    summaryTitle: "想念爷爷", transcript: "爷爷的胡子扎扎的，像刺猬，但是我喜欢刺猬。", mood: "loving", tags: ['#亲情'], isHighlight: true, interestScore: 88
  },

  // ================= 2 DAYS AGO =================
  {
    id: 'd2_1', timestamp: getDateOffset(2, 8, 0), duration: 15, type: 'emotion', category: 'emotion',
    summaryTitle: "起床气", transcript: "被子不想放开我，它说外面太冷了。", mood: "grumpy", tags: ['#赖床'], isHighlight: false, interestScore: 65
  },
  {
    id: 'd2_3', timestamp: getDateOffset(2, 15, 30), duration: 35, type: 'logic', category: 'quote',
    summaryTitle: "云的眼泪", transcript: "下雨是因为云撞到了山，痛哭了对不对？", mood: "empathetic", tags: ['#因果逻辑'], isHighlight: true, isHero: true, interestScore: 93
  },
];

// Generates ~300 mock recordings spread over 50 days to simulate "infinite scroll" scenario
export const MOCK_FULL_RECORDINGS: FullRecording[] = Array.from({ length: 300 }).map((_, i) => {
    const d = new Date(now);
    d.setHours(d.getHours() - (i * 4)); // Spread over time roughly
    return {
        id: `f_${i}`,
        timestamp: d.toISOString(),
        duration: 300 + Math.floor(Math.random() * 3000),
        size: `${(Math.random() * 50 + 5).toFixed(1)} MB`,
        filename: `REC_${d.getFullYear()}${(d.getMonth()+1).toString().padStart(2,'0')}${d.getDate().toString().padStart(2,'0')}_${d.getHours().toString().padStart(2,'0')}${d.getMinutes().toString().padStart(2,'0')}.wav`,
        device: 'VoiceBud #728'
    };
});

export const MOCK_MAGIC_ITEMS: MagicProject[] = [
  {
    id: 'm1',
    title: "小迪和影子舞伴",
    type: 'storybook',
    coverUrl: "https://picsum.photos/300/400?seed=shadow",
    createdAt: '2023-10-24',
    status: 'completed'
  }
];
