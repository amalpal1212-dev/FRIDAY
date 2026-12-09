import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildAndroidIntentUri,
  detectRuntimeEnvironment,
  executeAndroidAppLaunch,
  isSafeWebUrl,
  isValidPackageName,
  loadMergedAndroidApps,
} from "../services/androidLauncher";
import type {
  AndroidAppEntry,
  LaunchExecutionResult,
  RuntimeEnvironment,
} from "../services/androidLauncher";
import type { CommandLanguage } from "../services/commandParser";
import {
  loadCustomAndroidApps,
  loadDisabledAppIds,
  saveCustomAndroidApps,
  saveDisabledAppIds,
} from "../services/storage";
import type { AppActionStatus, AppControlPermission, AppLaunchAction } from "../types/chat";

export function formatLocalizedAppReply(
  lang: CommandLanguage,
  status: AppActionStatus,
  appName: string,
  detail?: string
): string {
  if (lang === "bn") {
    switch (status) {
      case "awaiting-permission":
        return `আপনি কি **${appName}** খোলার অনুমতি দিতে চান? নিশ্চিত করতে নিচের "অনুমতি দিন ও খুলুন" বোতামে ট্যাপ করুন।`;
      case "launched":
        return `অ্যান্ড্রয়েড ইন্টেন্টের মাধ্যমে **${appName}** খোলা হয়েছে।`;
      case "intent-dispatched":
        return `**${appName}** খোলার জন্য অ্যান্ড্রয়েড ইন্টেন্ট পাঠানো হয়েছে। অ্যাপটি না খুললে এটি ফোনে ইনস্টল আছে কিনা যাচাই করুন অথবা নিচের বোতামে ট্যাপ করুন।`;
      case "web-fallback-ready":
        return `**${appName}**-এর জন্য অ্যান্ড্রয়েড ইন্টেন্ট প্রস্তুত করা হয়েছে। যেহেতু এটি অ্যান্ড্রয়েড ডিভাইস নয়, নিচে থেকে **${appName}**-এর অফিসিয়াল ওয়েব ভার্সন খুলতে পারেন অথবা অ্যান্ড্রয়েড ফোনে সরাসরি অ্যাপটি চালু করতে পারেন।`;
      case "needs-android":
        return `**${appName}** একটি অ্যান্ড্রয়েড সিস্টেম অ্যাপ এবং এটি খোলার জন্য অ্যান্ড্রয়েড ডিভাইসের অফিসিয়াল সিস্টেম ইন্টেন্ট প্রয়োজন। আপনার অ্যান্ড্রয়েড ফোনে FRIDAY চালু করলে এটি সরাসরি খুলবে।`;
      case "not-installed":
        return `দুঃখিত, এই ডিভাইসে **${appName}** খুঁজে পাওয়া যায়নি বা খোলা যায়নি। ${detail ? detail : ""}`.trim();
      case "not-found":
        return `আমি ইনস্টল করা অ্যাপের তালিকায় **${appName}** খুঁজে পাইনি। অ্যাপ লঞ্চার খুলে উপলব্ধ অ্যাপগুলো দেখতে পারেন অথবা নতুন অ্যান্ড্রয়েড প্যাকেজ যোগ করতে পারেন।`;
      case "permission-denied":
        return `অ্যাপ কন্ট্রোল অনুমতি বর্তমানে বন্ধ রয়েছে, তাই আপনার অনুমতি ছাড়া **${appName}** খোলা হয়নি। অ্যাপ লঞ্চার থেকে অনুমতি চালু করতে পারেন।`;
      case "cancelled":
        return `ঠিক আছে, **${appName}** খোলা বাতিল করা হয়েছে।`;
    }
  }

  if (lang === "hi") {
    switch (status) {
      case "awaiting-permission":
        return `क्या आप **${appName}** खोलने की अनुमति देना चाहते हैं? पुष्टि करने के लिए नीचे "अनुमति दें और खोलें" पर टैप करें।`;
      case "launched":
        return `आधिकारिक एंड्रॉइड इंटेंट के ज़रिए **${appName}** खोल दिया गया है।`;
      case "intent-dispatched":
        return `**${appName}** खोलने के लिए एंड्रॉइड इंटेंट भेज दिया गया है। यदि ऐप नहीं खुला, तो जांचें कि यह इंस्टॉल है या नीचे दिए बटन पर टैप करें।`;
      case "web-fallback-ready":
        return `**${appName}** के लिए एंड्रॉइड इंटेंट तैयार है। चूँकि यह एंड्रॉइड डिवाइस नहीं है, आप नीचे से **${appName}** का वेब वर्ज़न खोल सकते हैं या एंड्रॉइड फ़ोन पर इसे सीधे लॉन्च कर सकते हैं।`;
      case "needs-android":
        return `**${appName}** एक एंड्रॉइड सिस्टम ऐप है जिसके लिए एंड्रॉइड डिवाइस का आधिकारिक सिस्टम इंटेंट आवश्यक है।`;
      case "not-installed":
        return `माफ़ कीजिए, इस डिवाइस पर **${appName}** इंस्टॉल नहीं मिला या खोला नहीं जा सका।`;
      case "not-found":
        return `मुझे इंस्टॉल किए गए ऐप्स में **${appName}** नहीं मिला। आप ऐप लॉन्चर में जाकर उपलब्ध ऐप्स देख सकते हैं।`;
      case "permission-denied":
        return `ऐप कंट्रोल अनुमति अभी बंद है, इसलिए आपकी अनुमति के बिना **${appName}** नहीं खोला गया।`;
      case "cancelled":
        return `ठीक है, **${appName}** खोलना रद्द कर दिया गया है।`;
    }
  }

  // English
  switch (status) {
    case "awaiting-permission":
      return `Please confirm permission to open **${appName}** using an official Android Intent.`;
    case "launched":
      return `Opened **${appName}** via official Android Intent.`;
    case "intent-dispatched":
      return `Dispatched the Android Intent for **${appName}**. If it did not open, verify that ${appName} is installed on your Android phone or tap the Open button below.`;
    case "web-fallback-ready":
      return `Prepared the Android Intent for **${appName}**. Since you are not on an Android device, you can open the official web version below or run FRIDAY on Android to launch the installed app.`;
    case "needs-android":
      return `**${appName}** requires an Android system Intent and can only be opened on an Android device.`;
    case "not-installed":
      return `Could not open **${appName}** — it does not appear to be installed on this Android device.`;
    case "not-found":
      return `I couldn't find **${appName}** in your Android App Launcher. Open the App Launcher to pick an installed app or add its Android package name.`;
    case "permission-denied":
      return `App Control permission is currently off, so I did not open **${appName}** without your permission. You can enable permission in the App Launcher.`;
    case "cancelled":
      return `Cancelled opening **${appName}**.`;
  }
}

export function useAppLauncher(permissionMode: AppControlPermission) {
  const [customApps, setCustomApps] = useState<AndroidAppEntry[]>(() =>
    loadCustomAndroidApps()
  );
  const [disabledAppIds, setDisabledAppIds] = useState<string[]>(() =>
    loadDisabledAppIds()
  );
  const [runtime, setRuntime] = useState<RuntimeEnvironment>(() =>
    detectRuntimeEnvironment()
  );
  const [bridgeTick, setBridgeTick] = useState(0);

  useEffect(() => {
    saveCustomAndroidApps(customApps);
  }, [customApps]);

  useEffect(() => {
    saveDisabledAppIds(disabledAppIds);
  }, [disabledAppIds]);

  const apps = useMemo(
    () => loadMergedAndroidApps(customApps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [customApps, bridgeTick]
  );

  const disabledSet = useMemo(() => new Set(disabledAppIds), [disabledAppIds]);

  const refreshInstalledApps = useCallback(() => {
    setRuntime(detectRuntimeEnvironment());
    setBridgeTick((n) => n + 1);
  }, []);

  const isAppAllowed = useCallback(
    (appId: string) => !disabledSet.has(appId),
    [disabledSet]
  );

  const toggleAppAllowed = useCallback((appId: string) => {
    setDisabledAppIds((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId]
    );
  }, []);

  const addCustomApp = useCallback(
    (input: {
      name: string;
      packageName: string;
      webFallbackUrl?: string;
    }): { ok: boolean; error?: string; app?: AndroidAppEntry } => {
      const name = input.name.trim();
      const pkg = input.packageName.trim();
      const webUrl = input.webFallbackUrl?.trim() || undefined;

      if (!name || name.length > 48) {
        return { ok: false, error: "Please provide a valid app name." };
      }
      if (!isValidPackageName(pkg)) {
        return {
          ok: false,
          error: "Enter a valid Android package name (e.g., org.telegram.messenger).",
        };
      }
      if (webUrl && !isSafeWebUrl(webUrl)) {
        return {
          ok: false,
          error: "Optional web URL must start with https://",
        };
      }

      const duplicate = apps.some(
        (a) => a.packageName.toLowerCase() === pkg.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: "This Android package is already in your launcher." };
      }

      const newApp: AndroidAppEntry = {
        id: `custom-${pkg.toLowerCase()}`,
        name,
        bengaliName: name,
        hindiName: name,
        packageName: pkg,
        intentAction: "android.intent.action.MAIN",
        intentCategory: "android.intent.category.LAUNCHER",
        webFallbackUrl: webUrl,
        category: "utility",
        iconKey: "custom",
        isCustom: true,
        aliases: [name.toLowerCase(), pkg.toLowerCase()],
      };

      setCustomApps((prev) => [newApp, ...prev]);
      return { ok: true, app: newApp };
    },
    [apps]
  );

  const removeCustomApp = useCallback((id: string) => {
    setCustomApps((prev) => prev.filter((a) => a.id !== id));
    setDisabledAppIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const getAppById = useCallback(
    (appId?: string) => (appId ? apps.find((a) => a.id === appId) ?? null : null),
    [apps]
  );

  const launchApp = useCallback(
    async (
      app: AndroidAppEntry,
      options?: { userConfirmed?: boolean }
    ): Promise<LaunchExecutionResult> => {
      const permitted =
        options?.userConfirmed === true ||
        (permissionMode === "granted" && !disabledSet.has(app.id));

      return executeAndroidAppLaunch(app, {
        allowDirectLaunch: permitted,
      });
    },
    [disabledSet, permissionMode]
  );

  const createPendingAction = useCallback(
    (app: AndroidAppEntry, status: AppActionStatus): AppLaunchAction => ({
      appId: app.id,
      appName: app.name,
      packageName: app.packageName,
      intentAction: app.intentAction,
      intentUri: buildAndroidIntentUri(app) ?? undefined,
      webFallbackUrl: app.webFallbackUrl,
      status,
      runtime,
    }),
    [runtime]
  );

  return {
    apps,
    runtime,
    isAppAllowed,
    toggleAppAllowed,
    addCustomApp,
    removeCustomApp,
    refreshInstalledApps,
    getAppById,
    launchApp,
    createPendingAction,
  };
}
