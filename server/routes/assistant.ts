import express from "express";
import type { Request, Response } from "express";
import { ThinkingLevel } from "@google/genai";
import {
  buildFridaySystemInstruction,
  getAiClient,
  getTtsAiClient,
  getV1BetaAiClient,
  stripMarkdownForSpeech,
} from "../gemini.ts";
import type { AssistantLanguage } from "../gemini.ts";

export const assistantRouter = express.Router();

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

const VALID_VOICES = new Set(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);

function parseLanguage(value: unknown): AssistantLanguage {
  if (value === "bn" || value === "en" || value === "hi" || value === "auto") {
    return value;
  }
  return "auto";
}

function extractRawErrorMessage(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : "An unexpected error occurred while contacting FRIDAY.";

  let current = raw;
  for (let i = 0; i < 3; i += 1) {
    try {
      const parsed = JSON.parse(current) as {
        error?: { message?: string } | string;
        message?: string;
      };
      if (typeof parsed?.error === "string") {
        current = parsed.error;
      } else if (typeof parsed?.error?.message === "string") {
        current = parsed.error.message;
      } else if (typeof parsed?.message === "string") {
        current = parsed.message;
      } else {
        break;
      }
    } catch {
      break;
    }
  }
  return current.trim();
}

function isQuotaExceededError(err: unknown): boolean {
  const msg = extractRawErrorMessage(err).toLowerCase();
  const full = (err instanceof Error ? err.message : String(err ?? "")).toLowerCase();
  return (
    full.includes("429") ||
    full.includes("resource_exhausted") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("free tier")
  );
}

function isAuthError(err: unknown): boolean {
  const full = (err instanceof Error ? err.message : String(err ?? "")).toLowerCase();
  return (
    full.includes("api_key_invalid") ||
    full.includes("permission_denied") ||
    full.includes("gemini_api_key is not configured") ||
    full.includes("403")
  );
}

function isTransientRetryableError(err: unknown): boolean {
  // Never retry when free-tier quota is reached — stop immediately per cost/usage guard
  if (isQuotaExceededError(err) || isAuthError(err)) {
    return false;
  }
  const msg = (err instanceof Error ? err.message : String(err ?? "")).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("404") ||
    msg.includes("not_found") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("timed out")
  );
}

function formatFriendlyError(err: unknown): { message: string; code: string } {
  if (isQuotaExceededError(err)) {
    return {
      code: "QUOTA_EXCEEDED",
      message:
        "Free-tier AI usage limit has been reached. Requests are paused so no paid usage occurs—please wait a moment and try again later.",
    };
  }
  if (isAuthError(err)) {
    return {
      code: "API_KEY_ERROR",
      message:
        "FRIDAY could not authenticate with Gemini. Please check your Gemini API key in Settings > Secrets.",
    };
  }
  const clean = extractRawErrorMessage(err);
  if (clean.toLowerCase().includes("high demand") || clean.includes("503")) {
    return {
      code: "SERVICE_BUSY",
      message:
        "The free-tier AI service is temporarily busy. Please try again in a few seconds.",
    };
  }
  return {
    code: "ASSISTANT_ERROR",
    message: clean || "FRIDAY encountered an error. Please try again.",
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    promise.then(
      (val) => {
        if (timer) clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        if (timer) clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * POST /api/chat
 * Streams FRIDAY responses over Server-Sent Events using ONLY free-tier Gemini models.
 * Preserves multi-turn conversation history and user-approved local memories.
 */
assistantRouter.post("/chat", async (req: Request, res: Response) => {
  const body = req.body as {
    messages?: IncomingMessage[];
    language?: unknown;
    voiceMode?: unknown;
    memories?: unknown;
  };

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  if (messages.length === 0) {
    res.status(400).json({ error: "At least one message is required." });
    return;
  }

  const sanitizedMessages = messages
    .filter(
      (m): m is IncomingMessage =>
        Boolean(m) &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-40);

  if (sanitizedMessages.length === 0) {
    res.status(400).json({ error: "Messages cannot be empty." });
    return;
  }

  const memories = Array.isArray(body?.memories)
    ? body.memories
        .filter((item): item is string => typeof item === "string")
        .map((s) => s.trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  const language = parseLanguage(body?.language);
  const voiceMode = Boolean(body?.voiceMode);

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  let clientClosed = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  const ai = getAiClient();
  const betaAi = getV1BetaAiClient();
  const contents = sanitizedMessages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));
  const systemInstruction = buildFridaySystemInstruction({
    language,
    voiceMode,
    memories,
  });

  // Strictly FREE-TIER models only (never paid-only models)
  const candidates: Array<{
    label: string;
    client: typeof ai;
    model: string;
    thinkingLevel?: ThinkingLevel;
  }> = [
    {
      label: "3-flash-preview(v1beta)",
      client: betaAi,
      model: "gemini-3-flash-preview",
      thinkingLevel: ThinkingLevel.LOW,
    },
    {
      label: "4-hydrogen(v1)",
      client: ai,
      model: "gemini-4-hydrogen",
      thinkingLevel: ThinkingLevel.LOW,
    },
    {
      label: "3.1-flash-lite(v1beta)",
      client: betaAi,
      model: "gemini-3.1-flash-lite",
      thinkingLevel: ThinkingLevel.MINIMAL,
    },
  ];

  let lastError: unknown = null;
  let sentAnyToken = false;

  for (let i = 0; i < candidates.length; i += 1) {
    if (clientClosed) break;
    const candidate = candidates[i];
    try {
      const config = candidate.thinkingLevel
        ? {
            systemInstruction,
            thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          }
        : { systemInstruction };

      const stream = await withTimeout(
        candidate.client.models.generateContentStream({
          model: candidate.model,
          contents,
          config,
        }),
        14000,
        `Chat (${candidate.label})`
      );

      for await (const chunk of stream) {
        if (clientClosed) break;
        const text = chunk.text;
        if (text) {
          sentAnyToken = true;
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      if (sentAnyToken || clientClosed) {
        lastError = null;
        break;
      }
    } catch (err) {
      lastError = err;
      console.warn(
        `FRIDAY /api/chat attempt ${candidate.label} failed:`,
        extractRawErrorMessage(err)
      );
      if (sentAnyToken || !isTransientRetryableError(err) || clientClosed) {
        break;
      }
      if (i < candidates.length - 1) {
        await sleep(300 * (i + 1));
      }
    }
  }

  if (!clientClosed) {
    if (lastError && !sentAnyToken) {
      const friendly = formatFriendlyError(lastError);
      res.write(
        `data: ${JSON.stringify({ error: friendly.message, code: friendly.code })}\n\n`
      );
    } else {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    }
    res.end();
  }
});

/**
 * POST /api/transcribe
 * Transcribes recorded microphone audio in Bengali, English, or Hindi using free-tier models.
 */
assistantRouter.post("/transcribe", async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      audioBase64?: unknown;
      mimeType?: unknown;
      language?: unknown;
    };

    if (typeof body?.audioBase64 !== "string" || body.audioBase64.length < 16) {
      res.status(400).json({ error: "No audio recording provided." });
      return;
    }

    const rawMime = typeof body.mimeType === "string" ? body.mimeType : "audio/webm";
    const cleanMimeType = rawMime.split(";")[0].trim() || "audio/webm";
    const language = parseLanguage(body.language);

    const hint =
      language === "bn"
        ? "Listen to this audio and transcribe the spoken words verbatim in Bengali (বাংলা script). Do NOT translate—transcribe exactly what was spoken. Output ONLY the transcribed speech text with no quotes or commentary. If silent, return an empty string."
        : language === "hi"
          ? "Listen to this audio and transcribe the spoken words verbatim in Hindi (देवनागरी script). Do NOT translate—transcribe exactly what was spoken. Output ONLY the transcribed speech text with no quotes or commentary. If silent, return an empty string."
          : language === "en"
            ? "Listen to this audio and transcribe the spoken words verbatim in English. Do NOT translate—transcribe exactly what was spoken. Output ONLY the transcribed speech text with no quotes or commentary. If silent, return an empty string."
            : "Listen to this audio and transcribe the spoken words verbatim in the exact language spoken (Bengali in বাংলা script, Hindi in देवनागरी script, or English in Latin script). Do NOT translate. Output ONLY the transcribed text with no quotes or commentary. If silent, return an empty string.";

    const ai = getAiClient();
    const betaAi = getV1BetaAiClient();

    const contents = [
      {
        role: "user" as const,
        parts: [
          {
            inlineData: {
              mimeType: cleanMimeType,
              data: body.audioBase64,
            },
          },
          { text: hint },
        ],
      },
    ];

    const candidates: Array<{
      label: string;
      client: typeof ai;
      model: string;
      thinkingLevel?: ThinkingLevel;
    }> = [
      { label: "3.5-transcribe(v1beta)", client: betaAi, model: "gemini-3.5-transcribe" },
      { label: "3-flash-preview(v1beta)", client: betaAi, model: "gemini-3-flash-preview", thinkingLevel: ThinkingLevel.LOW },
      { label: "4-hydrogen(v1)", client: ai, model: "gemini-4-hydrogen", thinkingLevel: ThinkingLevel.LOW },
    ];

    let lastError: unknown = null;
    for (let i = 0; i < candidates.length; i += 1) {
      const candidate = candidates[i];
      try {
        const config = candidate.thinkingLevel
          ? { thinkingConfig: { thinkingLevel: candidate.thinkingLevel } }
          : undefined;

        const response = await withTimeout(
          candidate.client.models.generateContent({
            model: candidate.model,
            contents,
            config,
          }),
          12000,
          `Transcribe (${candidate.label})`
        );

        const text = (response.text ?? "").trim();
        res.json({ text });
        return;
      } catch (err) {
        lastError = err;
        console.warn(
          `FRIDAY /api/transcribe attempt ${candidate.label} failed:`,
          extractRawErrorMessage(err)
        );
        if (!isTransientRetryableError(err)) {
          break;
        }
        if (i < candidates.length - 1) {
          await sleep(250 * (i + 1));
        }
      }
    }

    const friendly = formatFriendlyError(lastError);
    res
      .status(friendly.code === "QUOTA_EXCEEDED" ? 429 : 503)
      .json({ error: friendly.message, code: friendly.code });
  } catch (err) {
    console.error("FRIDAY /api/transcribe error:", err);
    const friendly = formatFriendlyError(err);
    res.status(500).json({ error: friendly.message, code: friendly.code });
  }
});

/**
 * POST /api/tts
 * Synthesizes spoken voice responses in English, Bengali, or Hindi using free-tier TTS models.
 */
assistantRouter.post("/tts", async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      text?: unknown;
      language?: unknown;
      voiceName?: unknown;
    };

    if (typeof body?.text !== "string" || body.text.trim().length === 0) {
      res.status(400).json({ error: "Text is required for speech synthesis." });
      return;
    }

    const spokenText = stripMarkdownForSpeech(body.text);
    if (!spokenText) {
      res.status(400).json({ error: "No speakable text found." });
      return;
    }

    const language = parseLanguage(body.language);
    const requestedVoice =
      typeof body.voiceName === "string" && VALID_VOICES.has(body.voiceName)
        ? body.voiceName
        : "Kore";

    const style =
      language === "bn"
        ? "Clear, warm, natural Bengali voice assistant speaking clearly"
        : language === "hi"
          ? "Clear, warm, natural Hindi voice assistant speaking clearly"
          : "Clear, calm, articulate modern voice assistant";

    const ttsAi = getTtsAiClient();
    const ttsModels = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"] as const;

    let lastError: unknown = null;
    for (let i = 0; i < ttsModels.length; i += 1) {
      const model = ttsModels[i];
      try {
        const response = await withTimeout(
          ttsAi.models.generateContent({
            model,
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: spokenText,
                    speechMetadata: {
                      style,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: requestedVoice },
                },
              },
            },
          }),
          15000,
          `TTS (${model})`
        );

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (base64Audio) {
          res.json({
            audioBase64: base64Audio,
            mimeType: "audio/wav",
          });
          return;
        }
        lastError = new Error("Voice model returned no audio data.");
      } catch (err) {
        lastError = err;
        console.warn(`FRIDAY /api/tts attempt ${model} failed:`, extractRawErrorMessage(err));
        if (!isTransientRetryableError(err)) {
          break;
        }
        if (i < ttsModels.length - 1) {
          await sleep(300);
        }
      }
    }

    const friendly = formatFriendlyError(lastError);
    res
      .status(friendly.code === "QUOTA_EXCEEDED" ? 429 : 503)
      .json({ error: friendly.message, code: friendly.code });
  } catch (err) {
    console.error("FRIDAY /api/tts error:", err);
    const friendly = formatFriendlyError(err);
    res.status(500).json({ error: friendly.message, code: friendly.code });
  }
});
