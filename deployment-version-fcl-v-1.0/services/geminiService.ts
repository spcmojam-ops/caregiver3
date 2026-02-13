
import { GoogleGenAI } from "@google/genai";
import { VisitationLog } from "../types";

export const analyzeLogs = async (logs: VisitationLog[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Analyze the following visitation logs for a caregiving facility.
    Summarize the activity, point out any trends in reported breaches (Security, IPC, Behavioral), 
    and provide recommendations for management.
    
    Logs:
    ${JSON.stringify(logs.slice(0, 20), null, 2)}
    
    Return a professional summary in Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate AI analysis. Please check your connectivity.";
  }
};
