import { useCallback, useEffect, useRef, useState } from "react";

const BAR_COUNT = 18;
const IDLE_LEVELS = Array.from({ length: BAR_COUNT }, () => 0.14);

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

export type SpeechLocale = "en-US" | "bn-BD" | "hi-IN";

export interface VoiceRecordingResult {
  transcript: string;
  audioBlob: Blob | null;
}

export interface VoiceRecorderState {
  isRecording: boolean;
  durationSec: number;
  levels: number[];
  averageLevel: number;
  liveTranscript: string;
  error: string | null;
  startRecording: (locale?: SpeechLocale) => Promise<boolean>;
  stopRecording: () => Promise<VoiceRecordingResult>;
  cancelRecording: () => void;
  clearError: () => void;
}

export function useVoiceRecorder(messages: {
  permissionDenied: string;
  unavailable: string;
}): VoiceRecorderState {
  const [isRecording, setIsRecording] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [levels, setLevels] = useState<number[]>(IDLE_LEVELS);
  const [averageLevel, setAverageLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const finalTranscriptRef = useRef("");
  const latestTranscriptRef = useRef("");
  const isRecordingRef = useRef(false);
  const stopResolverRef = useRef<((res: VoiceRecordingResult) => void) | null>(
    null
  );

  const stopRecognition = useCallback(() => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.stop();
      } catch {
        try {
          recognition.abort();
        } catch {
          // ignore
        }
      }
      recognitionRef.current = null;
    }
  }, []);

  const cleanupResources = useCallback(() => {
    isRecordingRef.current = false;
    stopRecognition();

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
    setIsRecording(false);
    setLevels(IDLE_LEVELS);
    setAverageLevel(0);
  }, [stopRecognition]);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const startRecording = useCallback(
    async (locale: SpeechLocale = "en-US"): Promise<boolean> => {
      setError(null);
      setLiveTranscript("");
      finalTranscriptRef.current = "";
      latestTranscriptRef.current = "";

      const SpeechCtor = getSpeechRecognitionCtor();
      const hasMediaDevices =
        typeof navigator !== "undefined" &&
        Boolean(navigator.mediaDevices?.getUserMedia);

      if (!hasMediaDevices && !SpeechCtor) {
        setError(messages.unavailable);
        return false;
      }

      // 1. Start microphone capture + live amplitude analyser when available
      if (hasMediaDevices) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });

          streamRef.current = stream;
          chunksRef.current = [];

          if (typeof MediaRecorder !== "undefined") {
            const mimeType = pickSupportedMimeType();
            const recorder = mimeType
              ? new MediaRecorder(stream, { mimeType })
              : new MediaRecorder(stream);

            recorder.ondataavailable = (event) => {
              if (event.data && event.data.size > 0) {
                chunksRef.current.push(event.data);
              }
            };

            recorder.onstop = () => {
              const resolver = stopResolverRef.current;
              stopResolverRef.current = null;
              const type = recorder.mimeType || "audio/webm";
              const blob =
                chunksRef.current.length > 0
                  ? new Blob(chunksRef.current, { type })
                  : null;
              const transcript = latestTranscriptRef.current.trim();
              chunksRef.current = [];
              cleanupResources();
              if (resolver) {
                resolver({ transcript, audioBlob: blob });
              }
            };

            recorderRef.current = recorder;
            recorder.start(150);
          }

          // Live Web Audio amplitude bars
          const AudioContextCtor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          if (AudioContextCtor) {
            const audioCtx = new AudioContextCtor();
            audioCtxRef.current = audioCtx;
            const source = audioCtx.createMediaStreamSource(stream);
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.72;
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const tick = () => {
              analyser.getByteFrequencyData(dataArray);
              const nextLevels: number[] = [];
              let sum = 0;
              for (let i = 0; i < BAR_COUNT; i += 1) {
                const idx = Math.min(
                  dataArray.length - 1,
                  Math.floor((i / BAR_COUNT) * dataArray.length)
                );
                const normalized = Math.max(
                  0.12,
                  Math.min(1, dataArray[idx] / 210)
                );
                nextLevels.push(normalized);
                sum += normalized;
              }
              setLevels(nextLevels);
              setAverageLevel(sum / BAR_COUNT);
              rafRef.current = requestAnimationFrame(tick);
            };
            rafRef.current = requestAnimationFrame(tick);
          }
        } catch (err) {
          cleanupResources();
          if (
            err instanceof DOMException &&
            (err.name === "NotAllowedError" ||
              err.name === "PermissionDeniedError")
          ) {
            setError(messages.permissionDenied);
          } else {
            setError(messages.unavailable);
          }
          return false;
        }
      }

      // 2. Start live browser SpeechRecognition (English en-US / Bengali bn-BD)
      //    If unsupported or unavailable, MediaRecorder + Gemini server fallback handles transcription cleanly.
      if (SpeechCtor) {
        try {
          const recognition = new SpeechCtor();
          recognition.lang = locale;
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.maxAlternatives = 1;

          recognition.onresult = (event) => {
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; i += 1) {
              const result = event.results[i];
              const piece = result[0]?.transcript ?? "";
              if (result.isFinal) {
                finalTranscriptRef.current = `${finalTranscriptRef.current} ${piece}`.trim();
              } else {
                interim += piece;
              }
            }
            const combined = `${finalTranscriptRef.current} ${interim}`.trim();
            latestTranscriptRef.current = combined;
            setLiveTranscript(combined);
          };

          recognition.onerror = () => {
            // Silently defer to MediaRecorder + server transcription on stop
          };

          recognition.onend = () => {
            // Keep recognition alive if user is still recording
            if (isRecordingRef.current && recognitionRef.current === recognition) {
              try {
                recognition.start();
              } catch {
                // ignore restart race; MediaRecorder fallback remains active
              }
            }
          };

          recognitionRef.current = recognition;
          recognition.start();
        } catch {
          // Browser SpeechRecognition unavailable; MediaRecorder + server fallback stays active
        }
      }

      isRecordingRef.current = true;
      setIsRecording(true);
      setDurationSec(0);

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        setDurationSec(Math.floor((Date.now() - startedAt) / 1000));
      }, 250);

      return true;
    },
    [cleanupResources, messages.permissionDenied, messages.unavailable]
  );

  const stopRecording = useCallback((): Promise<VoiceRecordingResult> => {
    isRecordingRef.current = false;
    stopRecognition();

    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      const transcript = latestTranscriptRef.current.trim();
      cleanupResources();
      return Promise.resolve({ transcript, audioBlob: null });
    }

    return new Promise((resolve) => {
      stopResolverRef.current = resolve;
      recorder.stop();
    });
  }, [cleanupResources, stopRecognition]);

  const cancelRecording = useCallback(() => {
    isRecordingRef.current = false;
    stopResolverRef.current = null;
    chunksRef.current = [];
    finalTranscriptRef.current = "";
    latestTranscriptRef.current = "";
    setLiveTranscript("");

    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {
        // ignore stop errors on cancel
      }
    }
    cleanupResources();
  }, [cleanupResources]);

  const clearError = useCallback(() => setError(null), []);

  return {
    isRecording,
    durationSec,
    levels,
    averageLevel,
    liveTranscript,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    clearError,
  };
}
