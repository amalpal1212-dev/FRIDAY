import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppLauncherModal } from "./components/AppLauncherModal";
import { BackgroundAssistantModal } from "./components/BackgroundAssistantModal";
import { ChatComposer } from "./components/ChatComposer";
import { EmptyState } from "./components/EmptyState";
import { FloatingAssistantOrb } from "./components/FloatingAssistantOrb";
import { MessageList } from "./components/MessageList";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { VoiceOverlay } from "./components/VoiceOverlay";
import {
  formatLocalizedAppReply,
  useAppLauncher,
} from "./hooks/useAppLauncher";
import { useBackgroundAssistant } from "./hooks/useBackgroundAssistant";
import { useChatStore } from "./hooks/useChatStore";
import { useVoicePlayback } from "./hooks/useVoicePlayback";
import { useVoiceRecorder } from "./hooks/useVoiceRecorder";
import type { SpeechLocale } from "./hooks/useVoiceRecorder";
import { TRANSLATIONS } from "./i18n/translations";
import { ApiQuotaError, transcribeAudio } from "./services/api";
import { parsePhoneControlCommand } from "./services/commandParser";
import type {
  AppLaunchAction,
  AssistantLanguage,
  ChatMessage,
  UiLanguage,
} from "./types/chat";

function resolveSpeechLocale(
  responseLanguage: AssistantLanguage,
  uiLanguage: UiLanguage
): SpeechLocale {
  if (responseLanguage === "bn") return "bn-BD";
  if (responseLanguage === "hi") return "hi-IN";
  if (responseLanguage === "en") return "en-US";
  if (uiLanguage === "bn") return "bn-BD";
  if (uiLanguage === "hi") return "hi-IN";
  return "en-US";
}

function localeToAssistantLang(locale: SpeechLocale): AssistantLanguage {
  if (locale === "bn-BD") return "bn";
  if (locale === "hi-IN") return "hi";
  return "en";
}

export default function App() {
  const {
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
  } = useChatStore();

  const t = TRANSLATIONS[settings.uiLanguage];
  const launcher = useAppLauncher(settings.appControlPermission);

  const [inputText, setInputText] = useState("");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);
  const [appLauncherOpen, setAppLauncherOpen] = useState(false);
  const [backgroundModalOpen, setBackgroundModalOpen] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);
  const [voiceOverlayTranscript, setVoiceOverlayTranscript] = useState("");
  const [voiceOverlayReply, setVoiceOverlayReply] = useState("");
  const [manualSpeechLocale, setManualSpeechLocale] =
    useState<SpeechLocale | null>(null);

  const voiceOverlayOpenRef = useRef(voiceOverlayOpen);
  voiceOverlayOpenRef.current = voiceOverlayOpen;
  const continuousVoiceRef = useRef(settings.continuousVoice);
  continuousVoiceRef.current = settings.continuousVoice;
  const autoListenTimerRef = useRef<number | null>(null);

  const activeSpeechLocale: SpeechLocale =
    manualSpeechLocale ??
    resolveSpeechLocale(settings.responseLanguage, settings.uiLanguage);

  const recorderMessages = useMemo(
    () => ({
      permissionDenied: t.micPermissionDenied,
      unavailable: t.micUnavailable,
    }),
    [t.micPermissionDenied, t.micUnavailable]
  );

  const recorder = useVoiceRecorder(recorderMessages);
  const playback = useVoicePlayback();

  const handleOpenVoiceFromBackground = useCallback(() => {
    setBackgroundModalOpen(false);
    setAppLauncherOpen(false);
    setVoiceOverlayOpen(true);
  }, []);

  const background = useBackgroundAssistant({
    onNativeVoiceTrigger: handleOpenVoiceFromBackground,
  });

  const clearAutoListenTimer = useCallback(() => {
    if (autoListenTimerRef.current !== null) {
      window.clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAutoListenTimer();
  }, [clearAutoListenTimer]);

  const combinedVoiceError = recorder.error || transcribeError;

  const handleChangeUiLanguage = useCallback(
    (lang: UiLanguage) => {
      updateSettings({ uiLanguage: lang });
      setManualSpeechLocale(
        lang === "bn" ? "bn-BD" : lang === "hi" ? "hi-IN" : "en-US"
      );
    },
    [updateSettings]
  );

  const handleChangeSpeechLocale = useCallback(
    async (locale: SpeechLocale) => {
      setManualSpeechLocale(locale);
      if (recorder.isRecording) {
        recorder.cancelRecording();
        await recorder.startRecording(locale);
      }
    },
    [recorder]
  );

  const speakIfNeeded = useCallback(
    async (
      messageId: string,
      replyText: string,
      options?: { isVoice?: boolean; voiceMode?: boolean }
    ) => {
      if (!replyText.trim()) return;
      if (options?.voiceMode) {
        setVoiceOverlayReply(replyText);
      }

      const shouldAutoSpeak =
        Boolean(options?.voiceMode) ||
        settings.autoSpeakAll ||
        (Boolean(options?.isVoice) && settings.autoSpeakVoice);

      if (!shouldAutoSpeak) return;

      const finishedNaturally = await playback.speak(
        messageId,
        replyText,
        settings.responseLanguage,
        settings.voiceName
      );

      if (
        options?.voiceMode &&
        finishedNaturally &&
        voiceOverlayOpenRef.current &&
        continuousVoiceRef.current
      ) {
        const nextLocale = resolveSpeechLocale(
          settings.responseLanguage,
          settings.uiLanguage
        );
        autoListenTimerRef.current = window.setTimeout(() => {
          if (voiceOverlayOpenRef.current && continuousVoiceRef.current) {
            recorder.startRecording(nextLocale);
          }
        }, 450);
      }
    },
    [
      playback,
      recorder,
      settings.autoSpeakAll,
      settings.autoSpeakVoice,
      settings.responseLanguage,
      settings.uiLanguage,
      settings.voiceName,
    ]
  );

  const handleDispatchPrompt = useCallback(
    async (
      text: string,
      options?: { isVoice?: boolean; voiceMode?: boolean }
    ) => {
      clearAutoListenTimer();
      playback.unlockAudio();
      playback.stop();
      setTranscribeError(null);

      // Intercept Bengali/English/Hindi Android app-launching & background commands before calling AI
      const command = parsePhoneControlCommand(text, launcher.apps);
      if (command) {
        if (command.kind === "background-toggle") {
          const toggleRes = await background.setEnabled(command.enable);
          let replyText: string;
          if (!toggleRes.ok) {
            setBackgroundModalOpen(true);
            replyText =
              command.language === "bn"
                ? "ব্যাকগ্রাউন্ড অ্যাসিস্ট্যান্ট চালু করার আগে অ্যান্ড্রয়েড ওভারলে অনুমতি প্রয়োজন। আমি ব্যাকগ্রাউন্ড কন্ট্রোল খুলে দিয়েছি।"
                : command.language === "hi"
                  ? "बैकग्राउंड असिस्टेंट चालू करने से पहले एंड्रॉइड ओवरले अनुमति आवश्यक है। मैंने बैकग्राउंड कंट्रोल खोल दिया है।"
                  : "Overlay permission is required before starting the Background Assistant. I opened Background Controls so you can grant it.";
          } else if (command.enable) {
            replyText =
              command.language === "bn"
                ? "FRIDAY ব্যাকগ্রাউন্ড অ্যাসিস্ট্যান্ট চালু করা হয়েছে এবং ডান পাশে ড্র্যাগযোগ্য ফ্লোটিং বাটন সক্রিয় রয়েছে।"
                : command.language === "hi"
                  ? "FRIDAY बैकग्राउंड असिस्टेंट चालू कर दिया गया है और दाईं ओर ड्रैग करने योग्य फ़्लोटिंग बटन सक्रिय है।"
                  : "FRIDAY Background Assistant is now ON. The draggable floating FRIDAY button is active on the right side of your screen.";
          } else {
            replyText =
              command.language === "bn"
                ? "FRIDAY ব্যাকগ্রাউন্ড অ্যাসিস্ট্যান্ট এবং ফ্লোটিং বাটন বন্ধ করা হয়েছে।"
                : command.language === "hi"
                  ? "FRIDAY बैकग्राउंड असिस्टेंट और फ़्लोटिंग बटन बंद कर दिया गया है।"
                  : "FRIDAY Background Assistant service and floating button have been turned OFF.";
          }
          const recorded = recordLocalInteraction({
            userText: text,
            assistantText: replyText,
            isVoice: options?.isVoice,
          });
          await speakIfNeeded(recorded.assistantMessageId, replyText, options);
          return;
        }

        if (command.kind === "open-launcher") {
          setAppLauncherOpen(true);
          if (options?.voiceMode) {
            setVoiceOverlayOpen(false);
          }
          const replyText =
            command.language === "bn"
              ? "অ্যাপ লঞ্চার খোলা হয়েছে। এখান থেকে আপনার ইনস্টল করা অ্যান্ড্রয়েড অ্যাপগুলো চালু করতে পারবেন।"
              : command.language === "hi"
                ? "ऐप लॉन्चर खोल दिया गया है। यहाँ से आप अपने इंस्टॉल किए गए एंड्रॉइड ऐप्स खोल सकते हैं।"
                : "Opened the Android App Launcher so you can view and launch your installed apps.";
          const recorded = recordLocalInteraction({
            userText: text,
            assistantText: replyText,
            isVoice: options?.isVoice,
          });
          await speakIfNeeded(recorded.assistantMessageId, replyText, options);
          return;
        }

        const matchedApp = command.matchedApp;
        if (!matchedApp) {
          const replyText = formatLocalizedAppReply(
            command.language,
            "not-found",
            command.requestedName
          );
          const recorded = recordLocalInteraction({
            userText: text,
            assistantText: replyText,
            isVoice: options?.isVoice,
            appAction: {
              appName: command.requestedName,
              status: "not-found",
              runtime: launcher.runtime,
            },
          });
          await speakIfNeeded(recorded.assistantMessageId, replyText, options);
          return;
        }

        const displayName =
          command.language === "bn"
            ? matchedApp.bengaliName
            : command.language === "hi"
              ? matchedApp.hindiName
              : matchedApp.name;

        const isAllowed = launcher.isAppAllowed(matchedApp.id);

        if (settings.appControlPermission === "denied" || !isAllowed) {
          const replyText = formatLocalizedAppReply(
            command.language,
            "permission-denied",
            displayName
          );
          const recorded = recordLocalInteraction({
            userText: text,
            assistantText: replyText,
            isVoice: options?.isVoice,
            appAction: launcher.createPendingAction(
              matchedApp,
              "permission-denied"
            ),
          });
          await speakIfNeeded(recorded.assistantMessageId, replyText, options);
          return;
        }

        if (settings.appControlPermission === "ask") {
          if (options?.voiceMode) {
            setVoiceOverlayOpen(false);
          }
          const replyText = formatLocalizedAppReply(
            command.language,
            "awaiting-permission",
            displayName
          );
          const recorded = recordLocalInteraction({
            userText: text,
            assistantText: replyText,
            isVoice: options?.isVoice,
            appAction: launcher.createPendingAction(
              matchedApp,
              "awaiting-permission"
            ),
          });
          await speakIfNeeded(recorded.assistantMessageId, replyText, {
            isVoice: options?.isVoice,
            voiceMode: false,
          });
          return;
        }

        // Permission already granted by user
        const execResult = await launcher.launchApp(matchedApp, {
          userConfirmed: true,
        });
        const mappedStatus =
          execResult.status === "invalid-intent"
            ? "not-installed"
            : execResult.status;
        const replyText = formatLocalizedAppReply(
          command.language,
          mappedStatus,
          displayName,
          execResult.detail
        );
        const recorded = recordLocalInteraction({
          userText: text,
          assistantText: replyText,
          isVoice: options?.isVoice,
          appAction: {
            appId: matchedApp.id,
            appName: matchedApp.name,
            packageName: matchedApp.packageName,
            intentAction: matchedApp.intentAction,
            intentUri: execResult.intentUri,
            webFallbackUrl: matchedApp.webFallbackUrl,
            status: mappedStatus,
            runtime: execResult.runtime,
            detail: execResult.detail,
          },
        });
        await speakIfNeeded(recorded.assistantMessageId, replyText, options);
        return;
      }

      const result = await sendMessage(text, options);
      if (!result) return;

      if (result.error) {
        if (options?.voiceMode) {
          setTranscribeError(result.error);
        }
        return;
      }

      await speakIfNeeded(
        result.assistantMessageId,
        result.assistantText,
        options
      );
    },
    [
      background,
      clearAutoListenTimer,
      launcher,
      playback,
      recordLocalInteraction,
      sendMessage,
      settings.appControlPermission,
      speakIfNeeded,
    ]
  );

  const handleApproveAppAction = useCallback(
    async (messageId: string, action: AppLaunchAction) => {
      const app = launcher.getAppById(action.appId);
      if (!app) {
        setAppLauncherOpen(true);
        return;
      }
      const lang = settings.uiLanguage;
      const displayName =
        lang === "bn"
          ? app.bengaliName
          : lang === "hi"
            ? app.hindiName
            : app.name;

      const execResult = await launcher.launchApp(app, {
        userConfirmed: true,
      });
      const mappedStatus =
        execResult.status === "invalid-intent"
          ? "not-installed"
          : execResult.status;

      const updatedText = formatLocalizedAppReply(
        lang,
        mappedStatus,
        displayName,
        execResult.detail
      );

      updateMessageAppAction(messageId, {
        content: updatedText,
        appAction: {
          ...action,
          status: mappedStatus,
          intentUri: execResult.intentUri || action.intentUri,
          runtime: execResult.runtime,
          detail: execResult.detail,
        },
      });
    },
    [launcher, settings.uiLanguage, updateMessageAppAction]
  );

  const handleCancelAppAction = useCallback(
    (messageId: string, action: AppLaunchAction) => {
      const updatedText = formatLocalizedAppReply(
        settings.uiLanguage,
        "cancelled",
        action.appName
      );
      updateMessageAppAction(messageId, {
        content: updatedText,
        appAction: {
          ...action,
          status: "cancelled",
        },
      });
    },
    [settings.uiLanguage, updateMessageAppAction]
  );

  const handleSendText = useCallback(async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    playback.unlockAudio();
    setInputText("");
    await handleDispatchPrompt(trimmed, { isVoice: false });
  }, [handleDispatchPrompt, inputText, playback]);

  const handleStartInlineRecording = useCallback(async () => {
    clearAutoListenTimer();
    playback.unlockAudio();
    playback.stop();
    setTranscribeError(null);
    recorder.clearError();
    await recorder.startRecording(activeSpeechLocale);
  }, [activeSpeechLocale, clearAutoListenTimer, playback, recorder]);

  const resolveFinalTranscript = useCallback(
    async (fallbackLanguage: AssistantLanguage): Promise<string | null> => {
      const { transcript, audioBlob } = await recorder.stopRecording();
      const liveText = transcript.trim();
      if (liveText) {
        return liveText;
      }

      if (!audioBlob || audioBlob.size < 400) {
        setTranscribeError(t.noSpeechDetected);
        return null;
      }

      setIsTranscribing(true);
      setTranscribeError(null);
      try {
        const serverTranscript = await transcribeAudio(
          audioBlob,
          fallbackLanguage
        );
        setIsTranscribing(false);

        if (!serverTranscript) {
          setTranscribeError(t.noSpeechDetected);
          return null;
        }
        return serverTranscript;
      } catch (err) {
        setIsTranscribing(false);
        if (err instanceof ApiQuotaError) {
          setTranscribeError(t.quotaNotice);
          return null;
        }
        setTranscribeError(
          err instanceof Error ? err.message : t.noSpeechDetected
        );
        return null;
      }
    },
    [recorder, t.noSpeechDetected, t.quotaNotice]
  );

  const handleStopAndInsertToChatBox = useCallback(async () => {
    const langHint = localeToAssistantLang(activeSpeechLocale);
    const recognized = await resolveFinalTranscript(langHint);
    if (!recognized) return;

    setInputText((prev) =>
      prev.trim() ? `${prev.trim()} ${recognized}` : recognized
    );
  }, [activeSpeechLocale, resolveFinalTranscript]);

  const handleStopAndSendAudio = useCallback(
    async (voiceMode: boolean) => {
      clearAutoListenTimer();
      playback.unlockAudio();
      const langHint: AssistantLanguage = voiceMode
        ? settings.responseLanguage
        : localeToAssistantLang(activeSpeechLocale);

      const recognized = await resolveFinalTranscript(langHint);
      if (!recognized) return;

      if (voiceMode) {
        setVoiceOverlayTranscript(recognized);
        setVoiceOverlayReply("");
      }

      await handleDispatchPrompt(recognized, {
        isVoice: true,
        voiceMode,
      });
    },
    [
      activeSpeechLocale,
      clearAutoListenTimer,
      handleDispatchPrompt,
      playback,
      resolveFinalTranscript,
      settings.responseLanguage,
    ]
  );

  const handleToggleVoiceOverlayRecord = useCallback(async () => {
    clearAutoListenTimer();
    playback.unlockAudio();
    if (recorder.isRecording) {
      await handleStopAndSendAudio(true);
      return;
    }
    playback.stop();
    setTranscribeError(null);
    recorder.clearError();
    const locale = resolveSpeechLocale(
      settings.responseLanguage,
      settings.uiLanguage
    );
    await recorder.startRecording(locale);
  }, [
    clearAutoListenTimer,
    handleStopAndSendAudio,
    playback,
    recorder,
    settings.responseLanguage,
    settings.uiLanguage,
  ]);

  const handleOpenVoiceMode = useCallback(() => {
    clearAutoListenTimer();
    playback.unlockAudio();
    playback.stop();
    setTranscribeError(null);
    recorder.clearError();
    setVoiceOverlayTranscript("");
    setVoiceOverlayReply("");
    setVoiceOverlayOpen(true);
  }, [clearAutoListenTimer, playback, recorder]);

  const handleCloseVoiceMode = useCallback(() => {
    clearAutoListenTimer();
    if (recorder.isRecording) {
      recorder.cancelRecording();
    }
    playback.stop();
    setVoiceOverlayOpen(false);
  }, [clearAutoListenTimer, playback, recorder]);

  const handleToggleMessageSpeak = useCallback(
    (message: ChatMessage) => {
      playback.toggleSpeak(
        message.id,
        message.content,
        settings.responseLanguage,
        settings.voiceName
      );
    },
    [playback, settings.responseLanguage, settings.voiceName]
  );

  const handleRegenerate = useCallback(async () => {
    playback.stop();
    const result = await regenerateLastResponse();
    if (result && result.assistantText.trim() && settings.autoSpeakAll) {
      await playback.speak(
        result.assistantMessageId,
        result.assistantText,
        settings.responseLanguage,
        settings.voiceName
      );
    }
  }, [
    playback,
    regenerateLastResponse,
    settings.autoSpeakAll,
    settings.responseLanguage,
    settings.voiceName,
  ]);

  const handleNewChat = useCallback(() => {
    clearAutoListenTimer();
    playback.stop();
    createNewChat();
  }, [clearAutoListenTimer, createNewChat, playback]);

  const handleSelectChat = useCallback(
    (id: string) => {
      clearAutoListenTimer();
      playback.stop();
      selectChat(id);
    },
    [clearAutoListenTimer, playback, selectChat]
  );

  const messages = activeSession?.messages ?? [];
  const latestMessage = messages[messages.length - 1];
  const liveVoiceReply =
    isStreaming && latestMessage?.role === "assistant" && latestMessage.content
      ? latestMessage.content
      : voiceOverlayReply;

  return (
    <div className="h-dvh w-full flex bg-[#0D0F12] text-[#F3F5F8] overflow-hidden">
      <Sidebar
        t={t}
        sessions={sessions}
        activeSessionId={activeSessionId}
        settings={settings}
        memories={memories}
        mobileOpen={mobileDrawerOpen}
        desktopOpen={desktopSidebarOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
        onClearAllChats={clearAllChats}
        onUpdateSettings={updateSettings}
        onAddMemory={addMemory}
        onToggleMemory={toggleMemory}
        onDeleteMemory={deleteMemory}
        installedAppCount={launcher.apps.length}
        onOpenAppLauncher={() => setAppLauncherOpen(true)}
        backgroundEnabled={background.config.enabled}
        onOpenBackgroundAssistant={() => setBackgroundModalOpen(true)}
      />

      <main className="flex-1 min-w-0 h-full flex flex-col bg-[#0D0F12]">
        <TopBar
          t={t}
          uiLanguage={settings.uiLanguage}
          activeTitle={activeSession?.title ?? null}
          desktopSidebarOpen={desktopSidebarOpen}
          onToggleMobileDrawer={() => setMobileDrawerOpen(true)}
          onToggleDesktopSidebar={() =>
            setDesktopSidebarOpen((prev) => !prev)
          }
          onNewChat={handleNewChat}
          onOpenAppLauncher={() => setAppLauncherOpen(true)}
          onChangeUiLanguage={handleChangeUiLanguage}
        />

        {messages.length === 0 ? (
          <EmptyState
            t={t}
            onSelectPrompt={(prompt) => handleDispatchPrompt(prompt)}
            onOpenVoiceMode={handleOpenVoiceMode}
          />
        ) : (
          <MessageList
            messages={messages}
            t={t}
            isStreaming={isStreaming}
            speakingMessageId={playback.activeMessageId}
            isSpeaking={playback.isSpeaking}
            isLoadingAudio={playback.isLoadingAudio}
            onToggleSpeak={handleToggleMessageSpeak}
            onRegenerate={handleRegenerate}
            onApproveAppAction={handleApproveAppAction}
            onCancelAppAction={handleCancelAppAction}
            onOpenAppLauncher={() => setAppLauncherOpen(true)}
          />
        )}

        <ChatComposer
          t={t}
          value={inputText}
          onChange={setInputText}
          onSend={handleSendText}
          onStopStreaming={stopStreaming}
          isStreaming={isStreaming}
          isRecording={recorder.isRecording && !voiceOverlayOpen}
          isTranscribing={isTranscribing && !voiceOverlayOpen}
          recordingDurationSec={recorder.durationSec}
          recordingLevels={recorder.levels}
          liveTranscript={recorder.liveTranscript}
          speechLocale={activeSpeechLocale}
          voiceError={voiceOverlayOpen ? null : combinedVoiceError}
          quotaReached={quotaReached}
          pendingMemory={pendingMemory}
          onApproveMemory={approvePendingMemory}
          onDismissMemory={dismissPendingMemory}
          onClearQuotaNotice={clearQuotaNotice}
          onChangeSpeechLocale={handleChangeSpeechLocale}
          onStartRecording={handleStartInlineRecording}
          onStopAndInsertRecording={handleStopAndInsertToChatBox}
          onStopAndSendRecording={() => handleStopAndSendAudio(false)}
          onCancelRecording={recorder.cancelRecording}
          onClearVoiceError={() => {
            recorder.clearError();
            setTranscribeError(null);
          }}
          onOpenVoiceMode={handleOpenVoiceMode}
        />
      </main>

      <VoiceOverlay
        open={voiceOverlayOpen}
        t={t}
        responseLanguage={settings.responseLanguage}
        isRecording={recorder.isRecording}
        isTranscribing={isTranscribing}
        isStreaming={isStreaming}
        isSpeaking={playback.isSpeaking}
        isLoadingAudio={playback.isLoadingAudio}
        averageLevel={recorder.averageLevel}
        liveTranscript={recorder.liveTranscript}
        lastTranscript={voiceOverlayTranscript}
        lastReply={liveVoiceReply}
        continuousVoice={settings.continuousVoice}
        error={combinedVoiceError}
        onToggleRecord={handleToggleVoiceOverlayRecord}
        onStopSpeaking={() => {
          clearAutoListenTimer();
          playback.stop();
        }}
        onToggleContinuousVoice={() =>
          updateSettings({ continuousVoice: !settings.continuousVoice })
        }
        onChangeResponseLanguage={(lang) => {
          updateSettings({ responseLanguage: lang });
          setManualSpeechLocale(
            resolveSpeechLocale(lang, settings.uiLanguage)
          );
        }}
        onClose={handleCloseVoiceMode}
      />

      <AppLauncherModal
        open={appLauncherOpen}
        t={t}
        uiLanguage={settings.uiLanguage}
        apps={launcher.apps}
        runtime={launcher.runtime}
        permissionMode={settings.appControlPermission}
        isAppAllowed={launcher.isAppAllowed}
        onChangePermissionMode={(mode) =>
          updateSettings({ appControlPermission: mode })
        }
        onToggleAppAllowed={launcher.toggleAppAllowed}
        onLaunchApp={launcher.launchApp}
        onAddCustomApp={launcher.addCustomApp}
        onRemoveCustomApp={launcher.removeCustomApp}
        onRefreshApps={launcher.refreshInstalledApps}
        onClose={() => setAppLauncherOpen(false)}
      />

      <BackgroundAssistantModal
        open={backgroundModalOpen}
        t={t}
        config={background.config}
        status={background.status}
        notice={background.notice}
        onClearNotice={background.clearNotice}
        onToggleEnabled={() => {
          void background.toggleEnabled();
        }}
        onToggleVoiceConsent={background.setFloatingVoiceConsent}
        onRequestOverlay={background.requestOverlayPermission}
        onRequestMicrophone={() => {
          void background.requestMicrophonePermission();
        }}
        onRequestNotification={() => {
          void background.requestNotificationPermission();
        }}
        onOpenBatterySettings={background.openBatterySettings}
        onRefreshStatus={() => {
          void background.refreshStatus();
        }}
        onClose={() => setBackgroundModalOpen(false)}
      />

      <FloatingAssistantOrb
        visible={background.config.enabled}
        t={t}
        side={background.config.orbSide}
        yPercent={background.config.orbYPercent}
        voiceConsentEnabled={background.config.floatingVoiceConsent}
        onPositionChange={background.updateOrbPosition}
        onOpenFriday={() => {
          setAppLauncherOpen(false);
          setBackgroundModalOpen(false);
          setVoiceOverlayOpen(false);
        }}
        onStartVoiceCommand={handleOpenVoiceMode}
        onOpenAppLauncher={() => setAppLauncherOpen(true)}
        onOpenBackgroundSettings={() => setBackgroundModalOpen(true)}
        onTurnOff={() => {
          void background.setEnabled(false);
        }}
      />
    </div>
  );
}
