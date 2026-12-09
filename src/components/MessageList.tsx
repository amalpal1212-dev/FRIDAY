import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import type { AppLaunchAction, ChatMessage } from "../types/chat";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: ChatMessage[];
  t: TranslationDictionary;
  isStreaming: boolean;
  speakingMessageId: string | null;
  isSpeaking: boolean;
  isLoadingAudio: boolean;
  onToggleSpeak: (message: ChatMessage) => void;
  onRegenerate: () => void;
  onApproveAppAction: (messageId: string, action: AppLaunchAction) => void;
  onCancelAppAction: (messageId: string, action: AppLaunchAction) => void;
  onOpenAppLauncher: () => void;
}

export function MessageList({
  messages,
  t,
  isStreaming,
  speakingMessageId,
  isSpeaking,
  isLoadingAudio,
  onToggleSpeak,
  onRegenerate,
  onApproveAppAction,
  onCancelAppAction,
  onOpenAppLauncher,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const pinnedToBottomRef = useRef(true);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  useEffect(() => {
    if (pinnedToBottomRef.current) {
      scrollToBottom("auto");
    }
  }, [messages, isStreaming]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isNearBottom = distanceFromBottom < 90;
    pinnedToBottomRef.current = isNearBottom;
    setShowScrollDown(!isNearBottom);
  };

  let lastAssistantIndex = -1;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "assistant") {
      lastAssistantIndex = i;
      break;
    }
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-5 sm:py-7"
      >
        <div className="w-full max-w-3xl mx-auto space-y-6 pb-4">
          {messages.map((message, index) => {
            const isLastAssistant = index === lastAssistantIndex;
            const isStreamingThis = isStreaming && isLastAssistant;
            const isActiveAudio = speakingMessageId === message.id;

            return (
              <MessageBubble
                key={message.id}
                message={message}
                t={t}
                isLastAssistant={isLastAssistant}
                isStreamingThis={isStreamingThis}
                isSpeakingThis={isActiveAudio && isSpeaking}
                isLoadingAudioThis={isActiveAudio && isLoadingAudio}
                onToggleSpeak={() => onToggleSpeak(message)}
                onRegenerate={onRegenerate}
                onApproveAppAction={onApproveAppAction}
                onCancelAppAction={onCancelAppAction}
                onOpenAppLauncher={onOpenAppLauncher}
              />
            );
          })}
        </div>
      </div>

      {showScrollDown && (
        <button
          type="button"
          onClick={() => {
            pinnedToBottomRef.current = true;
            scrollToBottom("smooth");
          }}
          aria-label="Scroll to latest message"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 min-h-[40px] min-w-[40px] rounded-full bg-[#191E28] hover:bg-[#222938] border border-white/[0.12] text-[#E2E7F0] shadow-lg flex items-center justify-center transition-colors"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
