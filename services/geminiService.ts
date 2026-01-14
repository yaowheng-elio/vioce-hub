
import { GoogleGenAI, Type } from "@google/genai";
import { SemanticSearchResult } from "../types";

// Fixed: Initializing GoogleGenAI inside each function to ensure API_KEY is correctly sourced

export const analyzeQuery = async (query: string, recordsContext: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = "gemini-3-flash-preview";
    const prompt = `
      你是一个名为“声芽 (VoiceBud)”的育儿App的AI助手。
      用户正在询问关于他们孩子的音频记录。
      
      上下文记录:
      ${recordsContext}
      
      用户查询: "${query}"
      
      请根据上下文提供一个友好、简短的中文摘要回答。如果没有完全匹配的内容，请给出一个礼貌的通用回答。
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "我没有找到完全匹配的内容，但我每天都在学习！";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "抱歉，我现在连接魔法云端有点困难。";
  }
};

/**
 * Perform semantic search on records using Gemini
 * In a real app, this would use embeddings. Here we simulate it with LLM reasoning over context.
 */
export const performSemanticSearch = async (query: string, allRecords: any[]): Promise<SemanticSearchResult> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const model = "gemini-3-flash-preview";
        
        // Prepare context (in production, use RAG/Vector DB)
        // We simplified the context to fit in prompt
        const recordsContext = allRecords.map(r => 
            `ID:${r.id} | Date:${r.timestamp} | Type:${r.type} | Text:"${r.transcript || r.summaryTitle}"`
        ).join('\n');

        const prompt = `
          You are the search engine for a parenting audio archive.
          User Query: "${query}"
          
          Database:
          ${recordsContext}
          
          Task:
          1. Identify up to 5 records that semantically match the user's intent.
          2. Return their IDs.
          3. Provide a brief "reasoning" text explaining why these were found (e.g. "Found 3 records related to 'eating'").
          
          Return JSON:
          {
            "matchIds": ["id1", "id2"],
            "reasoning": "..."
          }
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { 
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  matchIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                  reasoning: { type: Type.STRING }
                },
                required: ["matchIds", "reasoning"]
              }
            }
        });

        const json = JSON.parse(response.text || "{}");
        const matchIds = json.matchIds || [];
        const matchedRecords = allRecords.filter(r => matchIds.includes(r.id));
        
        return {
            records: matchedRecords,
            reasoning: json.reasoning || `找到 ${matchedRecords.length} 条相关记录`
        };

    } catch (error) {
        console.error("Semantic Search Error:", error);
        return { records: [], reasoning: "AI 搜索暂时开小差了..." };
    }
};

export interface StoryPage {
    text: string;
    imagePrompt: string;
}

export interface StoryResult {
    title: string;
    summary: string;
    pages: StoryPage[];
}

export const generateStoryFromRecord = async (transcript: string, style: string = "宫崎骏水彩"): Promise<StoryResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = "gemini-3-flash-preview";
    const prompt = `
      根据这段孩子的录音文字，创作一个简短、充满童趣的中文儿童故事（4页绘本脚本）。
      
      录音内容: "${transcript}"
      绘画风格: "${style}"
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING }
                },
                required: ["text", "imagePrompt"]
              }
            }
          },
          required: ["title", "summary", "pages"]
        }
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Story Gen Error:", error);
    return {
        title: "生成失败",
        summary: "请稍后再试",
        pages: []
    };
  }
};

/**
 * Edit an image using text prompt with Gemini 2.5 Flash Image
 */
export const editImageWithGemini = async (base64Image: string, prompt: string): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Correct model for Nano Banana / Gemini Flash Image features
    const model = "gemini-2.5-flash-image"; 
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity in this demo context
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract image from response
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64Str = part.inlineData.data;
            return `data:image/png;base64,${base64Str}`;
        }
      }
    }
    
    return null;

  } catch (error) {
    console.error("Gemini Image Edit Error:", error);
    return null;
  }
};

// --- NEW FEATURES ---

export interface BabyTranslation {
  text: string;
  mood: string;
  emoji: string;
}

/**
 * Translate baby sounds/babbles into humorous insights using Gemini
 */
export const translateBabyLanguage = async (transcript: string, tag: string): Promise<BabyTranslation> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = "gemini-3-flash-preview";
    const prompt = `
      You are a humorous "Baby Translator" AI. 
      Analyze the following baby sound transcript and tag to interpret what the baby might be thinking in a funny, empathetic, or witty way.
      
      Sound Transcript: "${transcript}"
      Context Tag: "${tag}"
      
      Return a JSON object with:
      - text: A humorous translation in Chinese (max 30 words).
      - mood: A short 2-4 char mood summary in Chinese (e.g. "霸道总裁", "急需抱抱").
      - emoji: A single emoji representing the mood.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                text: { type: Type.STRING },
                mood: { type: Type.STRING },
                emoji: { type: Type.STRING }
            },
            required: ["text", "mood", "emoji"]
        }
      }
    });

    const json = JSON.parse(response.text || "{}");
    return {
        text: json.text || "AI 正在思考宝宝的深意...",
        mood: json.mood || "神秘",
        emoji: json.emoji || "🤔"
    };

  } catch (error) {
    console.error("Gemini Translation Error:", error);
    return { text: "翻译器被宝宝的萌力干扰了...", mood: "未知", emoji: "😵‍💫" };
  }
};

export interface WeeklyInsight {
  headline: string;
  highlight: string;
  summary: string;
  keywords: string[];
  detailedAnalysis: string;
  actionableTips: string[];
}

/**
 * Generate a weekly parenting insight summary from records
 */
export const generateWeeklyInsight = async (records: any[]): Promise<WeeklyInsight> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const model = "gemini-3-flash-preview";
        // Create a lightweight summary of records to save tokens
        const recordsSummary = records.slice(0, 20).map(r => 
            `- [${r.type}] ${r.summaryTitle || r.transcript || 'Event'} (${r.mood || 'neutral'})`
        ).join('\n');

        const prompt = `
          You are an expert Child Development Psychologist.
          Based on the following list of child behavior records from the past week, generate a comprehensive parenting insight report in Chinese.
          The tone should be warm, encouraging, yet professional and insightful.
          
          Records:
          ${recordsSummary}
          
          Requirements:
          1. headline: A catchy, encouraging title (e.g. "Momo展现了惊人的观察力!").
          2. highlight: The single most impressive trait or ability shown (max 6 chars).
          3. summary: A 2-sentence summary of growth, mood, and achievements.
          4. keywords: 3 short keywords related to the week.
          5. detailedAnalysis: A deeper psychological/developmental analysis of the behavior (max 80 words). Explain *why* the child acted this way (e.g. cognitive leap, sleep regression).
          6. actionableTips: 3 concrete, specific suggestions for the parents for next week (e.g. specific game, communication technique). Use Markdown bolding for the tip title.
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { 
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  highlight: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  keywords: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  },
                  detailedAnalysis: { type: Type.STRING },
                  actionableTips: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  }
                },
                required: ["headline", "highlight", "summary", "keywords", "detailedAnalysis", "actionableTips"]
              }
            }
        });

        const json = JSON.parse(response.text || "{}");
        return {
            headline: json.headline || "本周成长满满",
            highlight: json.highlight || "茁壮成长",
            summary: json.summary || "宝宝度过了充实的一周，解锁了许多新技能。",
            keywords: json.keywords || ["快乐", "成长", "探索"],
            detailedAnalysis: json.detailedAnalysis || "宝宝各项指标发育正常，社交意愿增强，建议多给予积极回应。",
            actionableTips: json.actionableTips || ["多喝水", "保持规律睡眠", "增加亲子互动"]
        };

    } catch (error) {
        console.error("Gemini Weekly Insight Error:", error);
        return {
            headline: "本周成长回顾",
            highlight: "精彩时刻",
            summary: "系统正在整理宝宝的精彩瞬间，请稍后再试。",
            keywords: ["回顾", "记录"],
            detailedAnalysis: "数据同步中，暂无深度分析。",
            actionableTips: ["继续保持记录"]
        };
    }
};

export interface CompositionResult {
    title: string;
    style: string;
    mood: string;
    lyrics: string;
    description: string;
}

/**
 * Compose a song structure from multiple laughter records
 */
export const composeLaughterSong = async (laughs: any[]): Promise<CompositionResult> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const model = "gemini-3-flash-preview";
        const laughContext = laughs.map(l => `${l.date}: ${l.text} (${l.tag})`).join('\n');
        
        const prompt = `
          You are a creative music producer AI.
          I have a collection of baby laughter audio records. Please compose a conceptual song based on them.
          
          Laughter Records:
          ${laughContext}
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { 
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  style: { type: Type.STRING },
                  mood: { type: Type.STRING },
                  lyrics: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "style", "mood", "lyrics", "description"]
              }
            }
        });

        const json = JSON.parse(response.text || "{}");
        return {
            title: json.title || "快乐频率",
            style: json.style || "Pop",
            mood: json.mood || "Happy",
            lyrics: json.lyrics || "Ha ha ha...",
            description: json.description || "一首充满魔力的笑声混音。"
        };

    } catch (error) {
        console.error("Gemini Music Composition Error:", error);
        return {
            title: "未命名混音",
            style: "Unknown",
            mood: "Neutral",
            lyrics: "...",
            description: "生成失败，请重试"
        };
    }
};
