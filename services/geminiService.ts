
import { GoogleGenAI, Type } from "@google/genai";
import { Template, ExperienceParams, MusicTrack } from '../types';
import { DataService } from './dataService';

/**
 * 本地智能匹配引擎 (Local Smart Engine)
 * 当 AI 接口不可用时进行基于规则的智能推荐。
 */
const localSmartMatch = async (params: ExperienceParams, allTracks: MusicTrack[]): Promise<GeneratedContent> => {
  const keywords: Record<string, number> = {};
  
  if (['茶馆', '民宿', '书店'].includes(params.spaceType.name)) {
      keywords['古韵'] = 5;
      keywords['清心'] = 4;
      keywords['文雅'] = 4;
  } else if (['办公室', '学校', '图书馆'].includes(params.spaceType.name)) {
      keywords['专注'] = 5;
      keywords['文雅'] = 3;
      keywords['纯音乐'] = 4;
  } else if (['瑜伽馆', '水疗馆', '卧室'].includes(params.spaceType.name)) {
      keywords['冥想'] = 5;
      keywords['舒缓'] = 5;
      keywords['自然'] = 3;
  } else if (['咖啡厅', '酒吧', '餐厅'].includes(params.spaceType.name)) {
      keywords['爵士'] = 5;
      keywords['轻快'] = 4;
      keywords['放松'] = 3;
  }

  const season = params.solarTerm.season;
  if (season === 'spring') { keywords['自然'] = (keywords['自然'] || 0) + 2; keywords['生机'] = 2; }
  if (season === 'summer') { keywords['清凉'] = 2; keywords['水'] = 2; }
  if (season === 'autumn') { keywords['舒缓'] = (keywords['舒缓'] || 0) + 2; keywords['风'] = 2; }
  if (season === 'winter') { keywords['温暖'] = 2; keywords['静谧'] = 3; }

  const scoredTracks = allTracks.map(track => {
      let score = 0;
      const trackTags = [track.artist, track.title]; 
      Object.keys(keywords).forEach(key => {
          if (trackTags.some(t => t.includes(key))) {
              score += keywords[key];
          }
      });
      return { track, score: score + Math.random() };
  });

  scoredTracks.sort((a, b) => b.score - a.score);
  const selectedTracks = scoredTracks.slice(0, 4).map(item => item.track);

  const rhythmDesc = getBreathingLabelFromParams(params.intensity, params.speed);
  const description = `当前正值${params.solarTerm.name}，我们在${params.spaceType.name}为您甄选了${rhythmDesc}的声景。这些曲目融合了${Object.keys(keywords).slice(0, 2).join('与')}的元素，助您达到身心平衡。`;

  return { description, playlist: selectedTracks };
};

/**
 * 获取 API 实例的辅助函数
 */
const getAiInstance = () => {
  const apiKey = typeof process !== 'undefined' ? process.env.API_KEY : '';
  return new GoogleGenAI({ apiKey });
};

/**
 * Searches templates based on a natural language query using the Gemini SDK.
 */
export const searchTemplatesByQuery = async (query: string, allTemplates: Template[]): Promise<Template[]> => {
  if (!query.trim()) return [];

  try {
    const ai = getAiInstance();
    const templatesContext = allTemplates.map(t => ({
        id: t.id,
        info: `${t.name} - ${t.description} - 标签:${t.tags.join(',')}` 
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `用户搜索: "${query}"\n\n候选列表:\n${JSON.stringify(templatesContext)}`,
      config: {
        systemInstruction: `你是一个专业的声景推荐助手。请根据用户的搜索意图，从候选列表中筛选最匹配的模版。
        注意：必须支持语义理解（例如用户搜"睡觉"，应匹配"助眠"、"静谧"、"夜晚"等相关内容）。`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ids: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
              description: '匹配模版的ID数组'
            }
          },
          required: ["ids"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"ids":[]}');
    const matchedIds: number[] = result.ids || [];
    
    return allTemplates.filter(t => matchedIds.includes(t.id));

  } catch (error) {
      console.warn("Gemini Search failed, falling back to local fuzzy search:", error);
      const lowerCaseQuery = query.toLowerCase();
      return allTemplates.filter(t => 
          t.name.toLowerCase().includes(lowerCaseQuery) ||
          t.description.toLowerCase().includes(lowerCaseQuery) ||
          t.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery))
      );
  }
};

const getBreathingLabelFromParams = (intensity: number, speed: number): string => {
    const average = (intensity + speed) / 2;
    if (average > 80) return '强劲且快速';
    if (average > 60) return '活力充沛';
    if (average > 40) return '平和适中';
    if (average > 20) return '舒缓轻柔';
    return '深沉静谧';
};

export interface GeneratedContent {
  description: string;
  playlist: MusicTrack[];
}

/**
 * Generates a sound experience using the Gemini SDK.
 */
export const generateSoundExperience = async (params: ExperienceParams): Promise<GeneratedContent> => {
  const allTracks = await DataService.getMusicTracks();
  const rhythmDescription = getBreathingLabelFromParams(params.intensity, params.speed);
  
  try {
    const ai = getAiInstance();
    const tracksContext = allTracks.map(t => 
      `ID: ${t.id} | Title: ${t.title} | Artist: ${t.artist}`
    ).join('\n');

    const prompt = `
      【场景】节气:${params.solarTerm.name}, 空间:${params.spaceType.name}, 呼吸感:${rhythmDescription} (强度${params.intensity}/速度${params.speed})
      【音乐库】
      ${tracksContext}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: `你是一位专业的声景疗愈师。根据用户场景，从音乐库中挑选3-5首最匹配的音乐。`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: {
              type: Type.STRING,
              description: "一段100字以内的优美中文描述，融合节气、空间和呼吸节奏。"
            },
            recommended_track_ids: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
              description: "推荐曲目的ID列表"
            }
          },
          required: ["description", "recommended_track_ids"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    const trackIds: number[] = result.recommended_track_ids || [];
    const selectedTracks = allTracks.filter(t => trackIds.includes(Number(t.id)));

    if (selectedTracks.length === 0) throw new Error('No valid tracks found');

    return {
        description: result.description,
        playlist: selectedTracks
    };

  } catch (error) {
    console.warn("Gemini generation failed, falling back to local matching:", error);
    return localSmartMatch(params, allTracks);
  }
};
