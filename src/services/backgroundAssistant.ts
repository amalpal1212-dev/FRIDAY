export type PermissionStateValue =
  | "granted"
  | "denied"
  | "prompt"
  | "unsupported";

export interface BackgroundAssistantConfig {
  enabled: boolean;
  /** User must explicitly opt in before floating button can trigger voice capture */
  floatingVoiceConsent: boolean;
  /** Docked side of the draggable floating button (defaults to right side) */
  orbSide: "right" | "left";
  /** Vertical position as viewport percentage (12..82) */
  orbYPercent: number;
}

export interface NativeBackgroundStatus {
  hasNativeBridge: boolean;
  isAndroidDevice: boolean;
  serviceRunning: boolean;
  overlayPermission: PermissionStateValue;
  microphonePermission: PermissionStateValue;
  notificationPermission: PermissionStateValue;
  batteryUnrestricted: boolean | null;
}

interface FridayBackgroundNativeBridge {
  getStatusJson?: () => string;
  startService?: () => string;
  stopService?: () => string;
  requestOverlayPermission?: () => string;
  requestMicrophonePermission?: () => string;
  requestNotificationPermission?: () => string;
  openBatteryOptimizationSettings?: () => string;
}

declare global {
  interface Window {
    FridayBackgroundBridge?: FridayBackgroundNativeBridge;
  }
}

const STORAGE_KEY = "friday_background_assistant_v1";

export const DEFAULT_BACKGROUND_CONFIG: BackgroundAssistantConfig = {
  enabled: false,
  floatingVoiceConsent: false,
  orbSide: "right",
  orbYPercent: 52,
};

export function loadBackgroundConfig(): BackgroundAssistantConfig {
  if (typeof window === "undefined") return DEFAULT_BACKGROUND_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BACKGROUND_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BackgroundAssistantConfig>;
    const y =
      typeof parsed.orbYPercent === "number" && Number.isFinite(parsed.orbYPercent)
        ? Math.min(82, Math.max(12, parsed.orbYPercent))
        : DEFAULT_BACKGROUND_CONFIG.orbYPercent;
    return {
      enabled: Boolean(parsed.enabled),
      floatingVoiceConsent: Boolean(parsed.floatingVoiceConsent),
      orbSide: parsed.orbSide === "left" ? "left" : "right",
      orbYPercent: y,
    };
  } catch {
    return DEFAULT_BACKGROUND_CONFIG;
  }
}

export function saveBackgroundConfig(config: BackgroundAssistantConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasNativeBackgroundBridge(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.FridayBackgroundBridge) &&
    typeof window.FridayBackgroundBridge?.startService === "function" &&
    typeof window.FridayBackgroundBridge?.stopService === "function"
  );
}

export async function queryBackgroundStatus(
  localEnabled: boolean
): Promise<NativeBackgroundStatus> {
  const isAndroidDevice =
    typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);

  // Path 1: Official Android Native WebView Bridge (FridayBackgroundBridge.kt)
  if (hasNativeBackgroundBridge() && window.FridayBackgroundBridge?.getStatusJson) {
    try {
      const parsed = JSON.parse(window.FridayBackgroundBridge.getStatusJson()) as {
        serviceRunning?: boolean;
        overlayGranted?: boolean;
        microphoneGranted?: boolean;
        notificationGranted?: boolean;
        batteryUnrestricted?: boolean;
      };
      return {
        hasNativeBridge: true,
        isAndroidDevice: true,
        serviceRunning: Boolean(parsed.serviceRunning),
        overlayPermission: parsed.overlayGranted ? "granted" : "prompt",
        microphonePermission: parsed.microphoneGranted ? "granted" : "prompt",
        notificationPermission: parsed.notificationGranted ? "granted" : "prompt",
        batteryUnrestricted:
          typeof parsed.batteryUnrestricted === "boolean"
            ? parsed.batteryUnrestricted
            : null,
      };
    } catch {
      // Fall through to safe defaults
    }
  }

  // Path 2: Browser / WebView runtime permission checks
  let microphonePermission: PermissionStateValue = "prompt";
  if (typeof navigator !== "undefined" && navigator.permissions?.query) {
    try {
      const micStatus = await navigator.permissions.query({
        name: "microphone" as PermissionName,
      });
      if (
        micStatus.state === "granted" ||
        micStatus.state === "denied" ||
        micStatus.state === "prompt"
      ) {
        microphonePermission = micStatus.state;
      }
    } catch {
      microphonePermission = "prompt";
    }
  }

  let notificationPermission: PermissionStateValue = "unsupported";
  if (typeof window !== "undefined" && "Notification" in window) {
    const perm = window.Notification.permission;
    notificationPermission =
      perm === "granted" ? "granted" : perm === "denied" ? "denied" : "prompt";
  }

  return {
    hasNativeBridge: false,
    isAndroidDevice,
    serviceRunning: localEnabled,
    overlayPermission: "unsupported",
    microphonePermission,
    notificationPermission,
    batteryUnrestricted: null,
  };
}

export function startNativeBackgroundService(): {
  ok: boolean;
  needsOverlayPermission?: boolean;
  error?: string;
} {
  if (!hasNativeBackgroundBridge() || !window.FridayBackgroundBridge?.startService) {
    return { ok: true };
  }
  try {
    const raw = window.FridayBackgroundBridge.startService();
    return JSON.parse(raw) as {
      ok: boolean;
      needsOverlayPermission?: boolean;
      error?: string;
    };
  } catch {
    return {
      ok: false,
      error: "Unable to start Android background service.",
    };
  }
}

export function stopNativeBackgroundService(): { ok: boolean } {
  if (!hasNativeBackgroundBridge() || !window.FridayBackgroundBridge?.stopService) {
    return { ok: true };
  }
  try {
    const raw = window.FridayBackgroundBridge.stopService();
    const parsed = JSON.parse(raw) as { ok?: boolean };
    return { ok: Boolean(parsed.ok) };
  } catch {
    return { ok: false };
  }
}

export function requestOverlayPermissionAction(): boolean {
  if (
    hasNativeBackgroundBridge() &&
    typeof window.FridayBackgroundBridge?.requestOverlayPermission === "function"
  ) {
    window.FridayBackgroundBridge.requestOverlayPermission();
    return true;
  }
  return false;
}

export async function requestMicrophonePermissionAction(): Promise<PermissionStateValue> {
  if (
    hasNativeBackgroundBridge() &&
    typeof window.FridayBackgroundBridge?.requestMicrophonePermission === "function"
  ) {
    window.FridayBackgroundBridge.requestMicrophonePermission();
    return "prompt";
  }
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return "unsupported";
  }
  try {
    // Request permission explicitly, then immediately release all tracks (never record silently)
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    for (const track of stream.getTracks()) {
      track.stop();
    }
    return "granted";
  } catch {
    return "denied";
  }
}

export async function requestNotificationPermissionAction(): Promise<PermissionStateValue> {
  if (
    hasNativeBackgroundBridge() &&
    typeof window.FridayBackgroundBridge?.requestNotificationPermission === "function"
  ) {
    window.FridayBackgroundBridge.requestNotificationPermission();
    return "prompt";
  }
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  try {
    const result = await window.Notification.requestPermission();
    return result === "granted"
      ? "granted"
      : result === "denied"
        ? "denied"
        : "prompt";
  } catch {
    return "denied";
  }
}

export function openBatteryOptimizationAction(): boolean {
  if (
    hasNativeBackgroundBridge() &&
    typeof window.FridayBackgroundBridge?.openBatteryOptimizationSettings === "function"
  ) {
    window.FridayBackgroundBridge.openBatteryOptimizationSettings();
    return true;
  }
  return false;
}

export const ANDROID_MANIFEST_SNIPPET = `<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

<service
    android:name=".background.FridayBackgroundService"
    android:enabled="true"
    android:exported="false"
    android:foregroundServiceType="specialUse|microphone" />

<receiver
    android:name=".background.FridayNotificationActionReceiver"
    android:enabled="true"
    android:exported="false" />`;
