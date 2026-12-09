import { ArrowUpRight, Mic } from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import { FridayLogo } from "./FridayLogo";

interface EmptyStateProps {
  t: TranslationDictionary;
  onSelectPrompt: (prompt: string) => void;
  onOpenVoiceMode: () => void;
}

export function EmptyState({
  t,
  onSelectPrompt,
  onOpenVoiceMode,
}: EmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 overflow-y-auto">
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
        <FridayLogo size={48} className="mb-5" />

        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-white text-center text-balance">
          {t.welcomeHeading}
        </h1>

        <p className="mt-2.5 text-sm sm:text-[15px] text-[#8E97A6] text-center max-w-md leading-relaxed">
          {t.welcomeSubtitle}
        </p>

        {/* Primary Voice CTA for Android assistant feel */}
        <button
          type="button"
          onClick={onOpenVoiceMode}
          className="mt-6 min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#161B23] hover:bg-[#1C232E] border border-white/[0.1] text-sm font-medium text-[#E8EEF7] flex items-center gap-2.5 transition-colors active:scale-[0.98]"
        >
          <span className="w-7 h-7 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </span>
          <span>{t.handsFreeVoice}</span>
        </button>

        {/* Starter Prompts Grid */}
        <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          {t.starterPrompts.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelectPrompt(item.prompt)}
              className="group text-left p-4 rounded-2xl bg-[#14171E] hover:bg-[#191E28] border border-white/[0.07] hover:border-white/[0.14] transition-colors flex flex-col justify-between gap-2 min-h-[88px]"
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <span className="text-[14px] font-semibold text-[#F1F5FA] leading-snug">
                  {item.title}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#6B7485] group-hover:text-sky-400 shrink-0 transition-colors" />
              </div>
              <span className="text-xs text-[#8892A4] leading-relaxed">
                {item.subtitle}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
