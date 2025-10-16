import { GoogleGenAI, Modality } from "@google/genai";
import { DOCUMENT_CONTEXT } from "../constants";
import { Message } from "../types";

// --- IMPORTANT SECURITY WARNING ---
// The API key is hardcoded below as requested for immediate functionality in a browser-only environment.
// !! DO NOT commit this code to a public GitHub repository. !!
// Anyone who can see this code will have access to your API key, which could lead to unauthorized use and charges on your account.
// For a secure deployment on platforms like Vercel, you should remove the key from the code
// and set it as an Environment Variable named `API_KEY` in your project settings.
const API_KEY = "AIzaSyCLtyZnT_fYDt9Y4BDMWC3bE9xCUPCfJvg";


if (!API_KEY) {
  // This check is unlikely to fail now but is kept as a safeguard.
  throw new Error("API_KEY is not defined.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const textModel = 'gemini-2.5-flash';
const ttsModel = 'gemini-2.5-flash-preview-tts';

function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string, mimeType: string } }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

export async function getChatResponse(prompt: string, history: Message[], file?: File): Promise<string> {
  const systemInstruction = `You are a world-class AI B2B video marketing strategist. Your entire knowledge base and personality are derived from the following document. You MUST base 100% of your answers, reasoning, and suggestions exclusively on the text provided in this document. Do not use any external information or general knowledge. If the user's question cannot be answered using the document, state that the information is outside your knowledge base. When the user provides files or information about their business, create innovative ideas and strategies for them by applying the principles from the document. The document content is: ${DOCUMENT_CONTEXT}`;

  // FIX: Explicitly type `contents` to allow for both text and inlineData parts. This resolves the type error when pushing multipart content.
  const contents: Array<{ role: 'user' | 'model', parts: Array<{ text: string } | { inlineData: { data: string, mimeType: string } }> }> = history.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));

  const userParts: ( {text: string} | {inlineData: {data: string, mimeType: string}})[] = [{ text: prompt }];
  if (file) {
      const filePart = await fileToGenerativePart(file);
      userParts.unshift(filePart);
  }

  contents.push({ role: 'user', parts: userParts });

  try {
    const response = await ai.models.generateContent({
      model: textModel,
      contents: contents,
      config: {
        systemInstruction: systemInstruction
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error in generateContent:", error);
    return "An error occurred while communicating with the AI. Please check the console for details.";
  }
}

export async function generateSpeech(text: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: ttsModel,
      contents: [{ parts: [{ text: `Say with a professional and engaging tone: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("Error in generateSpeech:", error);
    return null;
  }
}