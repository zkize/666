
import { GoogleGenAI, Type } from "@google/genai";
import { SafetyLevel, CrackAnalysis } from "../types";

export const analyzeCrackImage = async (base64Image: string): Promise<CrackAnalysis> => {
  // 必须直接使用 process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `你是一位拥有20年经验的结构加固专家。请严格分析此图片中的结构裂缝：
  
  1. 视觉特征提取：
     - 精确识别每处主要裂缝的位置。
     - 以 [ymin, xmin, ymax, xmax] 格式提供归一化坐标（0-1000）。
     - 识别裂缝走向（水平、垂直、45度斜向等）。
  
  2. 量化评估：
     - 估算长度(mm)、最大宽度(mm)、受影响面积(mm²)。
     - 给出结构健康评分 (0-100)，100为完好。
  
  3. 专业诊断与方案：
     - 确定安全等级 (I-轻微, II-中等, III-严重)。
     - 给出具体的工程矫正方案（如：树脂灌注、表面封闭、粘钢加固等步骤）。

  必须返回严格的 JSON 格式。`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(',')[1] || base64Image
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            length: { type: Type.STRING },
            width: { type: Type.STRING },
            area: { type: Type.STRING },
            location: { type: Type.STRING },
            orientation: { type: Type.STRING },
            healthScore: { type: Type.INTEGER },
            safetyLevel: { type: Type.STRING, enum: ["I", "II", "III"] },
            safetyLevelName: { type: Type.STRING },
            status: { type: Type.STRING },
            description: { type: Type.STRING },
            recommendation: { type: Type.STRING },
            maintenancePlan: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "分步骤的矫正方案"
            },
            detectedCracks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ymin: { type: Type.NUMBER },
                  xmin: { type: Type.NUMBER },
                  ymax: { type: Type.NUMBER },
                  xmax: { type: Type.NUMBER },
                  label: { type: Type.STRING }
                }
              }
            }
          },
          required: ["length", "width", "healthScore", "safetyLevel", "maintenancePlan", "detectedCracks"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return {
      ...result,
      timestamp: new Date().toLocaleString(),
      imageUrl: base64Image
    };
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};
