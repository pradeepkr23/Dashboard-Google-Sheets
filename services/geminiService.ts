
import { GoogleGenAI } from "@google/genai";
import { Order } from "../types";

// DO: Use process.env.API_KEY directly when initializing the GoogleGenAI client instance
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getKitchenInsights = async (orders: Order[]) => {
  const prompt = `
    Analyze the current undelivered kitchen orders and provide a brief (max 2 sentences) smart insight for the chef.
    Current Orders: ${JSON.stringify(orders.map(o => ({ item: o.foodItem, qty: o.quantity })))}
    Focus on: Potential bottlenecks, most popular items in queue, or grouping opportunities.
    Be concise and professional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 100,
      }
    });
    // DO: Access the text output via the .text property on GenerateContentResponse
    return response.text || "Keep up the great work, chef!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Analyzing kitchen efficiency...";
  }
};
