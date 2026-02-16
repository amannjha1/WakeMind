import { GoogleGenAI, Type } from "@google/genai";
import { MorningBriefingData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMorningBriefing = async (alarmLabel: string, weatherContext: string = "Not available"): Promise<MorningBriefingData> => {
  try {
    const prompt = `
      The user just woke up for an event labeled: "${alarmLabel}".
      This is likely a class, study session, or morning routine.
      
      Current Local Weather Data (Raw): "${weatherContext}".
      
      Generate a short, high-energy morning briefing.
      
      Includes:
      1. A motivational greeting acknowledging the specific label.
      2. A "Focus Tip" relevant to the subject.
      3. A short inspiring quote.
      4. A Weather Object: Interpret the raw weather data (WMO codes, temp) into a human-readable condition (e.g., "Partly Cloudy", "Rainy"), the temperature with unit, and a practical outfit/activity tip.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            greeting: { type: Type.STRING },
            focusTip: { type: Type.STRING },
            quote: { type: Type.STRING },
            weather: {
              type: Type.OBJECT,
              properties: {
                temp: { type: Type.STRING, description: "Current temperature with unit" },
                condition: { type: Type.STRING, description: "Short text description of weather condition" },
                tip: { type: Type.STRING, description: "Clothing or activity advice based on weather" },
              },
              required: ["temp", "condition", "tip"],
            },
          },
          required: ["greeting", "focusTip", "quote", "weather"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as MorningBriefingData;

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      greeting: "Good Morning! Rise and Shine.",
      focusTip: "Take a deep breath and start your day with intention.",
      quote: "The future depends on what you do today.",
      weather: {
        temp: "--",
        condition: "Unknown",
        tip: "Look outside to check the weather!",
      }
    };
  }
};