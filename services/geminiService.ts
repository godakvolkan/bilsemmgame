import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { PROMPTS } from '../constants';
import { GameRound } from '../types';

const apiKey = process.env.API_KEY;

if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

export const generateGameRound = async (gameId: string): Promise<GameRound> => {
  const model = 'gemini-2.5-flash';
  const systemInstruction = PROMPTS[gameId];

  if (!systemInstruction) {
    throw new Error(`No system instruction found for game: ${gameId}`);
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: "Bana çocuklar için rastgele, eğlenceli yeni bir oyun turu ver.",
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json", 
        temperature: 0.8,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");

    // Clean markdown if present (though responseMimeType usually handles this)
    const jsonStr = text.replace(/```json|```/g, '').trim();
    const data = JSON.parse(jsonStr) as GameRound;

    return data;
  } catch (error) {
    console.error("Error generating game round:", error);
    // Fallback data in case of error
    return {
      type: 'selection',
      questionAudio: "Bir hata oldu, ama hadi bu elmayı bulalım!",
      questionDisplay: "🍎",
      options: ["🍎", "🍐", "🍊", "🍋"],
      correctIndex: 0,
      feedbackSuccess: "Harikasın!",
      feedbackError: "Tekrar dene!"
    };
  }
};