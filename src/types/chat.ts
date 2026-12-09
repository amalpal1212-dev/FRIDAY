export type UiLanguage = "en" | "bn" | "hi";

export type AssistantLanguage = "en" | "bn" | "hi" | "auto";

export type VoiceName = "Kore" | "Puck" | "Charon" | "Fenrir" | "Zephyr";

export type MessageRole = "user" | "assistant";

export type AppControlPermission = "ask" | "granted" | "denied";

export type AppActionStatus =
  | "awaiting-permission"
  | "launched"
  | "intent-dispatched"
  | "web-fallback-ready"
  | "needs-android"
  | "not-found"
  | "not-installed"
  | "permission-denied"
  | "cancelled";

export interface AppLaunchAction {
  appId?: string;
  appName: string;
  packageName?: string;
  intentAction?: string;
  intentUri?: string;
  webFallbackUrl?: string;
  status: AppActionStatus;
  runtime?: "android-native-bridge" | "android-browser" | "web-browser";
  detail?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  isVoice?: boolean;
  error?: string;
  appAction?: AppLaunchAction;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface MemoryItem {
  id: string;
  content: string;
  createdAt: number;
  enabled: boolean;
}

export interface AppSettings {
  uiLanguage: UiLanguage;
  responseLanguage: AssistantLanguage;
  autoSpeakVoice: boolean;
  autoSpeakAll: boolean;
  continuousVoice: boolean;
  voiceName: VoiceName;
  appControlPermission: AppControlPermission;
}
