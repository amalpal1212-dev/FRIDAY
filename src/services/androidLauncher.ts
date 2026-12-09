export type AppControlPermission = "ask" | "granted" | "denied";

export type AppCategory =
  | "browser"
  | "media"
  | "utility"
  | "system"
  | "communication"
  | "productivity";

export type RuntimeEnvironment =
  | "android-native-bridge"
  | "android-browser"
  | "web-browser";

export interface AndroidAppEntry {
  id: string;
  name: string;
  bengaliName: string;
  hindiName: string;
  packageName: string;
  intentAction?: string;
  intentCategory?: string;
  intentScheme?: string;
  intentHost?: string;
  webFallbackUrl?: string;
  category: AppCategory;
  aliases: string[];
  iconKey:
    | "chrome"
    | "youtube"
    | "calculator"
    | "settings"
    | "whatsapp"
    | "maps"
    | "gmail"
    | "camera"
    | "clock"
    | "phone"
    | "messages"
    | "calendar"
    | "photos"
    | "contacts"
    | "files"
    | "playstore"
    | "spotify"
    | "custom";
  isSystemApp?: boolean;
  isCustom?: boolean;
  installed?: boolean;
}

export interface LaunchExecutionResult {
  status:
    | "launched"
    | "intent-dispatched"
    | "web-fallback-ready"
    | "needs-android"
    | "not-installed"
    | "permission-denied"
    | "invalid-intent";
  runtime: RuntimeEnvironment;
  intentUri: string;
  packageName: string;
  detail: string;
}

interface FridayNativeBridge {
  getInstalledAppsJson?: () => string;
  launchPackage?: (packageName: string) => string;
  launchIntentAction?: (action: string, category?: string) => string;
  isAppInstalled?: (packageName: string) => boolean;
}

declare global {
  interface Window {
    FridayAndroidBridge?: FridayNativeBridge;
  }
}

const PACKAGE_NAME_RE =
  /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;

const ALLOWED_INTENT_ACTIONS = new Set([
  "android.intent.action.MAIN",
  "android.intent.action.VIEW",
  "android.intent.action.DIAL",
  "android.intent.action.SHOW_ALARMS",
  "android.settings.SETTINGS",
  "android.settings.WIFI_SETTINGS",
  "android.settings.BLUETOOTH_SETTINGS",
  "android.media.action.STILL_IMAGE_CAMERA",
]);

const ALLOWED_INTENT_CATEGORIES = new Set([
  "android.intent.category.LAUNCHER",
  "android.intent.category.BROWSABLE",
  "android.intent.category.APP_BROWSER",
  "android.intent.category.APP_CALCULATOR",
  "android.intent.category.APP_CALENDAR",
  "android.intent.category.APP_CONTACTS",
  "android.intent.category.APP_EMAIL",
  "android.intent.category.APP_GALLERY",
  "android.intent.category.APP_MESSAGING",
  "android.intent.category.APP_MUSIC",
]);

const ALLOWED_INTENT_SCHEMES = new Set([
  "https",
  "whatsapp",
  "tel",
  "sms",
]);

export const DEFAULT_ANDROID_APPS: AndroidAppEntry[] = [
  {
    id: "chrome",
    name: "Chrome",
    bengaliName: "ক্রোম",
    hindiName: "क्रोम",
    packageName: "com.android.chrome",
    intentAction: "android.intent.action.VIEW",
    intentCategory: "android.intent.category.APP_BROWSER",
    intentScheme: "https",
    intentHost: "www.google.com",
    webFallbackUrl: "https://www.google.com",
    category: "browser",
    iconKey: "chrome",
    aliases: [
      "chrome",
      "google chrome",
      "browser",
      "web browser",
      "ক্রোম",
      "গুগল ক্রোম",
      "ব্রাউজার",
      "क्रोम",
      "गूगल क्रोम",
      "ब्राउज़र",
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    bengaliName: "ইউটিউব",
    hindiName: "यूट्यूब",
    packageName: "com.google.android.youtube",
    intentAction: "android.intent.action.VIEW",
    intentScheme: "https",
    intentHost: "www.youtube.com",
    webFallbackUrl: "https://www.youtube.com",
    category: "media",
    iconKey: "youtube",
    aliases: [
      "youtube",
      "you tube",
      "yt",
      "ইউটিউব",
      "ইউ টিউব",
      "यूट्यूब",
      "यू ट्यूब",
    ],
  },
  {
    id: "calculator",
    name: "Calculator",
    bengaliName: "ক্যালকুলেটর",
    hindiName: "कैलकुलेटर",
    packageName: "com.google.android.calculator",
    intentAction: "android.intent.action.MAIN",
    intentCategory: "android.intent.category.APP_CALCULATOR",
    category: "utility",
    iconKey: "calculator",
    isSystemApp: true,
    aliases: [
      "calculator",
      "calc",
      "ক্যালকুলেটর",
      "হিসাবযন্ত্র",
      "कैलकुलेटर",
    ],
  },
  {
    id: "settings",
    name: "Settings",
    bengaliName: "সেটিংস",
    hindiName: "सेटिंग्स",
    packageName: "com.android.settings",
    intentAction: "android.settings.SETTINGS",
    category: "system",
    iconKey: "settings",
    isSystemApp: true,
    aliases: [
      "settings",
      "setting",
      "phone settings",
      "android settings",
      "system settings",
      "সেটিংস",
      "সেটিং",
      "ফোন সেটিংস",
      "ফোনের সেটিংস",
      "सेटिंग्स",
      "सेटिंग",
      "फ़ोन सेटिंग्स",
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    bengaliName: "হোয়াটসঅ্যাপ",
    hindiName: "व्हाट्सऐप",
    packageName: "com.whatsapp",
    intentAction: "android.intent.action.VIEW",
    intentScheme: "whatsapp",
    intentHost: "send",
    webFallbackUrl: "https://web.whatsapp.com",
    category: "communication",
    iconKey: "whatsapp",
    aliases: [
      "whatsapp",
      "whats app",
      "হোয়াটসঅ্যাপ",
      "হোয়াটসঅ্যাপ",
      "ওয়াটসঅ্যাপ",
      "व्हाट्सऐप",
      "व्हाट्सएप",
    ],
  },
  {
    id: "maps",
    name: "Google Maps",
    bengaliName: "গুগল ম্যাপস",
    hindiName: "गूगल मैप्स",
    packageName: "com.google.android.apps.maps",
    intentAction: "android.intent.action.VIEW",
    intentScheme: "https",
    intentHost: "maps.google.com",
    webFallbackUrl: "https://maps.google.com",
    category: "utility",
    iconKey: "maps",
    aliases: [
      "maps",
      "google maps",
      "map",
      "ম্যাপ",
      "ম্যাপস",
      "গুগল ম্যাপ",
      "গুগল ম্যাপস",
      "मैप्स",
      "गूगल मैप्स",
    ],
  },
  {
    id: "gmail",
    name: "Gmail",
    bengaliName: "জিমেইল",
    hindiName: "जीमेल",
    packageName: "com.google.android.gm",
    intentAction: "android.intent.action.MAIN",
    intentCategory: "android.intent.category.APP_EMAIL",
    webFallbackUrl: "https://mail.google.com",
    category: "communication",
    iconKey: "gmail",
    aliases: [
      "gmail",
      "mail",
      "email",
      "জিমেইল",
      "ইমেইল",
      "মেইল",
      "जीमेल",
      "ईमेल",
    ],
  },
  {
    id: "camera",
    name: "Camera",
    bengaliName: "ক্যামেরা",
    hindiName: "कैमरा",
    packageName: "com.android.camera2",
    intentAction: "android.media.action.STILL_IMAGE_CAMERA",
    category: "media",
    iconKey: "camera",
    isSystemApp: true,
    aliases: ["camera", "ক্যামেরা", "कैमरा"],
  },
  {
    id: "clock",
    name: "Clock",
    bengaliName: "ঘড়ি",
    hindiName: "घड़ी",
    packageName: "com.google.android.deskclock",
    intentAction: "android.intent.action.SHOW_ALARMS",
    category: "utility",
    iconKey: "clock",
    isSystemApp: true,
    aliases: [
      "clock",
      "alarm",
      "alarms",
      "timer",
      "ক্লক",
      "ঘড়ি",
      "ঘড়ি",
      "অ্যালার্ম",
      "घड़ी",
      "अलार्म",
    ],
  },
  {
    id: "phone",
    name: "Phone",
    bengaliName: "ফোন ডায়ালার",
    hindiName: "फ़ोन",
    packageName: "com.google.android.dialer",
    intentAction: "android.intent.action.DIAL",
    intentScheme: "tel",
    category: "communication",
    iconKey: "phone",
    isSystemApp: true,
    aliases: [
      "phone",
      "dialer",
      "call",
      "ফোন",
      "ডায়ালার",
      "ডায়ালার",
      "কল",
      "फ़ोन",
      "डायलर",
    ],
  },
  {
    id: "messages",
    name: "Messages",
    bengaliName: "মেসেজ",
    hindiName: "मैसेज",
    packageName: "com.google.android.apps.messaging",
    intentAction: "android.intent.action.MAIN",
    intentCategory: "android.intent.category.APP_MESSAGING",
    intentScheme: "sms",
    category: "communication",
    iconKey: "messages",
    isSystemApp: true,
    aliases: [
      "messages",
      "message",
      "sms",
      "মেসেজ",
      "মেসেজেস",
      "এসএমএস",
      "मैसेज",
      "एसएमएस",
    ],
  },
  {
    id: "calendar",
    name: "Calendar",
    bengaliName: "ক্যালেন্ডার",
    hindiName: "कैलेंडर",
    packageName: "com.google.android.calendar",
    intentAction: "android.intent.action.MAIN",
    intentCategory: "android.intent.category.APP_CALENDAR",
    webFallbackUrl: "https://calendar.google.com",
    category: "productivity",
    iconKey: "calendar",
    aliases: ["calendar", "google calendar", "ক্যালেন্ডার", "कैलेंडर"],
  },
  {
    id: "photos",
    name: "Photos",
    bengaliName: "ফটোজ / গ্যালারি",
    hindiName: "फ़ोटो / गैलरी",
    packageName: "com.google.android.apps.photos",
    intentAction: "android.intent.action.MAIN",
    intentCategory: "android.intent.category.APP_GALLERY",
    webFallbackUrl: "https://photos.google.com",
    category: "media",
    iconKey: "photos",
    aliases: [
      "photos",
      "google photos",
      "gallery",
      "গ্যালারি",
      "ফটো",
      "ফটোজ",
      "गैलरी",
      "फ़ोटो",
    ],
  },
  {
    id: "contacts",
    name: "Contacts",
    bengaliName: "কন্টাক্টস",
    hindiName: "कॉन्टैक्ट्स",
    packageName: "com.google.android.contacts",
    intentAction: "android.intent.action.MAIN",
    intentCategory: "android.intent.category.APP_CONTACTS",
    webFallbackUrl: "https://contacts.google.com",
    category: "communication",
    iconKey: "contacts",
    isSystemApp: true,
    aliases: ["contacts", "contact", "কন্টাক্ট", "কন্টাক্টস", "कॉन्टैक्ट्स"],
  },
  {
    id: "files",
    name: "Files",
    bengaliName: "ফাইল ম্যানেজার",
    hindiName: "फ़ाइल्स",
    packageName: "com.google.android.apps.nbu.files",
    intentAction: "android.intent.action.MAIN",
    category: "utility",
    iconKey: "files",
    isSystemApp: true,
    aliases: [
      "files",
      "file manager",
      "my files",
      "ফাইল",
      "ফাইলস",
      "ফাইল ম্যানেজার",
      "फ़ाइल्स",
      "फ़ाइल मैनेजर",
    ],
  },
  {
    id: "playstore",
    name: "Play Store",
    bengaliName: "প্লে স্টোর",
    hindiName: "प्ले स्टोर",
    packageName: "com.android.vending",
    intentAction: "android.intent.action.VIEW",
    intentScheme: "https",
    intentHost: "play.google.com/store",
    webFallbackUrl: "https://play.google.com/store",
    category: "system",
    iconKey: "playstore",
    aliases: [
      "play store",
      "google play",
      "playstore",
      "প্লে স্টোর",
      "গুগল প্লে",
      "प्ले स्टोर",
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    bengaliName: "স্পটিফাই",
    hindiName: "स्पॉटिफाई",
    packageName: "com.spotify.music",
    intentAction: "android.intent.action.VIEW",
    intentCategory: "android.intent.category.APP_MUSIC",
    intentScheme: "https",
    intentHost: "open.spotify.com",
    webFallbackUrl: "https://open.spotify.com",
    category: "media",
    iconKey: "spotify",
    aliases: ["spotify", "স্পটিফাই", "स्पॉटिफाई"],
  },
];

export function isValidPackageName(pkg: string): boolean {
  const trimmed = pkg.trim();
  return trimmed.length >= 3 && trimmed.length <= 128 && PACKAGE_NAME_RE.test(trimmed);
}

export function isSafeWebUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function detectRuntimeEnvironment(): RuntimeEnvironment {
  if (typeof window === "undefined") return "web-browser";
  if (
    window.FridayAndroidBridge &&
    (typeof window.FridayAndroidBridge.launchPackage === "function" ||
      typeof window.FridayAndroidBridge.launchIntentAction === "function")
  ) {
    return "android-native-bridge";
  }
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/Android/i.test(ua)) {
    return "android-browser";
  }
  return "web-browser";
}

/**
 * Builds a standards-compliant, strictly validated Android Intent URI
 * (https://developer.chrome.com/docs/android/intents).
 */
export function buildAndroidIntentUri(app: AndroidAppEntry): string | null {
  if (!isValidPackageName(app.packageName)) return null;

  const action =
    app.intentAction && ALLOWED_INTENT_ACTIONS.has(app.intentAction)
      ? app.intentAction
      : "android.intent.action.MAIN";

  const category =
    app.intentCategory && ALLOWED_INTENT_CATEGORIES.has(app.intentCategory)
      ? app.intentCategory
      : undefined;

  const scheme =
    app.intentScheme && ALLOWED_INTENT_SCHEMES.has(app.intentScheme)
      ? app.intentScheme
      : undefined;

  const hostPart =
    scheme && app.intentHost && /^[a-zA-Z0-9._/-]+$/.test(app.intentHost)
      ? `//${app.intentHost}`
      : "";

  const segments: string[] = ["#Intent"];
  if (scheme) {
    segments.push(`scheme=${scheme}`);
  }
  segments.push(`action=${action}`);
  if (category) {
    segments.push(`category=${category}`);
  }
  // System Settings & Camera intents should resolve to the device's default handler
  if (
    action !== "android.settings.SETTINGS" &&
    action !== "android.media.action.STILL_IMAGE_CAMERA" &&
    action !== "android.intent.action.DIAL"
  ) {
    segments.push(`package=${app.packageName}`);
  }
  if (app.webFallbackUrl && isSafeWebUrl(app.webFallbackUrl)) {
    segments.push(
      `S.browser_fallback_url=${encodeURIComponent(app.webFallbackUrl)}`
    );
  }
  segments.push("end");

  return `intent:${hostPart}${segments.join(";")}`;
}

/**
 * Loads installed apps from the native Android PackageManager bridge when available,
 * merging with default curated metadata and user-added custom Android apps.
 */
export function loadMergedAndroidApps(
  customApps: AndroidAppEntry[]
): AndroidAppEntry[] {
  const byPackage = new Map<string, AndroidAppEntry>();

  for (const app of DEFAULT_ANDROID_APPS) {
    byPackage.set(app.packageName.toLowerCase(), { ...app });
  }

  for (const custom of customApps) {
    if (!isValidPackageName(custom.packageName)) continue;
    const key = custom.packageName.toLowerCase();
    if (!byPackage.has(key)) {
      byPackage.set(key, { ...custom, isCustom: true });
    }
  }

  // Query real installed apps when running inside Android WebView bridge
  if (
    typeof window !== "undefined" &&
    typeof window.FridayAndroidBridge?.getInstalledAppsJson === "function"
  ) {
    try {
      const raw = window.FridayAndroidBridge.getInstalledAppsJson();
      const parsed = JSON.parse(raw) as Array<{
        name?: string;
        packageName?: string;
        isSystemApp?: boolean;
      }>;
      if (Array.isArray(parsed)) {
        const installedSet = new Set<string>();
        for (const item of parsed) {
          if (
            !item ||
            typeof item.packageName !== "string" ||
            !isValidPackageName(item.packageName)
          ) {
            continue;
          }
          const key = item.packageName.toLowerCase();
          installedSet.add(key);
          const existing = byPackage.get(key);
          if (existing) {
            existing.installed = true;
          } else {
            const label =
              typeof item.name === "string" && item.name.trim()
                ? item.name.trim().slice(0, 60)
                : item.packageName;
            byPackage.set(key, {
              id: `pkg-${key}`,
              name: label,
              bengaliName: label,
              hindiName: label,
              packageName: item.packageName,
              intentAction: "android.intent.action.MAIN",
              intentCategory: "android.intent.category.LAUNCHER",
              category: item.isSystemApp ? "system" : "utility",
              iconKey: "custom",
              isSystemApp: Boolean(item.isSystemApp),
              installed: true,
              aliases: [label.toLowerCase()],
            });
          }
        }
        // Mark known defaults that weren't returned by PackageManager as not installed
        for (const [key, entry] of byPackage.entries()) {
          if (!installedSet.has(key)) {
            entry.installed = false;
          }
        }
      }
    } catch {
      // Fall back gracefully if native JSON is malformed
    }
  }

  return Array.from(byPackage.values());
}

/**
 * Triggers an official Android Intent launch using:
 * 1) Official Android PackageManager/Intent native bridge (when inside Android WebView), OR
 * 2) Official Android Chrome `intent://` URI via a user-gesture anchor click (on Android browsers).
 * Never bypasses Android permissions or browser security boundaries.
 */
export async function executeAndroidAppLaunch(
  app: AndroidAppEntry,
  options?: { allowDirectLaunch?: boolean }
): Promise<LaunchExecutionResult> {
  const runtime = detectRuntimeEnvironment();
  const intentUri = buildAndroidIntentUri(app);

  if (!intentUri) {
    return {
      status: "invalid-intent",
      runtime,
      intentUri: "",
      packageName: app.packageName,
      detail: "Invalid Android package name or Intent parameters.",
    };
  }

  if (options?.allowDirectLaunch === false) {
    return {
      status: "permission-denied",
      runtime,
      intentUri,
      packageName: app.packageName,
      detail: "App launch blocked because permission was not granted.",
    };
  }

  // Path 1: Official Android Native Bridge (WebView + PackageManager + startActivity)
  if (runtime === "android-native-bridge" && window.FridayAndroidBridge) {
    try {
      const bridge = window.FridayAndroidBridge;
      let rawResponse = "";

      if (
        app.intentAction &&
        app.intentAction !== "android.intent.action.MAIN" &&
        app.intentAction !== "android.intent.action.VIEW" &&
        typeof bridge.launchIntentAction === "function"
      ) {
        rawResponse = bridge.launchIntentAction(
          app.intentAction,
          app.intentCategory ?? ""
        );
      } else if (typeof bridge.launchPackage === "function") {
        rawResponse = bridge.launchPackage(app.packageName);
      } else if (typeof bridge.launchIntentAction === "function") {
        rawResponse = bridge.launchIntentAction(
          app.intentAction ?? "android.intent.action.MAIN",
          app.intentCategory ?? ""
        );
      }

      const parsed = rawResponse
        ? (JSON.parse(rawResponse) as { ok?: boolean; error?: string; notInstalled?: boolean })
        : { ok: false, error: "No response from Android bridge." };

      if (parsed.ok) {
        return {
          status: "launched",
          runtime,
          intentUri,
          packageName: app.packageName,
          detail: `Launched ${app.name} via official Android Intent (${app.packageName}).`,
        };
      }

      if (parsed.notInstalled) {
        return {
          status: "not-installed",
          runtime,
          intentUri,
          packageName: app.packageName,
          detail: `${app.name} (${app.packageName}) is not installed on this Android device.`,
        };
      }

      return {
        status: "not-installed",
        runtime,
        intentUri,
        packageName: app.packageName,
        detail: parsed.error || `Android could not open ${app.name}.`,
      };
    } catch {
      return {
        status: "not-installed",
        runtime,
        intentUri,
        packageName: app.packageName,
        detail: `Failed to communicate with Android Intent bridge for ${app.name}.`,
      };
    }
  }

  // Path 2: Android Browser (Chrome / Edge / Samsung Internet) — Official Android Intent URI
  if (runtime === "android-browser" && typeof document !== "undefined") {
    let leftPage = false;
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        leftPage = true;
      }
    };
    const onBlur = () => {
      leftPage = true;
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);

    try {
      const anchor = document.createElement("a");
      anchor.href =
        app.intentScheme === "tel"
          ? "tel:"
          : app.intentScheme === "sms"
            ? "sms:"
            : intentUri;
      anchor.rel = "noopener noreferrer";
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onBlur);
      return {
        status: "not-installed",
        runtime,
        intentUri,
        packageName: app.packageName,
        detail: `Android browser blocked or could not resolve the Intent for ${app.name}.`,
      };
    }

    await new Promise((resolve) => window.setTimeout(resolve, 900));
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("blur", onBlur);

    if (leftPage) {
      return {
        status: "launched",
        runtime,
        intentUri,
        packageName: app.packageName,
        detail: `Android Intent opened ${app.name}.`,
      };
    }

    return {
      status: "intent-dispatched",
      runtime,
      intentUri,
      packageName: app.packageName,
      detail: `Sent Android Intent for ${app.name}. If ${app.name} did not open, it may not be installed or your browser requires tapping the Open button directly.`,
    };
  }

  // Path 3: Desktop / non-Android Web Browser (honest reporting — never fake launching)
  if (app.webFallbackUrl && isSafeWebUrl(app.webFallbackUrl)) {
    return {
      status: "web-fallback-ready",
      runtime,
      intentUri,
      packageName: app.packageName,
      detail: `Android Intent prepared (${app.packageName}). Because this device is not Android, you can open ${app.name}'s official web app or run FRIDAY on Android to launch the native app.`,
    };
  }

  return {
    status: "needs-android",
    runtime,
    intentUri,
    packageName: app.packageName,
    detail: `${app.name} uses an Android system Intent (${app.intentAction ?? app.packageName}), which can only open on an Android phone.`,
  };
}
