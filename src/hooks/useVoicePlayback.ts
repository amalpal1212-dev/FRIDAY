import { useCallback, useEffect, useRef, useState } from "react";
import { synthesizeSpeech } from "../services/api";
import type { AssistantLanguage, VoiceName } from "../types/chat";

// Minimal 44-byte silent WAV used to unlock mobile/Android audio autoplay on user gesture
const SILENT_WAV_DATA_URL =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function detectHasBengali(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

function detectHasHindi(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

function resolveTtsLanguage(
  text: string,
  preference: AssistantLanguage
): "en" | "bn" | "hi" {
  if (detectHasBengali(text)) return "bn";
  if (detectHasHindi(text)) return "hi";
  if (preference === "bn" || preference === "hi" || preference === "en") {
    return preference;
  }
  return "en";
}

function stripMarkdownClient(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_~>`|]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export interface VoicePlaybackState {
  activeMessageId: string | null;
  isLoadingAudio: boolean;
  isSpeaking: boolean;
  unlockAudio: () => void;
  speak: (
    messageId: string,
    text: string,
    language: AssistantLanguage,
    voiceName: VoiceName
  ) => Promise<boolean>;
  stop: () => void;
  toggleSpeak: (
    messageId: string,
    text: string,
    language: AssistantLanguage,
    voiceName: VoiceName
  ) => Promise<void>;
}

export function useVoicePlayback(): VoicePlaybackState {
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Reuse a single Audio element so mobile/Android autoplay unlock persists across async fetches
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const unlockedRef = useRef(false);
  const stoppedManuallyRef = useRef(false);

  const getAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioElRef.current) {
      const el = new Audio();
      el.preload = "auto";
      audioElRef.current = el;
    }
    return audioElRef.current;
  }, []);

  const unlockAudio = useCallback(() => {
    if (unlockedRef.current || typeof window === "undefined") return;
    try {
      const el = getAudioElement();
      el.src = SILENT_WAV_DATA_URL;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            el.pause();
            el.currentTime = 0;
            unlockedRef.current = true;
          })
          .catch(() => {
            // Will retry on next user interaction
          });
      }
    } catch {
      // ignore unlock errors
    }
  }, [getAudioElement]);

  const stop = useCallback(() => {
    stoppedManuallyRef.current = true;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.onplay = null;
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.pause();
      try {
        audioElRef.current.currentTime = 0;
      } catch {
        // ignore if media not loaded yet
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveMessageId(null);
    setIsLoadingAudio(false);
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      stop();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, [stop]);

  const fallbackBrowserSpeak = useCallback(
    (
      messageId: string,
      text: string,
      language: "en" | "bn" | "hi"
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          setActiveMessageId(null);
          setIsSpeaking(false);
          resolve(false);
          return;
        }
        window.speechSynthesis.cancel();
        const cleanText = stripMarkdownClient(text);
        if (!cleanText) {
          setActiveMessageId(null);
          setIsSpeaking(false);
          resolve(false);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang =
          language === "bn" ? "bn-BD" : language === "hi" ? "hi-IN" : "en-US";
        utterance.rate = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const prefix = language === "bn" ? "bn" : language === "hi" ? "hi" : "en";
        const match = voices.find((v) =>
          v.lang.toLowerCase().startsWith(prefix)
        );
        if (match) {
          utterance.voice = match;
        }

        utterance.onstart = () => {
          setActiveMessageId(messageId);
          setIsSpeaking(true);
        };
        utterance.onend = () => {
          setActiveMessageId(null);
          setIsSpeaking(false);
          resolve(!stoppedManuallyRef.current);
        };
        utterance.onerror = () => {
          setActiveMessageId(null);
          setIsSpeaking(false);
          resolve(false);
        };

        window.speechSynthesis.speak(utterance);
      });
    },
    []
  );

  const speak = useCallback(
    async (
      messageId: string,
      text: string,
      language: AssistantLanguage,
      voiceName: VoiceName
    ): Promise<boolean> => {
      stop();
      stoppedManuallyRef.current = false;
      if (!text.trim()) return false;

      const cacheKey = `${messageId}:${voiceName}`;
      setActiveMessageId(messageId);

      const effectiveLang = resolveTtsLanguage(text, language);

      try {
        let audioUrl = cacheRef.current.get(cacheKey);
        if (!audioUrl) {
          setIsLoadingAudio(true);
          const controller = new AbortController();
          abortRef.current = controller;

          const wavBlob = await synthesizeSpeech({
            text,
            language: effectiveLang,
            voiceName,
            signal: controller.signal,
          });

          if (controller.signal.aborted || stoppedManuallyRef.current) {
            return false;
          }

          audioUrl = URL.createObjectURL(wavBlob);
          cacheRef.current.set(cacheKey, audioUrl);
          setIsLoadingAudio(false);
        }

        const audio = getAudioElement();
        audio.src = audioUrl;

        await new Promise<void>((resolve, reject) => {
          audio.onplay = () => {
            setIsSpeaking(true);
          };
          audio.onended = () => {
            setActiveMessageId(null);
            setIsSpeaking(false);
            resolve();
          };
          audio.onerror = () => {
            reject(new Error("Audio element playback failed"));
          };
          audio.play().catch(reject);
        });

        return !stoppedManuallyRef.current;
      } catch (err) {
        if (
          (err instanceof DOMException && err.name === "AbortError") ||
          stoppedManuallyRef.current
        ) {
          return false;
        }
        setIsLoadingAudio(false);
        return fallbackBrowserSpeak(messageId, text, effectiveLang);
      }
    },
    [fallbackBrowserSpeak, getAudioElement, stop]
  );

  const toggleSpeak = useCallback(
    async (
      messageId: string,
      text: string,
      language: AssistantLanguage,
      voiceName: VoiceName
    ) => {
      unlockAudio();
      if (activeMessageId === messageId && (isSpeaking || isLoadingAudio)) {
        stop();
        return;
      }
      await speak(messageId, text, language, voiceName);
    },
    [activeMessageId, isLoadingAudio, isSpeaking, speak, stop, unlockAudio]
  );

  return {
    activeMessageId,
    isLoadingAudio,
    isSpeaking,
    unlockAudio,
    speak,
    stop,
    toggleSpeak,
  };
}
