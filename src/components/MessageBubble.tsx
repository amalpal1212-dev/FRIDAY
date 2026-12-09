import { useState } from "react";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Grid2x2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import { isSafeWebUrl } from "../services/androidLauncher";
import type { AppLaunchAction, ChatMessage } from "../types/chat";
import { FridayLogo } from "./FridayLogo";

interface MessageBubbleProps {
  message: ChatMessage;
  t: TranslationDictionary;
  isLastAssistant: boolean;
  isStreamingThis: boolean;
  isSpeakingThis: boolean;
  isLoadingAudioThis: boolean;
  onToggleSpeak: () => void;
  onRegenerate: () => void;
  onApproveAppAction?: (messageId: string, action: AppLaunchAction) => void;
  onCancelAppAction?: (messageId: string, action: AppLaunchAction) => void;
  onOpenAppLauncher?: () => void;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const langMatch = /language-(\w+)/.exec(className || "");
  const codeText = String(children ?? "").replace(/\n$/, "");

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden bg-[#0B0D11] border border-white/[0.08]">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#141820] border-b border-white/[0.06] text-xs text-[#8E97A6]">
        <span className="font-mono">{langMatch ? langMatch[1] : "code"}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="flex items-center gap-1.5 text-[#A1AABB] hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-sky-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono text-[#E2E8F0]">
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

export function MessageBubble({
  message,
  t,
  isLastAssistant,
  isStreamingThis,
  isSpeakingThis,
  isLoadingAudioThis,
  onToggleSpeak,
  onRegenerate,
  onApproveAppAction,
  onCancelAppAction,
  onOpenAppLauncher,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard failures
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%] sm:max-w-[78%] flex flex-col items-end">
          <div className="px-4 py-3 rounded-2xl rounded-br-md bg-[#1C222D] border border-white/[0.08] text-[15px] leading-relaxed text-[#F5F7FA] whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <div className="mt-1.5 px-1 flex items-center gap-1.5 text-[11.5px] text-[#788294] tabular-nums">
            {message.isVoice && (
              <>
                <span>{t.voiceTag}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{formatTime(message.createdAt)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <div className="shrink-0 mt-0.5">
        <FridayLogo size={28} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[13px] font-semibold text-white">
            {t.appName}
          </span>
          <span className="text-[11.5px] text-[#788294] tabular-nums">
            {formatTime(message.createdAt)}
          </span>
        </div>

        {/* Message body */}
        {message.error && !message.content ? (
          <div className="p-3.5 rounded-xl bg-rose-950/35 border border-rose-500/25 text-sm text-rose-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{message.error}</span>
          </div>
        ) : !message.content && isStreamingThis ? (
          <div className="py-2 flex items-center gap-2 text-sm text-[#8E97A6]">
            <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
            <span>{t.thinking}</span>
          </div>
        ) : (
          <div className="friday-prose">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                pre({ children }) {
                  return <>{children}</>;
                },
                code({ className, children, ...props }) {
                  const isBlock =
                    Boolean(className) || String(children ?? "").includes("\n");
                  if (isBlock) {
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>

            {message.error && (
              <div className="mt-3 p-3 rounded-xl bg-rose-950/35 border border-rose-500/25 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{message.error}</span>
              </div>
            )}

            {message.appAction && (
              <div className="mt-3 p-3.5 rounded-xl bg-[#151A23] border border-white/[0.1] space-y-2.5 not-prose">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#0E1218] border border-white/[0.08] flex items-center justify-center shrink-0 mt-0.5">
                      {message.appAction.status === "launched" ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : message.appAction.status === "awaiting-permission" ? (
                        <ShieldCheck className="w-4 h-4 text-sky-400" />
                      ) : message.appAction.status === "cancelled" ? (
                        <XCircle className="w-4 h-4 text-[#8E97A6]" />
                      ) : (
                        <Smartphone className="w-4 h-4 text-amber-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white">
                        {message.appAction.appName}
                      </div>
                      {message.appAction.packageName && (
                        <div className="text-[11px] font-mono text-[#8590A3] truncate">
                          {message.appAction.packageName}
                          {message.appAction.intentAction
                            ? ` · ${message.appAction.intentAction}`
                            : ""}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  {message.appAction.status === "awaiting-permission" &&
                    onApproveAppAction &&
                    onCancelAppAction && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onApproveAppAction(message.id, message.appAction!)
                          }
                          className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#09111A] text-xs font-semibold transition-colors"
                        >
                          {t.allowAndOpen}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onCancelAppAction(message.id, message.appAction!)
                          }
                          className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-[#CDD5E1] text-xs font-medium transition-colors"
                        >
                          {t.cancel}
                        </button>
                      </>
                    )}

                  {message.appAction.status !== "awaiting-permission" &&
                    message.appAction.status !== "cancelled" &&
                    message.appAction.status !== "permission-denied" &&
                    message.appAction.runtime === "android-browser" &&
                    message.appAction.intentUri &&
                    message.appAction.intentUri.startsWith("intent:") && (
                      <a
                        href={message.appAction.intentUri}
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 text-xs font-medium transition-colors"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>{t.openAppNow}</span>
                      </a>
                    )}

                  {message.appAction.status !== "awaiting-permission" &&
                    message.appAction.status !== "cancelled" &&
                    message.appAction.status !== "permission-denied" &&
                    message.appAction.webFallbackUrl &&
                    isSafeWebUrl(message.appAction.webFallbackUrl) && (
                      <a
                        href={message.appAction.webFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-medium transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{t.openWebApp}</span>
                      </a>
                    )}

                  {onOpenAppLauncher &&
                    (message.appAction.status === "not-found" ||
                      message.appAction.status === "not-installed" ||
                      message.appAction.status === "permission-denied" ||
                      message.appAction.status === "needs-android") && (
                      <button
                        type="button"
                        onClick={onOpenAppLauncher}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-[#D7DFEC] text-xs font-medium transition-colors"
                      >
                        <Grid2x2 className="w-3.5 h-3.5 text-sky-400" />
                        <span>{t.openLauncherBtn}</span>
                      </button>
                    )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action controls (visible once message has content or error) */}
        {!isStreamingThis && (message.content || message.error) && (
          <div className="mt-2.5 flex items-center flex-wrap gap-1 -ml-2">
            {message.content && (
              <>
                <button
                  type="button"
                  onClick={onToggleSpeak}
                  className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors ${
                    isSpeakingThis || isLoadingAudioThis
                      ? "bg-sky-500/15 text-sky-300"
                      : "text-[#8E97A6] hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {isLoadingAudioThis ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{t.loadingAudio}</span>
                    </>
                  ) : isSpeakingThis ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>{t.stopAudio}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.listen}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium text-[#8E97A6] hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-sky-400" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </>
            )}

            {isLastAssistant && (
              <button
                type="button"
                onClick={onRegenerate}
                className="min-h-[36px] px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-medium text-[#8E97A6] hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.regenerate}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
