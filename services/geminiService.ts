
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { ChatMessage } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

/**
 * Creates a chat session with a specific system instruction and sends a message.
 * @param history - The conversation history.
 * @param message - The new user message.
 * @param systemInstruction - The system prompt to guide the model's behavior.
 * @returns The model's response.
 */
export const getChatbotResponse = async (
    history: ChatMessage[], 
    message: string, 
    systemInstruction: string
): Promise<GenerateContentResponse> => {
  const model = 'gemini-2.5-flash';
  
  const chatHistory = history.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
  }));

  const chat: Chat = ai.chats.create({
      model,
      history: chatHistory,
      config: {
        systemInstruction
      }
  });

  const response = await chat.sendMessage({ message });
  return response;
};
