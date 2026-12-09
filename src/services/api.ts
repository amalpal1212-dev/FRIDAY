import type { AssistantLanguage, VoiceName } from "../types/chat";

export interface ChatPayloadMessage {
  role: "user" | "assistant";
  content: string;
}

export class ApiQuotaError extends Error {
  readonly code = "QUOTA_EXCEEDED";
  constructor(message: string) {
    super(message);
    this.name = "ApiQuotaError";
  }
}

function getConfiguredApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL ?? "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === "https:" ||
      (parsed.protocol === "http:" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1"))
    ) {
      return raw.replace(/\/+$/, "");
    }
  } catch {
    // Ignore malformed base URL
  }
  return "";
}

function resolveApiUrl(pathname: string): string {
  const base = getConfiguredApiBaseUrl();
  if (base) {
    return `${base}${pathname}`;
  }
  return pathname;
}

function isCapacitorWithoutBackend(): boolean {
  if (typeof window === "undefined") return false;
  const hasNativeBridge =
    Boolean(window.FridayAndroidBridge) || Boolean(window.FridayBackgroundBridge);
  return hasNativeBridge && !getConfiguredApiBaseUrl();
}

export async function streamChatResponse(options: {
  messages: ChatPayloadMessage[];
  language: AssistantLanguage;
  voiceMode?: boolean;
  memories?: string[];
  signal?: AbortSignal;
  onToken: (chunk: string) => void;
}): Promise<string> {
  if (isCapacitorWithoutBackend()) {
    throw new Error(
      "FRIDAY backend server URL (VITE_API_BASE_URL) is not configured in this APK build. Host the FRIDAY Express server and set VITE_API_BASE_URL in GitHub Actions."
    );
  }

  const response = await fetch(resolveApiUrl("/api/chat"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: options.messages,
      language: options.language,
      voiceMode: Boolean(options.voiceMode),
      memories: options.memories ?? [],
    }),
    signal: options.signal,
  });

  if (!response.ok) {
    let errMsg = `Request failed (${response.status})`;
    let code: string | undefined;
    try {
      const data = (await response.json()) as { error?: string; code?: string };
      if (data.error) errMsg = data.error;
      code = data.code;
    } catch {
      // keep status error
    }
    if (response.status === 429 || code === "QUOTA_EXCEEDED") {
      throw new ApiQuotaError(errMsg);
    }
    throw new Error(errMsg);
  }

  if (!response.body) {
    throw new Error("Empty response stream from server.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const line = part
        .split("\n")
        .find((entry) => entry.startsWith("data: "));
      if (!line) continue;

      const jsonRaw = line.slice(6).trim();
      if (!jsonRaw) continue;

      const payload = JSON.parse(jsonRaw) as {
        text?: string;
        done?: boolean;
        error?: string;
        code?: string;
      };

      if (payload.error) {
        if (payload.code === "QUOTA_EXCEEDED") {
          throw new ApiQuotaError(payload.error);
        }
        throw new Error(payload.error);
      }

      if (payload.text) {
        fullText += payload.text;
        options.onToken(payload.text);
      }
    }
  }

  return fullText;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Could not read recorded audio."));
        return;
      }
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to encode audio recording."));
    reader.readAsDataURL(blob);
  });
}

export async function transcribeAudio(
  audioBlob: Blob,
  language: AssistantLanguage
): Promise<string> {
  if (isCapacitorWithoutBackend()) {
    throw new Error(
      "FRIDAY backend server URL (VITE_API_BASE_URL) is not configured for audio transcription."
    );
  }
  const audioBase64 = await blobToBase64(audioBlob);
  const response = await fetch(resolveApiUrl("/api/transcribe"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audioBase64,
      mimeType: audioBlob.type || "audio/webm",
      language,
    }),
  });

  const data = (await response.json()) as {
    text?: string;
    error?: string;
    code?: string;
  };
  if (!response.ok) {
    if (response.status === 429 || data.code === "QUOTA_EXCEEDED") {
      throw new ApiQuotaError(data.error || "Free-tier AI usage limit reached.");
    }
    throw new Error(data.error || "Transcription failed.");
  }

  return (data.text ?? "").trim();
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function synthesizeSpeech(options: {
  text: string;
  language: AssistantLanguage;
  voiceName: VoiceName;
  signal?: AbortSignal;
}): Promise<Blob> {
  if (isCapacitorWithoutBackend()) {
    throw new Error(
      "FRIDAY backend server URL (VITE_API_BASE_URL) is not configured for voice playback."
    );
  }
  const response = await fetch(resolveApiUrl("/api/tts"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: options.text,
      language: options.language,
      voiceName: options.voiceName,
    }),
    signal: options.signal,
  });

  const data = (await response.json()) as {
    audioBase64?: string;
    mimeType?: string;
    error?: string;
    code?: string;
  };

  if (!response.ok || !data.audioBase64) {
    if (response.status === 429 || data.code === "QUOTA_EXCEEDED") {
      throw new ApiQuotaError(data.error || "Free-tier AI usage limit reached.");
    }
    throw new Error(data.error || "Voice synthesis failed.");
  }

  return base64ToBlob(data.audioBase64, data.mimeType || "audio/wav");
}
