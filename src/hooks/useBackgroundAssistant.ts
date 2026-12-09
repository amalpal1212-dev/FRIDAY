import { useCallback, useEffect, useState } from "react";
import {
  loadBackgroundConfig,
  openBatteryOptimizationAction,
  queryBackgroundStatus,
  requestMicrophonePermissionAction,
  requestNotificationPermissionAction,
  requestOverlayPermissionAction,
  saveBackgroundConfig,
  startNativeBackgroundService,
  stopNativeBackgroundService,
} from "../services/backgroundAssistant";
import type {
  BackgroundAssistantConfig,
  NativeBackgroundStatus,
} from "../services/backgroundAssistant";

export function useBackgroundAssistant(options?: {
  onNativeVoiceTrigger?: () => void;
}) {
  const [config, setConfig] = useState<BackgroundAssistantConfig>(() =>
    loadBackgroundConfig()
  );
  const [status, setStatus] = useState<NativeBackgroundStatus>({
    hasNativeBridge: false,
    isAndroidDevice: false,
    serviceRunning: false,
    overlayPermission: "unsupported",
    microphonePermission: "prompt",
    notificationPermission: "unsupported",
    batteryUnrestricted: null,
  });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    saveBackgroundConfig(config);
  }, [config]);

  const refreshStatus = useCallback(async () => {
    const next = await queryBackgroundStatus(config.enabled);
    setStatus(next);
  }, [config.enabled]);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  // Listen for native Android MainActivity resume & explicit voice trigger events
  useEffect(() => {
    const handleNativeResume = () => {
      void refreshStatus();
    };
    const handleNativeVoiceTrigger = () => {
      options?.onNativeVoiceTrigger?.();
    };

    window.addEventListener("friday-native-resume", handleNativeResume);
    window.addEventListener("friday-trigger-voice", handleNativeVoiceTrigger);
    return () => {
      window.removeEventListener("friday-native-resume", handleNativeResume);
      window.removeEventListener("friday-trigger-voice", handleNativeVoiceTrigger);
    };
  }, [options, refreshStatus]);

  const setEnabled = useCallback(
    async (nextEnabled: boolean): Promise<{ ok: boolean; message?: string }> => {
      setNotice(null);
      if (nextEnabled) {
        const res = startNativeBackgroundService();
        if (!res.ok) {
          const msg =
            res.error ||
            "Overlay permission is required before starting FRIDAY in the background.";
          setNotice(msg);
          return { ok: false, message: msg };
        }
        setConfig((prev) => ({ ...prev, enabled: true }));
        const updated = await queryBackgroundStatus(true);
        setStatus(updated);
        return { ok: true };
      }

      stopNativeBackgroundService();
      setConfig((prev) => ({ ...prev, enabled: false }));
      const updated = await queryBackgroundStatus(false);
      setStatus(updated);
      return { ok: true };
    },
    []
  );

  const toggleEnabled = useCallback(async () => {
    return setEnabled(!config.enabled);
  }, [config.enabled, setEnabled]);

  const setFloatingVoiceConsent = useCallback((allowed: boolean) => {
    setConfig((prev) => ({ ...prev, floatingVoiceConsent: allowed }));
  }, []);

  const updateOrbPosition = useCallback(
    (side: "right" | "left", yPercent: number) => {
      const clampedY = Math.min(82, Math.max(12, Math.round(yPercent)));
      setConfig((prev) => ({
        ...prev,
        orbSide: side,
        orbYPercent: clampedY,
      }));
    },
    []
  );

  const requestOverlayPermission = useCallback(() => {
    const openedNative = requestOverlayPermissionAction();
    if (!openedNative) {
      setNotice(
        "System-wide overlay permission applies when FRIDAY is built as an Android app with the included Kotlin Foreground Service files."
      );
    }
  }, []);

  const requestMicrophonePermission = useCallback(async () => {
    const result = await requestMicrophonePermissionAction();
    setStatus((prev) => ({ ...prev, microphonePermission: result }));
    if (result === "denied") {
      setNotice(
        "Microphone access was denied. Enable Microphone permission in device or browser settings to use voice commands."
      );
    } else {
      setNotice(null);
    }
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    const result = await requestNotificationPermissionAction();
    setStatus((prev) => ({ ...prev, notificationPermission: result }));
  }, []);

  const openBatterySettings = useCallback(() => {
    const openedNative = openBatteryOptimizationAction();
    if (!openedNative) {
      setNotice(
        "On Android devices, open Settings > Apps > FRIDAY > Battery > Unrestricted so Android does not stop the background service."
      );
    }
  }, []);

  return {
    config,
    status,
    notice,
    clearNotice: () => setNotice(null),
    setEnabled,
    toggleEnabled,
    setFloatingVoiceConsent,
    updateOrbPosition,
    refreshStatus,
    requestOverlayPermission,
    requestMicrophonePermission,
    requestNotificationPermission,
    openBatterySettings,
  };
}
