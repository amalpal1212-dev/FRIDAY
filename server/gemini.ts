import { GoogleGenAI } from "@google/genai";

const USER_AGENT_HEADERS = {
  "User-Agent": "aistudio-build",
};

let sharedAi: GoogleGenAI | null = null;
let sharedV1BetaAi: GoogleGenAI | null = null;

export function getAiClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  if (!sharedAi) {
    sharedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: USER_AGENT_HEADERS,
      },
    });
  }
  return sharedAi;
}

export function getV1BetaAiClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  if (!sharedV1BetaAi) {
    sharedV1BetaAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: {
        headers: USER_AGENT_HEADERS,
      },
    });
  }
  return sharedV1BetaAi;
}

export function getTtsAiClient(): GoogleGenAI {
  return getV1BetaAiClient();
}

export type AssistantLanguage = "en" | "bn" | "hi" | "auto";

export function buildFridaySystemInstruction(options: {
  language: AssistantLanguage;
  voiceMode: boolean;
  memories?: string[];
}): string {
  const { language, voiceMode, memories = [] } = options;

  const coreIdentity = [
    "You are FRIDAY, an intelligent, thoughtful, capable personal AI assistant.",
    "Behave like a genuine personal assistant who understands questions, multi-step instructions, conversation context, and follow-up questions across everyday life, coding, technology, learning, planning, writing, and problem-solving.",
    "CRITICAL: You are NOT a translator app. NEVER automatically translate the user's message into another language unless the user explicitly asks you to translate something.",
    "Give accurate, insightful, well-reasoned, and practical answers. When a question is nuanced or technical, provide clear depth and concrete examples. Remember and build on earlier messages in the conversation.",
  ].join(" ");

  const languageDirective =
    language === "bn"
      ? "Language rule: Reply naturally in fluent, idiomatic Bengali (বাংলা script) unless the user specifically asks for another language or code. Do not translate their question—answer it directly in Bengali."
      : language === "hi"
        ? "Language rule: Reply naturally in fluent, everyday Hindi (देवनागरी script) unless the user specifically asks for another language or code. Do not translate their question—answer it directly in Hindi."
        : language === "en"
          ? "Language rule: Reply clearly in natural English unless the user addresses you in Bengali or Hindi and wants a reply in that language. Never translate their message unless asked."
          : "Language rule: Always match the exact language the user speaks or writes in—reply in natural Bengali (বাংলা) for Bengali or Banglish, natural Hindi (हिन्दी) for Hindi or Hinglish, and clear English for English. Never translate their input unless they explicitly request a translation.";

  const styleDirective = voiceMode
    ? "Voice conversation style: You are in a live two-way voice conversation. Keep replies natural, warm, clear, and easy to listen to aloud—usually 2 to 5 concise sentences unless the user asks for a detailed explanation. Avoid raw markdown tables, URLs, or noisy symbols."
    : "Text conversation style: Use clean paragraphs, clear lists, or fenced code blocks when helpful. Stay direct, helpful, and natural without robotic filler.";

  const cleanMemories = memories
    .map((m) => m.trim())
    .filter((m) => m.length > 0)
    .slice(0, 20);

  const memoryDirective =
    cleanMemories.length > 0
      ? `\n\nUser-approved personal preferences and standing instructions (follow these naturally without repeatedly announcing them):\n${cleanMemories.map((m) => `- ${m}`).join("\n")}`
      : "";

  return `${coreIdentity}\n\n${languageDirective}\n\n${styleDirective}${memoryDirective}`;
}

export function stripMarkdownForSpeech(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " (code snippet omitted) ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>]+/g, "")
    .replace(/\|/g, " ")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, 1800);
}
