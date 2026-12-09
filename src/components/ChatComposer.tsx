import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  AlertCircle,
  ArrowUp,
  AudioLines,
  Bookmark,
  Check,
  Loader2,
  Mic,
  Square,
  X,
} from "lucide-react";
import type { SpeechLocale } from "../hooks/useVoiceRecorder";
import type { TranslationDictionary } from "../i18n/translations";

interface ChatComposerProps {
  t: TranslationDictionary;
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStopStreaming: () => void;
  isStreaming: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  recordingDurationSec: number;
  recordingLevels: number[];
  liveTranscript: string;
  speechLocale: SpeechLocale;
  voiceError: string | null;
  quotaReached: boolean;
  pendingMemory: string | null;
  onApproveMemory: (edited?: string) => void;
  onDismissMemory: () => void;
  onClearQuotaNotice: () => void;
  onChangeSpeechLocale: (locale: SpeechLocale) => void;
  onStartRecording: () => void;
  onStopAndInsertRecording: () => void;
  onStopAndSendRecording: () => void;
  onCancelRecording: () => void;
  onClearVoiceError: () => void;
  onOpenVoiceMode: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ChatComposer({
  t,
  value,
  onChange,
  onSend,
  onStopStreaming,
  isStreaming,
  isRecording,
  isTranscribing,
  recordingDurationSec,
  recordingLevels,
  liveTranscript,
  speechLocale,
  voiceError,
  quotaReached,
  pendingMemory,
  onApproveMemory,
  onDismissMemory,
  onClearQuotaNotice,
  onChangeSpeechLocale,
  onStartRecording,
  onStopAndInsertRecording,
  onStopAndSendRecording,
  onCancelRecording,
  onClearVoiceError,
  onOpenVoiceMode,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [memoryDraft, setMemoryDraft] = useState("");

  useEffect(() => {
    setMemoryDraft(pendingMemory ?? "");
  }, [pendingMemory]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isStreaming && !isTranscribing) {
        onSend();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isStreaming && !isTranscribing;

  return (
    <div className="shrink-0 px-3 sm:px-6 pt-2 pb-safe bg-[#0D0F12]">
      <div className="w-full max-w-3xl mx-auto space-y-2">
        {/* Free-tier usage limit notice */}
        {quotaReached && (
          <div className="px-3.5 py-2.5 rounded-xl bg-amber-950/35 border border-amber-400/25 text-xs text-amber-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="leading-snug">{t.quotaNotice}</span>
            </div>
            <button
              type="button"
              onClick={onClearQuotaNotice}
              aria-label="Dismiss quota notice"
              className="p-1 text-amber-300 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Explicit User-Approved Memory Suggestion Bar */}
        {pendingMemory && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#151A24] border border-sky-400/30 flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Bookmark className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-[#9BA6B8] whitespace-nowrap shrink-0">
                {t.memoryApprovalTitle}
              </span>
              <input
                type="text"
                value={memoryDraft}
                onChange={(e) => setMemoryDraft(e.target.value)}
                className="flex-1 min-w-0 bg-[#0E1117] border border-white/[0.08] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-sky-400/50"
              />
            </div>
            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={onDismissMemory}
                className="px-2.5 h-8 rounded-lg text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] font-medium transition-colors whitespace-nowrap"
              >
                {t.memoryDismiss}
              </button>
              <button
                type="button"
                onClick={() => onApproveMemory(memoryDraft)}
                className="px-3 h-8 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#071018] font-semibold transition-colors whitespace-nowrap"
              >
                {t.memoryApprove}
              </button>
            </div>
          </div>
        )}

        {/* Voice / Mic Error Notice */}
        {voiceError && (
          <div className="px-3.5 py-2.5 rounded-xl bg-rose-950/40 border border-rose-500/25 text-xs text-rose-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="leading-snug">{voiceError}</span>
            </div>
            <button
              type="button"
              onClick={onClearVoiceError}
              aria-label="Dismiss error"
              className="p-1 text-rose-300 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isRecording ? (
          /* Active Voice Recording Bar with Live Speech-to-Text Preview */
          <div className="rounded-2xl bg-[#151922] border border-sky-400/45 overflow-hidden">
            {liveTranscript && (
              <div className="px-4 pt-3 pb-2 border-b border-white/[0.06] text-sm text-[#F1F5FA] leading-relaxed">
                {liveTranscript}
              </div>
            )}

            <div className="min-h-[60px] px-2.5 py-2 flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onCancelRecording}
                aria-label={t.cancel}
                title={t.cancel}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#9AA3B3] hover:text-white hover:bg-white/[0.07] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Quick spoken language switch (EN / বাংলা / हिन्दी) */}
              <div className="flex items-center p-0.5 rounded-lg bg-[#0E1117] border border-white/[0.08] shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeSpeechLocale("en-US")}
                  className={`px-1.5 sm:px-2 h-7 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    speechLocale === "en-US"
                      ? "bg-[#242C39] text-white"
                      : "text-[#8E97A6] hover:text-white"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSpeechLocale("bn-BD")}
                  className={`px-1.5 sm:px-2 h-7 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    speechLocale === "bn-BD"
                      ? "bg-[#242C39] text-white"
                      : "text-[#8E97A6] hover:text-white"
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSpeechLocale("hi-IN")}
                  className={`px-1.5 sm:px-2 h-7 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    speechLocale === "hi-IN"
                      ? "bg-[#242C39] text-white"
                      : "text-[#8E97A6] hover:text-white"
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <div className="flex-1 min-w-0 flex items-center gap-2 px-1">
                <div
                  className="flex-1 flex items-center justify-center gap-[3px] h-7 overflow-hidden"
                  aria-hidden="true"
                >
                  {recordingLevels.map((level, idx) => (
                    <span
                      key={idx}
                      className="w-[3px] rounded-full bg-sky-400 transition-transform duration-75 origin-center"
                      style={{
                        height: "24px",
                        transform: `scaleY(${Math.max(0.16, level)})`,
                      }}
                    />
                  ))}
                </div>

                <span className="text-xs font-mono tabular-nums text-[#9AA3B3] shrink-0">
                  {formatDuration(recordingDurationSec)}
                </span>
              </div>

              <button
                type="button"
                onClick={onStopAndInsertRecording}
                aria-label={t.insertVoiceText}
                title={t.insertVoiceText}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#202632] hover:bg-[#2A3343] border border-white/[0.1] text-[#E6ECF5] flex items-center justify-center transition-colors active:scale-95 shrink-0"
              >
                <Check className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onStopAndSendRecording}
                aria-label={t.send}
                title={t.send}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-sky-500 hover:bg-sky-400 text-[#071018] flex items-center justify-center transition-colors active:scale-95 shrink-0"
              >
                <ArrowUp className="w-5 h-5 stroke-[2.3]" />
              </button>
            </div>
          </div>
        ) : (
          /* Standard Text + Prominent Microphone Composer */
          <div className="rounded-2xl bg-[#151921] border border-white/[0.09] focus-within:border-sky-400/45 transition-colors px-2.5 py-2 flex items-end gap-1.5 sm:gap-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              disabled={isTranscribing}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isTranscribing ? t.transcribing : t.inputPlaceholder
              }
              className="flex-1 min-w-0 max-h-[148px] bg-transparent resize-none px-2.5 py-2.5 text-[15px] leading-snug text-white placeholder-[#7C8698] focus:outline-none disabled:opacity-60"
            />

            <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
              {!value.trim() && !isStreaming && !isTranscribing && (
                <button
                  type="button"
                  onClick={onOpenVoiceMode}
                  aria-label={t.handsFreeVoice}
                  title={t.handsFreeVoice}
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <AudioLines className="w-5 h-5" />
                </button>
              )}

              <button
                type="button"
                disabled={isStreaming || isTranscribing}
                onClick={onStartRecording}
                aria-label={t.startVoiceInput}
                title={t.startVoiceInput}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#202632] hover:bg-[#283040] border border-white/[0.09] text-sky-400 hover:text-sky-300 disabled:opacity-40 flex items-center justify-center transition-colors active:scale-95"
              >
                {isTranscribing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>

              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStopStreaming}
                  aria-label={t.stop}
                  title={t.stop}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white hover:bg-[#E2E8F0] text-[#0D0F12] flex items-center justify-center transition-colors active:scale-95"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSend}
                  disabled={!canSend}
                  aria-label={t.send}
                  title={t.send}
                  className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors active:scale-95 ${
                    canSend
                      ? "bg-sky-500 hover:bg-sky-400 text-[#071018]"
                      : "bg-white/[0.06] text-[#5B6475] cursor-not-allowed"
                  }`}
                >
                  <ArrowUp className="w-5 h-5 stroke-[2.3]" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
