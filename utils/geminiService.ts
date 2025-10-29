import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export interface GeminiResponse {
  content: string;
  model: string;
}

export const getTranscriptCleaningPrompt = () => {
  return `You are a video editor assistant. Your task is to identify and remove "bad takes" - which are filler words, repeated phrases, stuttering, hesitations, and errors from the speaker. Keep only the clean, meaningful content.

Bad takes include:
- Filler words: um, uh, er, ah, like, you know
- Repetitions: same word or phrase said multiple times
- Self-corrections: "I mean...", "actually no", "wait"
- Stuttering or broken words
- Long pauses filled with "uh" or "um"
- Unfinished sentences

IMPORTANT: Keep words exactly as they appear in the original transcript. Do NOT change contractions (it's stays it's, don't stays don't), do NOT expand abbreviations, do NOT change capitalization, do NOT modify punctuation. Only remove the bad takes while preserving the exact form of all remaining words.

Keep the natural flow and meaning of the speech. Return only the cleaned transcription, nothing else.`;
};

export const buildTranscriptCleaningRequest = (rawTranscript: string) => {
  return `Please clean this transcription by removing bad takes, filler words, and speech errors while keeping the natural meaning. Return the cleaned text as a single paragraph:\n\n${rawTranscript}`;
};

export const cleanTranscriptToWords = (cleanedText: string): string[] => {
  return cleanedText
    .split(/\s+/)
    .map((word) => word.replace(/[.,!?;:"]/g, ""))
    .filter((word) => word.length > 0);
};

export const sendPromptToGemini = async (
  prompt: string,
  systemPrompt?: string
): Promise<GeminiResponse> => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set in environment variables");
    }

    // Use Gemini 2.5 Pro (FREE tier available)
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-pro", // or "gemini-2.0-flash-exp" for faster responses
    });

    // Build the full prompt with system message
    const fullPrompt = systemPrompt
      ? `${systemPrompt}\n\nUser: ${prompt}`
      : prompt;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const content = response.text();

    if (!content) {
      throw new Error("No content from Gemini API");
    }

    return {
      content,
      model: "gemini-2.5-pro",
    };
  } catch (error: any) {
    console.error("❌ Gemini API error:", error.message);
    throw error;
  }
};
