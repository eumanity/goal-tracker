
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTacticsForGoal = async (goalTitle: string, category: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `I have a 12-week goal in the category of ${category}: "${goalTitle}". 
      Based on the "12 Week Year" methodology, suggest 3-5 specific, actionable weekly tactics that will ensure I achieve this goal. 
      Tactics should be process-oriented, not result-oriented.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              tactic: { type: Type.STRING, description: "A specific weekly action" }
            },
            required: ["tactic"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
};

export const getWeeklyMotivation = async (score: number, goals: string[]) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `My execution score this week for my 12-week year goals was ${score}%. 
      My primary goals are: ${goals.join(", ")}. 
      Provide a short, punchy 2-sentence feedback and motivational boost.`,
    });
    return response.text;
  } catch (error) {
    return "Keep pushing! Every step forward is progress.";
  }
};
