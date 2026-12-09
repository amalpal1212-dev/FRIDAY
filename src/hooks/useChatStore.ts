import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiQuotaError, streamChatResponse } from "../services/api";
import {
  detectMemoryCandidate,
  loadMemories,
  loadSessions,
  loadSettings,
  saveMemories,
  saveSessions,
  saveSettings,
} from "../services/storage";
import type {
  AppLaunchAction,
  AppSettings,
  ChatMessage,
  ChatSession,
  MemoryItem,
} from "../types/chat";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function deriveChatTitle(firstPrompt: string): string {
  const cleaned = firstPrompt.replace(/\s+/g, " ").trim();
  if (!cleaned) return "New conversation";
  return cleaned.length > 44 ? `${cleaned.slice(0, 44)}…` : cleaned;
}

export interface SendMessageResult {
  assistantMessageId: string;
  assistantText: string;
  sessionId: string;
  error?: string;
  quotaExceeded?: boolean;
}

export function useChatStore() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const existing = loadSessions();
    return existing[0]?.id ?? null;
  });
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [memories, setMemories] = useState<MemoryItem[]>(() => loadMemories());
  const [pendingMemory, setPendingMemory] = useState<string | null>(null);
  const [quotaReached, setQuotaReached] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const sessionsRef = useRef<ChatSession[]>(sessions);
  sessionsRef.current = sessions;
  const memoriesRef = useRef<MemoryItem[]>(memories);
  memoriesRef.current = memories;

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveMemories(memories);
  }, [memories]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const addMemory = useCallback((content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setMemories((prev) => {
      if (prev.some((m) => m.content.trim().toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      const next: MemoryItem = {
        id: createId(),
        content: trimmed.slice(0, 240),
        createdAt: Date.now(),
        enabled: true,
      };
      return [next, ...prev];
    });
  }, []);

  const toggleMemory = useCallback((id: string) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m))
    );
  }, []);

  const deleteMemory = useCallback((id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const approvePendingMemory = useCallback(
    (editedContent?: string) => {
      const value = (editedContent ?? pendingMemory ?? "").trim();
      if (value) {
        addMemory(value);
      }
      setPendingMemory(null);
    },
    [addMemory, pendingMemory]
  );

  const dismissPendingMemory = useCallback(() => {
    setPendingMemory(null);
  }, []);

  const clearQuotaNotice = useCallback(() => {
    setQuotaReached(false);
  }, []);

  const createNewChat = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsStreaming(false);
    }
    setActiveSessionId(null);
  }, []);

  const selectChat = useCallback((id: string) => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsStreaming(false);
    }
    setActiveSessionId(id);
  }, []);

  const deleteChat = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setActiveSessionId((curr) => (curr === id ? null : curr));
  }, []);

  const renameChat = useCallback((id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: trimmed } : s))
    );
  }, []);

  const clearAllChats = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsStreaming(false);
    }
    setSessions([]);
    setActiveSessionId(null);
  }, []);

  const stopStreaming = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const recordLocalInteraction = useCallback(
    (input: {
      userText: string;
      assistantText: string;
      isVoice?: boolean;
      appAction?: AppLaunchAction;
    }): SendMessageResult => {
      const now = Date.now();
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: input.userText.trim(),
        createdAt: now,
        isVoice: Boolean(input.isVoice),
      };
      const assistantMessageId = createId();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: "assistant",
        content: input.assistantText,
        createdAt: now + 1,
        appAction: input.appAction,
      };

      const existingSession = activeSessionId
        ? sessionsRef.current.find((s) => s.id === activeSessionId)
        : undefined;

      let targetSessionId: string;
      if (existingSession) {
        targetSessionId = existingSession.id;
        setSessions((prev) =>
          prev
            .map((session) =>
              session.id === existingSession.id
                ? {
                    ...session,
                    updatedAt: now,
                    title:
                      session.messages.length === 0
                        ? deriveChatTitle(input.userText)
                        : session.title,
                    messages: [
                      ...session.messages,
                      userMessage,
                      assistantMessage,
                    ],
                  }
                : session
            )
            .sort((a, b) => b.updatedAt - a.updatedAt)
        );
      } else {
        targetSessionId = createId();
        const newSession: ChatSession = {
          id: targetSessionId,
          title: deriveChatTitle(input.userText),
          createdAt: now,
          updatedAt: now,
          messages: [userMessage, assistantMessage],
        };
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(targetSessionId);
      }

      return {
        assistantMessageId,
        assistantText: input.assistantText,
        sessionId: targetSessionId,
      };
    },
    [activeSessionId]
  );

  const updateMessageAppAction = useCallback(
    (
      messageId: string,
      patch: { content?: string; appAction?: AppLaunchAction }
    ) => {
      setSessions((prev) =>
        prev.map((session) => ({
          ...session,
          messages: session.messages.map((msg) =>
            msg.id === messageId
              ? {
                  ...msg,
                  content: patch.content ?? msg.content,
                  appAction: patch.appAction ?? msg.appAction,
                }
              : msg
          ),
        }))
      );
    },
    []
  );

  const sendMessage = useCallback(
    async (
      rawText: string,
      options?: { isVoice?: boolean; voiceMode?: boolean }
    ): Promise<SendMessageResult | null> => {
      const content = rawText.trim();
      if (!content || isStreaming) return null;

      // Detect personal preferences/instructions for explicit user approval (never auto-saved)
      const candidate = detectMemoryCandidate(content, memoriesRef.current);
      if (candidate) {
        setPendingMemory(candidate);
      }

      const now = Date.now();
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content,
        createdAt: now,
        isVoice: Boolean(options?.isVoice),
      };

      const assistantMessageId = createId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        createdAt: now + 1,
      };

      let targetSessionId: string;
      let conversationHistory: Array<{ role: "user" | "assistant"; content: string }> =
        [];

      const existingSession = activeSessionId
        ? sessionsRef.current.find((s) => s.id === activeSessionId)
        : undefined;

      if (existingSession) {
        targetSessionId = existingSession.id;
        conversationHistory = [
          ...existingSession.messages
            .filter((m) => !m.error && m.content.trim().length > 0)
            .map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content },
        ];

        setSessions((prev) => {
          const updated = prev.map((session) =>
            session.id === existingSession.id
              ? {
                  ...session,
                  updatedAt: now,
                  title:
                    session.messages.length === 0
                      ? deriveChatTitle(content)
                      : session.title,
                  messages: [
                    ...session.messages,
                    userMessage,
                    assistantPlaceholder,
                  ],
                }
              : session
          );
          return updated.sort((a, b) => b.updatedAt - a.updatedAt);
        });
      } else {
        targetSessionId = createId();
        const newSession: ChatSession = {
          id: targetSessionId,
          title: deriveChatTitle(content),
          createdAt: now,
          updatedAt: now,
          messages: [userMessage, assistantPlaceholder],
        };
        conversationHistory = [{ role: "user", content }];
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(targetSessionId);
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);
      setQuotaReached(false);

      const sessionIdSnapshot: string = targetSessionId;
      const enabledMemories = memoriesRef.current
        .filter((m) => m.enabled)
        .map((m) => m.content);
      let accumulated = "";

      try {
        await streamChatResponse({
          messages: conversationHistory,
          language: settings.responseLanguage,
          voiceMode: options?.voiceMode,
          memories: enabledMemories,
          signal: controller.signal,
          onToken: (chunk) => {
            accumulated += chunk;
            const snapshot = accumulated;
            setSessions((prev) =>
              prev.map((session) =>
                session.id === sessionIdSnapshot
                  ? {
                      ...session,
                      updatedAt: Date.now(),
                      messages: session.messages.map((msg) =>
                        msg.id === assistantMessageId
                          ? { ...msg, content: snapshot }
                          : msg
                      ),
                    }
                  : session
              )
            );
          },
        });

        setIsStreaming(false);
        abortRef.current = null;
        return {
          assistantMessageId,
          assistantText: accumulated,
          sessionId: sessionIdSnapshot,
        };
      } catch (err) {
        setIsStreaming(false);
        abortRef.current = null;

        if (err instanceof DOMException && err.name === "AbortError") {
          return {
            assistantMessageId,
            assistantText: accumulated,
            sessionId: sessionIdSnapshot,
          };
        }

        const isQuota = err instanceof ApiQuotaError;
        if (isQuota) {
          setQuotaReached(true);
        }

        const errorMsg =
          err instanceof Error
            ? err.message
            : "Something went wrong while generating a response.";

        setSessions((prev) =>
          prev.map((session) =>
            session.id === sessionIdSnapshot
              ? {
                  ...session,
                  messages: session.messages.map((msg) =>
                    msg.id === assistantMessageId
                      ? { ...msg, content: accumulated, error: errorMsg }
                      : msg
                  ),
                }
              : session
          )
        );
        return {
          assistantMessageId,
          assistantText: accumulated,
          sessionId: sessionIdSnapshot,
          error: errorMsg,
          quotaExceeded: isQuota,
        };
      }
    },
    [activeSessionId, isStreaming, settings.responseLanguage]
  );

  const regenerateLastResponse = useCallback(async (): Promise<SendMessageResult | null> => {
    if (!activeSession || isStreaming) return null;
    const msgs = activeSession.messages;
    if (msgs.length === 0) return null;

    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i -= 1) {
      if (msgs[i].role === "user") {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return null;

    const lastUserMessage = msgs[lastUserIdx];
    const priorMessages = msgs.slice(0, lastUserIdx);

    const sessionId = activeSession.id;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, messages: priorMessages } : s
      )
    );
    sessionsRef.current = sessionsRef.current.map((s) =>
      s.id === sessionId ? { ...s, messages: priorMessages } : s
    );

    return sendMessage(lastUserMessage.content, {
      isVoice: lastUserMessage.isVoice,
    });
  }, [activeSession, isStreaming, sendMessage]);

  return {
    sessions,
    activeSession,
    activeSessionId,
    settings,
    memories,
    pendingMemory,
    quotaReached,
    isStreaming,
    updateSettings,
    addMemory,
    toggleMemory,
    deleteMemory,
    approvePendingMemory,
    dismissPendingMemory,
    clearQuotaNotice,
    createNewChat,
    selectChat,
    deleteChat,
    renameChat,
    clearAllChats,
    sendMessage,
    recordLocalInteraction,
    updateMessageAppAction,
    stopStreaming,
    regenerateLastResponse,
  };
}
