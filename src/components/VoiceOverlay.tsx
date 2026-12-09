import { AlertCircle, Loader2, Mic, Square, Volume2, X } from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import type { AssistantLanguage } from "../types/chat";
import { FridayLogo } from "./FridayLogo";

interface VoiceOverlayProps {
  open: boolean;
  t: TranslationDictionary;
  responseLanguage: AssistantLanguage;
  isRecording: boolean;
  isTranscribing: boolean;
  isStreaming: boolean;
  isSpeaking: boolean;
  isLoadingAudio: boolean;
  averageLevel: number;
  liveTranscript: string;
  lastTranscript: string;
  lastReply: string;
  continuousVoice: boolean;
  error: string | null;
  onToggleRecord: () => void;
  onStopSpeaking: () => void;
  onToggleContinuousVoice: () => void;
  onChangeResponseLanguage: (lang: AssistantLanguage) => void;
  onClose: () => void;
}

export function VoiceOverlay({
  open,
  t,
  responseLanguage,
  isRecording,
  isTranscribing,
  isStreaming,
  isSpeaking,
  isLoadingAudio,
  averageLevel,
  liveTranscript,
  lastTranscript,
  lastReply,
  continuousVoice,
  error,
  onToggleRecord,
  onStopSpeaking,
  onToggleContinuousVoice,
  onChangeResponseLanguage,
  onClose,
}: VoiceOverlayProps) {
  if (!open) return null;

  const isBusy = isTranscribing || isStreaming || isLoadingAudio;

  let statusLabel = t.tapToSpeak;
  if (isRecording) statusLabel = t.tapToStop;
  else if (isTranscribing) statusLabel = t.transcribing;
  else if (isStreaming) statusLabel = t.thinking;
  else if (isLoadingAudio) statusLabel = t.loadingAudio;
  else if (isSpeaking) statusLabel = t.speaking;

  const orbScale = isRecording
    ? 1 + Math.min(0.28, averageLevel * 0.45)
    : isSpeaking
      ? 1.08
      : 1;

  const langOptions: Array<{ id: AssistantLanguage; label: string }> = [
    { id: "auto", label: t.langAuto },
    { id: "en", label: t.langEnglish },
    { id: "bn", label: t.langBengali },
    { id: "hi", label: t.langHindi },
  ];

  const displayedTranscript = isRecording && liveTranscript ? liveTranscript : lastTranscript;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0D11]/95 backdrop-blur-xl flex flex-col justify-between p-5 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={t.voiceModeTitle}
    >
      {/* Top Bar */}
      <div className="max-w-xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <FridayLogo size={28} />
          <span className="text-sm font-semibold text-white">
            {t.voiceModeTitle}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeVoiceMode}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#CBD3DF] hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Reactive Acoustic Core + Transcript */}
      <div className="max-w-xl w-full mx-auto flex-1 flex flex-col items-center justify-center gap-8 py-6">
        <div className="relative w-44 h-44 flex items-center justify-center">
          <div
            className={`absolute inset-0 rounded-full border transition-transform duration-100 ${
              isRecording
                ? "border-sky-400/50 bg-sky-500/10"
                : isSpeaking
                  ? "border-sky-300/40 bg-sky-400/10"
                  : "border-white/[0.09] bg-white/[0.02]"
            }`}
            style={{ transform: `scale(${orbScale})` }}
          />
          <div
            className={`absolute inset-5 rounded-full border transition-transform duration-150 ${
              isRecording
                ? "border-sky-400/70 bg-sky-500/15"
                : isSpeaking
                  ? "border-sky-300/60 bg-sky-500/10"
                  : "border-white/[0.12] bg-[#141821]"
            }`}
            style={{
              transform: `scale(${isRecording ? 1 + averageLevel * 0.22 : 1})`,
            }}
          />
          <div className="relative z-10 w-20 h-20 rounded-full bg-[#171C26] border border-white/[0.14] flex items-center justify-center text-sky-400">
            {isBusy ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : isSpeaking ? (
              <Volume2 className="w-8 h-8" />
            ) : (
              <Mic className="w-8 h-8" />
            )}
          </div>
        </div>

        <div className="text-center space-y-3 max-w-md w-full px-2">
          <p className="text-sm font-medium text-sky-300">{statusLabel}</p>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/25 text-xs text-rose-200 flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {displayedTranscript && (
            <p className="text-sm text-[#9AA4B5] line-clamp-3">
              “{displayedTranscript}”
            </p>
          )}

          {lastReply && !isRecording && (
            <p className="text-[15px] text-[#EEF2F7] leading-relaxed line-clamp-4">
              {lastReply}
            </p>
          )}

          {!displayedTranscript && !lastReply && !error && (
            <p className="text-sm text-[#7E8899]">{t.voiceModeHint}</p>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="max-w-xl w-full mx-auto flex flex-col items-center gap-4 pb-safe">
        {/* Language selector (Auto / English / বাংলা / हिन्दी) */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#151922] border border-white/[0.08]">
          {langOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeResponseLanguage(opt.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                responseLanguage === opt.id
                  ? "bg-[#252D3B] text-white"
                  : "text-[#8E97A6] hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Two-way auto-listen toggle */}
        <label className="flex items-center gap-2 text-xs text-[#9AA4B5] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={continuousVoice}
            onChange={onToggleContinuousVoice}
            className="h-3.5 w-3.5 accent-sky-400 rounded cursor-pointer"
          />
          <span>{t.continuousVoiceLabel}</span>
        </label>

        {/* Primary Tactile Action Button */}
        <div className="flex items-center gap-4">
          {isSpeaking && (
            <button
              type="button"
              onClick={onStopSpeaking}
              aria-label={t.stopAudio}
              className="min-h-[56px] px-5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-white flex items-center gap-2 transition-colors"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>{t.stopAudio}</span>
            </button>
          )}

          <button
            type="button"
            disabled={isBusy}
            onClick={onToggleRecord}
            aria-label={isRecording ? t.stop : t.startVoiceInput}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 ${
              isRecording
                ? "bg-rose-500 hover:bg-rose-400 text-white"
                : "bg-sky-500 hover:bg-sky-400 text-[#071018]"
            }`}
          >
            {isRecording ? (
              <Square className="w-6 h-6 fill-current" />
            ) : (
              <Mic className="w-7 h-7" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
