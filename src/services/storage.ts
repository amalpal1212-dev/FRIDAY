import type { AppSettings, ChatSession, MemoryItem } from "../types/chat";
import type { AndroidAppEntry } from "./androidLauncher";
import { isValidPackageName } from "./androidLauncher";

const SESSIONS_KEY = "friday_chat_sessions_v1";
const SETTINGS_KEY = "friday_settings_v1";
const MEMORIES_KEY = "friday_memories_v1";
const CUSTOM_APPS_KEY = "friday_custom_apps_v1";
const DISABLED_APPS_KEY = "friday_disabled_apps_v1";

export const DEFAULT_SETTINGS: AppSettings = {
  uiLanguage: "en",
  responseLanguage: "auto",
  autoSpeakVoice: true,
  autoSpeakAll: false,
  continuousVoice: true,
  voiceName: "Kore",
  appControlPermission: "ask",
};

export function loadSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ChatSession =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          Array.isArray(item.messages)
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]): void {
  try {
    const trimmed = sessions.slice(0, 100);
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadMemories(): MemoryItem[] {
  try {
    const raw = window.localStorage.getItem(MEMORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MemoryItem =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.content === "string" &&
        item.content.trim().length > 0
    );
  } catch {
    return [];
  }
}

export function saveMemories(memories: MemoryItem[]): void {
  try {
    window.localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories.slice(0, 40)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      uiLanguage:
        parsed.uiLanguage === "bn" || parsed.uiLanguage === "hi"
          ? parsed.uiLanguage
          : "en",
      responseLanguage:
        parsed.responseLanguage === "bn" ||
        parsed.responseLanguage === "en" ||
        parsed.responseLanguage === "hi" ||
        parsed.responseLanguage === "auto"
          ? parsed.responseLanguage
          : "auto",
      autoSpeakVoice:
        typeof parsed.autoSpeakVoice === "boolean"
          ? parsed.autoSpeakVoice
          : DEFAULT_SETTINGS.autoSpeakVoice,
      autoSpeakAll:
        typeof parsed.autoSpeakAll === "boolean"
          ? parsed.autoSpeakAll
          : DEFAULT_SETTINGS.autoSpeakAll,
      continuousVoice:
        typeof parsed.continuousVoice === "boolean"
          ? parsed.continuousVoice
          : DEFAULT_SETTINGS.continuousVoice,
      voiceName:
        parsed.voiceName === "Kore" ||
        parsed.voiceName === "Puck" ||
        parsed.voiceName === "Charon" ||
        parsed.voiceName === "Fenrir" ||
        parsed.voiceName === "Zephyr"
          ? parsed.voiceName
          : DEFAULT_SETTINGS.voiceName,
      appControlPermission:
        parsed.appControlPermission === "granted" ||
        parsed.appControlPermission === "denied" ||
        parsed.appControlPermission === "ask"
          ? parsed.appControlPermission
          : DEFAULT_SETTINGS.appControlPermission,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomAndroidApps(): AndroidAppEntry[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_APPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AndroidAppEntry =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.packageName === "string" &&
        isValidPackageName(item.packageName)
    );
  } catch {
    return [];
  }
}

export function saveCustomAndroidApps(apps: AndroidAppEntry[]): void {
  try {
    window.localStorage.setItem(
      CUSTOM_APPS_KEY,
      JSON.stringify(apps.slice(0, 50))
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadDisabledAppIds(): string[] {
  try {
    const raw = window.localStorage.getItem(DISABLED_APPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function saveDisabledAppIds(ids: string[]): void {
  try {
    window.localStorage.setItem(DISABLED_APPS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Lightweight zero-API-cost detector for personal preferences, identity facts,
 * or standing instructions in English, Bengali, and Hindi.
 * Always requires explicit user approval before saving to local memory.
 */
export function detectMemoryCandidate(
  userText: string,
  existingMemories: MemoryItem[]
): string | null {
  const cleaned = userText.replace(/\s+/g, " ").trim();
  if (cleaned.length < 8 || cleaned.length > 220) return null;

  const patterns = [
    /\b(remember that|please remember|keep in mind|don't forget|from now on|always reply|always answer|always respond|call me|my name is|i prefer|i like my answers|i work as|i am a|i'm a)\b/i,
    /(মনে রেখো|মনে রাখবে|মনে রাখবেন|আমার নাম|আমাকে .* ডাকবে|সবসময়|সবসময়|আমি পছন্দ করি|আমি একজন)/,
    /(याद रखना|याद रखिए|ध्यान रखना|मेरा नाम|मुझे .* बुलाना|हमेशा .* जवाब|मुझे पसंद है|मैं एक)/,
  ];

  const matched = patterns.some((re) => re.test(cleaned));
  if (!matched) return null;

  // Strip common prefix verbs like "Remember that " for cleaner memory entries
  const normalized = cleaned
    .replace(/^(please\s+)?(remember that|remember|keep in mind that|keep in mind|don't forget that)[:,\s-]*/i, "")
    .replace(/^(দয়া করে\s+)?(মনে রেখো যে|মনে রেখো|মনে রাখবে যে|মনে রাখবে)[:,\s-]*/, "")
    .replace(/^(कृपया\s+)?(याद रखना कि|याद रखना|याद रखिए कि|ध्यान रखना कि)[:,\s-]*/, "")
    .trim();

  if (normalized.length < 4) return null;

  const lower = normalized.toLowerCase();
  const alreadyExists = existingMemories.some(
    (m) => m.content.trim().toLowerCase() === lower
  );
  if (alreadyExists) return null;

  return normalized;
}
