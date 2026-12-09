import type { UiLanguage } from "../types/chat";

export interface StarterPrompt {
  title: string;
  subtitle: string;
  prompt: string;
}

export interface TranslationDictionary {
  appName: string;
  newChat: string;
  searchHistory: string;
  noChatsYet: string;
  noMatchingChats: string;
  today: string;
  yesterday: string;
  previous7Days: string;
  older: string;
  untitledChat: string;
  deleteChat: string;
  renameChat: string;
  clearAllHistory: string;
  confirmClearAll: string;
  cancel: string;
  confirm: string;
  settings: string;
  interfaceLanguage: string;
  aiReplyLanguage: string;
  langAuto: string;
  langEnglish: string;
  langBengali: string;
  langHindi: string;
  voiceResponses: string;
  autoSpeakVoiceInput: string;
  autoSpeakAllReplies: string;
  continuousVoiceLabel: string;
  voiceProfile: string;
  memorySection: string;
  memoryEmpty: string;
  memoryPlaceholder: string;
  memoryAdd: string;
  memoryApprovalTitle: string;
  memoryApprove: string;
  memoryDismiss: string;
  welcomeHeading: string;
  welcomeSubtitle: string;
  inputPlaceholder: string;
  send: string;
  stop: string;
  startVoiceInput: string;
  handsFreeVoice: string;
  recording: string;
  transcribing: string;
  thinking: string;
  listening: string;
  speaking: string;
  tapToSpeak: string;
  tapToStop: string;
  copy: string;
  copied: string;
  listen: string;
  stopAudio: string;
  loadingAudio: string;
  regenerate: string;
  voiceTag: string;
  you: string;
  micPermissionDenied: string;
  micUnavailable: string;
  noSpeechDetected: string;
  voiceModeTitle: string;
  voiceModeHint: string;
  closeVoiceMode: string;
  insertVoiceText: string;
  quotaNotice: string;
  appLauncher: string;
  appLauncherSubtitle: string;
  searchApps: string;
  noMatchingApps: string;
  permissionMode: string;
  permissionAsk: string;
  permissionAllow: string;
  permissionDeny: string;
  permissionNote: string;
  allowAndOpen: string;
  openAppNow: string;
  openWebApp: string;
  openLauncherBtn: string;
  addCustomApp: string;
  customAppNamePlaceholder: string;
  customAppPkgPlaceholder: string;
  invalidPackageHint: string;
  appAllowedLabel: string;
  appBlockedLabel: string;
  runtimeNativeBridge: string;
  runtimeAndroidBrowser: string;
  runtimeWebPreview: string;
  categoryAll: string;
  categorySystem: string;
  categoryBrowser: string;
  categoryMedia: string;
  categoryCommunication: string;
  categoryUtility: string;
  voiceCommandsHint: string;
  bgAssistantTitle: string;
  bgAssistantSubtitle: string;
  bgServiceToggleLabel: string;
  bgStateOn: string;
  bgStateOff: string;
  bgTurnOn: string;
  bgTurnOff: string;
  bgActiveHint: string;
  bgInactiveHint: string;
  bgTabPermissions: string;
  bgTabAndroidSetup: string;
  bgPrivacyGuarantee: string;
  bgOverlayTitle: string;
  bgOverlayDesc: string;
  bgOpenOverlaySettings: string;
  bgMicTitle: string;
  bgMicDesc: string;
  bgVoiceConsentLabel: string;
  bgGrantMicBtn: string;
  bgNotifTitle: string;
  bgNotifDesc: string;
  bgAllowNotifBtn: string;
  bgBatteryTitle: string;
  bgBatteryDesc: string;
  bgOpenBatteryBtn: string;
  bgBatteryUnrestricted: string;
  bgBatteryOptimized: string;
  bgPermGranted: string;
  bgPermDenied: string;
  bgPermRequired: string;
  bgPermAndroidOnly: string;
  bgFloatingButtonLabel: string;
  bgOpenFriday: string;
  bgVoiceCommand: string;
  bgEnableVoiceConsent: string;
  bgControlsTitle: string;
  bgLimitationsTitle: string;
  bgLimitationsBody: string;
  starterPrompts: StarterPrompt[];
}

export const TRANSLATIONS: Record<UiLanguage, TranslationDictionary> = {
  en: {
    appName: "FRIDAY",
    newChat: "New chat",
    searchHistory: "Search chats",
    noChatsYet: "Your conversations will appear here.",
    noMatchingChats: "No conversations match your search.",
    today: "Today",
    yesterday: "Yesterday",
    previous7Days: "Previous 7 days",
    older: "Earlier",
    untitledChat: "New conversation",
    deleteChat: "Delete chat",
    renameChat: "Rename chat",
    clearAllHistory: "Clear all history",
    confirmClearAll: "Delete all saved chats?",
    cancel: "Cancel",
    confirm: "Delete",
    settings: "Voice & Language",
    interfaceLanguage: "App language",
    aiReplyLanguage: "Reply language",
    langAuto: "Auto",
    langEnglish: "English",
    langBengali: "বাংলা",
    langHindi: "हिन्दी",
    voiceResponses: "Voice replies",
    autoSpeakVoiceInput: "Speak replies to voice messages",
    autoSpeakAllReplies: "Read all replies aloud",
    continuousVoiceLabel: "Auto-listen for two-way voice",
    voiceProfile: "Assistant voice",
    memorySection: "Personal Memory",
    memoryEmpty: "No saved preferences yet. Add standing instructions or approve suggestions.",
    memoryPlaceholder: "e.g., I'm an Android developer, keep replies concise",
    memoryAdd: "Save",
    memoryApprovalTitle: "Save to FRIDAY memory?",
    memoryApprove: "Save",
    memoryDismiss: "Dismiss",
    welcomeHeading: "How can I help today?",
    welcomeSubtitle: "Chat or talk naturally in English, Bengali, or Hindi.",
    inputPlaceholder: "Ask FRIDAY in English, বাংলা, or हिन्दी...",
    send: "Send",
    stop: "Stop",
    startVoiceInput: "Voice input",
    handsFreeVoice: "Voice mode",
    recording: "Listening...",
    transcribing: "Transcribing audio...",
    thinking: "Thinking...",
    listening: "Listening",
    speaking: "Speaking",
    tapToSpeak: "Tap microphone to speak",
    tapToStop: "Tap to finish speaking",
    copy: "Copy",
    copied: "Copied",
    listen: "Listen",
    stopAudio: "Stop",
    loadingAudio: "Preparing voice...",
    regenerate: "Retry",
    voiceTag: "Voice",
    you: "You",
    micPermissionDenied: "Microphone access was denied. Enable microphone permission in your browser settings to use voice input.",
    micUnavailable: "No microphone was found on this device.",
    noSpeechDetected: "Could not hear any speech. Please try speaking again.",
    voiceModeTitle: "Voice Conversation",
    voiceModeHint: "Speak naturally in English, Bengali, or Hindi",
    closeVoiceMode: "Close voice mode",
    insertVoiceText: "Insert into chat box",
    quotaNotice: "Free-tier AI usage limit reached. Requests are paused so no paid charges occur.",
    appLauncher: "App Launcher",
    appLauncherSubtitle: "Launch installed Android apps via official Android Intents",
    searchApps: "Search installed apps or package...",
    noMatchingApps: "No applications match your search.",
    permissionMode: "App Control Permission",
    permissionAsk: "Ask every time",
    permissionAllow: "Allow permitted",
    permissionDeny: "Blocked",
    permissionNote: "FRIDAY only opens apps with your permission using official Android Intents.",
    allowAndOpen: "Allow & Open",
    openAppNow: "Open App",
    openWebApp: "Open Web Version",
    openLauncherBtn: "Open App Launcher",
    addCustomApp: "Add Installed Android App",
    customAppNamePlaceholder: "App name (e.g., Telegram)",
    customAppPkgPlaceholder: "Package (e.g., org.telegram.messenger)",
    invalidPackageHint: "Enter a valid Android package name like com.example.app",
    appAllowedLabel: "Permitted",
    appBlockedLabel: "Blocked",
    runtimeNativeBridge: "Android Native Bridge",
    runtimeAndroidBrowser: "Android Intent URI",
    runtimeWebPreview: "Web Preview (Intent Ready)",
    categoryAll: "All",
    categorySystem: "System",
    categoryBrowser: "Browser",
    categoryMedia: "Media",
    categoryCommunication: "Social",
    categoryUtility: "Utilities",
    voiceCommandsHint: "Try: \"Friday, open Chrome\", \"Friday, open YouTube\", or \"ফ্রাইডে, সেটিংস খোলো\"",
    bgAssistantTitle: "Background Assistant",
    bgAssistantSubtitle: "Floating FRIDAY button, Android Foreground Service & permissions",
    bgServiceToggleLabel: "Background Service & Floating Button",
    bgStateOn: "ON",
    bgStateOff: "OFF",
    bgTurnOn: "Turn ON",
    bgTurnOff: "Turn OFF",
    bgActiveHint: "Draggable floating FRIDAY button is active on the right side of the screen.",
    bgInactiveHint: "Service is stopped and the floating button is hidden.",
    bgTabPermissions: "Permissions & Controls",
    bgTabAndroidSetup: "Android Setup & Manifest",
    bgPrivacyGuarantee: "FRIDAY never secretly records audio or turns on the microphone in the background. Voice capture starts only when you explicitly tap.",
    bgOverlayTitle: "Overlay Permission (Display over apps)",
    bgOverlayDesc: "Uses Android's official SYSTEM_ALERT_WINDOW setting so the draggable circular FRIDAY button can stay accessible over other apps.",
    bgOpenOverlaySettings: "Open Overlay Settings",
    bgMicTitle: "Microphone Permission & Consent",
    bgMicDesc: "Required for explicit tap-to-speak voice commands. You remain in full control and can revoke anytime.",
    bgVoiceConsentLabel: "Allow tap-to-speak voice commands from floating button",
    bgGrantMicBtn: "Check / Request Microphone",
    bgNotifTitle: "Notification Controls (Start / Stop)",
    bgNotifDesc: "Keeps a persistent low-priority Android Foreground Service notification with quick Open, Voice, and Stop controls.",
    bgAllowNotifBtn: "Allow Notifications",
    bgBatteryTitle: "Battery Optimization",
    bgBatteryDesc: "Android and OEM battery savers may stop background services. Set FRIDAY to Unrestricted in Android battery settings for reliable availability.",
    bgOpenBatteryBtn: "Battery Optimization Settings",
    bgBatteryUnrestricted: "Unrestricted",
    bgBatteryOptimized: "Optimized",
    bgPermGranted: "Granted",
    bgPermDenied: "Denied",
    bgPermRequired: "Action needed",
    bgPermAndroidOnly: "Android APK",
    bgFloatingButtonLabel: "Draggable FRIDAY floating assistant button",
    bgOpenFriday: "Open FRIDAY",
    bgVoiceCommand: "Voice Command",
    bgEnableVoiceConsent: "Enable Voice Consent",
    bgControlsTitle: "Background Controls",
    bgLimitationsTitle: "Android OS & Browser Notes",
    bgLimitationsBody: "In a browser preview, turning this ON activates the live draggable floating FRIDAY button inside the app. Drawing over other Android apps and running a persistent Foreground Service activate automatically when packaged using the included Kotlin files in /android/.",
    starterPrompts: [
      {
        title: "Plan my day",
        subtitle: "Balanced schedule for focus",
        prompt: "Help me organize a productive daily routine for coding, learning, and evening rest.",
      },
      {
        title: "Debug & explain code",
        subtitle: "Clear technical breakdown",
        prompt: "Explain how Android Jetpack Compose state hoisting works with a concise Kotlin example.",
      },
      {
        title: "Brainstorm ideas",
        subtitle: "Practical creative thinking",
        prompt: "Give me 5 smart feature ideas to make a personal Android AI assistant genuinely useful every day.",
      },
      {
        title: "Draft a message",
        subtitle: "Clear, polite writing",
        prompt: "Help me write a brief, polite message to reschedule tomorrow's project meeting to 4 PM.",
      },
    ],
  },
  bn: {
    appName: "FRIDAY",
    newChat: "নতুন চ্যাট",
    searchHistory: "চ্যাট খুঁজুন",
    noChatsYet: "আপনার কথোপকথনগুলো এখানে জমা থাকবে।",
    noMatchingChats: "কোনো চ্যাট খুঁজে পাওয়া যায়নি।",
    today: "আজ",
    yesterday: "গতকাল",
    previous7Days: "গত ৭ দিন",
    older: "পুরোনো",
    untitledChat: "নতুন কথোপকথন",
    deleteChat: "চ্যাট মুছুন",
    renameChat: "নাম পরিবর্তন",
    clearAllHistory: "সব ইতিহাস মুছুন",
    confirmClearAll: "সব সংরক্ষিত চ্যাট মুছে ফেলবেন?",
    cancel: "বাতিল",
    confirm: "মুছুন",
    settings: "ভয়েস ও ভাষা",
    interfaceLanguage: "অ্যাপের ভাষা",
    aiReplyLanguage: "উত্তরের ভাষা",
    langAuto: "অটো",
    langEnglish: "English",
    langBengali: "বাংলা",
    langHindi: "हिन्दी",
    voiceResponses: "ভয়েস উত্তর",
    autoSpeakVoiceInput: "ভয়েস প্রশ্নের উত্তর পড়ে শোনাও",
    autoSpeakAllReplies: "সব উত্তরই পড়ে শোনাও",
    continuousVoiceLabel: "টানা কথোপকথন (অটো লিসেন)",
    voiceProfile: "কণ্ঠস্বর",
    memorySection: "ব্যক্তিগত মেমোরি",
    memoryEmpty: "এখনো কোনো পছন্দ বা নির্দেশনা সংরক্ষিত নেই।",
    memoryPlaceholder: "যেমন: আমি অ্যান্ড্রয়েড ডেভেলপার, উত্তর সংক্ষিপ্ত রেখো",
    memoryAdd: "সংরক্ষণ",
    memoryApprovalTitle: "FRIDAY মেমোরিতে সংরক্ষণ করবেন?",
    memoryApprove: "সংরক্ষণ করুন",
    memoryDismiss: "বাদ দিন",
    welcomeHeading: "আজ কীভাবে সাহায্য করতে পারি?",
    welcomeSubtitle: "বাংলা, ইংরেজি বা হিন্দিতে স্বাভাবিকভাবে চ্যাট অথবা কথা বলুন।",
    inputPlaceholder: "বাংলা, English বা हिन्दी-তে FRIDAY-কে জিজ্ঞেস করুন...",
    send: "পাঠান",
    stop: "থামান",
    startVoiceInput: "ভয়েস ইনপুট",
    handsFreeVoice: "ভয়েস মোড",
    recording: "শুনছি...",
    transcribing: "কথা লেখা হচ্ছে...",
    thinking: "ভাবছি...",
    listening: "শুনছি",
    speaking: "বলছি",
    tapToSpeak: "কথা বলতে মাইক্রোফোনে ট্যাপ করুন",
    tapToStop: "শেষ করতে আবার ট্যাপ করুন",
    copy: "কপি",
    copied: "কপি হয়েছে",
    listen: "শুনুন",
    stopAudio: "থামান",
    loadingAudio: "ভয়েস তৈরি হচ্ছে...",
    regenerate: "আবার চেষ্টা",
    voiceTag: "ভয়েস",
    you: "আপনি",
    micPermissionDenied: "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ভয়েস ব্যবহার করতে ব্রাউজার সেটিংস থেকে মাইক্রোফোন চালু করুন।",
    micUnavailable: "এই ডিভাইসে কোনো মাইক্রোফোন পাওয়া যায়নি।",
    noSpeechDetected: "কোনো কথা শোনা যায়নি। অনুগ্রহ করে আবার বলুন।",
    voiceModeTitle: "ভয়েস কথোপকথন",
    voiceModeHint: "বাংলা, ইংরেজি বা হিন্দিতে স্বাভাবিকভাবে কথা বলুন",
    closeVoiceMode: "ভয়েস মোড বন্ধ করুন",
    insertVoiceText: "চ্যাট বক্সে লিখুন",
    quotaNotice: "ফ্রি-টিয়ার AI ব্যবহারের সীমা শেষ হয়েছে। কোনো খরচ এড়াতে অনুরোধ সাময়িকভাবে থামানো হয়েছে।",
    appLauncher: "অ্যাপ লঞ্চার",
    appLauncherSubtitle: "অফিশিয়াল অ্যান্ড্রয়েড ইন্টেন্টের মাধ্যমে ইনস্টল করা অ্যাপ খুলুন",
    searchApps: "অ্যাপ বা প্যাকেজের নাম খুঁজুন...",
    noMatchingApps: "কোনো অ্যাপ খুঁজে পাওয়া যায়নি।",
    permissionMode: "অ্যাপ কন্ট্রোল অনুমতি",
    permissionAsk: "প্রতিবার জিজ্ঞেস করো",
    permissionAllow: "অনুমোদিত অ্যাপ খুলবে",
    permissionDeny: "বন্ধ রাখো",
    permissionNote: "FRIDAY কখনো আপনার অনুমতি ছাড়া কোনো অ্যাপ খোলে না এবং অ্যান্ড্রয়েড নিরাপত্তা মেনে চলে।",
    allowAndOpen: "অনুমতি দিন ও খুলুন",
    openAppNow: "অ্যাপ খুলুন",
    openWebApp: "ওয়েব ভার্সন খুলুন",
    openLauncherBtn: "অ্যাপ লঞ্চার খুলুন",
    addCustomApp: "অন্যান্য অ্যান্ড্রয়েড অ্যাপ যোগ করুন",
    customAppNamePlaceholder: "অ্যাপের নাম (যেমন: Telegram)",
    customAppPkgPlaceholder: "প্যাকেজ (যেমন: org.telegram.messenger)",
    invalidPackageHint: "সঠিক অ্যান্ড্রয়েড প্যাকেজ নাম দিন (যেমন: com.example.app)",
    appAllowedLabel: "অনুমোদিত",
    appBlockedLabel: "বন্ধ",
    runtimeNativeBridge: "অ্যান্ড্রয়েড নেটিভ ব্রিজ",
    runtimeAndroidBrowser: "অ্যান্ড্রয়েড ইন্টেন্ট URI",
    runtimeWebPreview: "ওয়েব প্রিভিউ (ইন্টেন্ট প্রস্তুত)",
    categoryAll: "সব",
    categorySystem: "সিস্টেম",
    categoryBrowser: "ব্রাউজার",
    categoryMedia: "মিডিয়া",
    categoryCommunication: "যোগাযোগ",
    categoryUtility: "টুলস",
    voiceCommandsHint: "বলুন: \"ফ্রাইডে, ক্রোম খোলো\", \"ইউটিউব খোলো\", \"ক্যালকুলেটর খোলো\" অথবা \"সেটিংস খোলো\"",
    bgAssistantTitle: "ব্যাকগ্রাউন্ড অ্যাসিস্ট্যান্ট",
    bgAssistantSubtitle: "ফ্লোটিং FRIDAY বাটন, অ্যান্ড্রয়েড ফোরগ্রাউন্ড সার্ভিস ও অনুমতি",
    bgServiceToggleLabel: "ব্যাকগ্রাউন্ড সার্ভিস ও ফ্লোটিং বাটন",
    bgStateOn: "চালু",
    bgStateOff: "বন্ধ",
    bgTurnOn: "চালু করুন",
    bgTurnOff: "বন্ধ করুন",
    bgActiveHint: "ড্র্যাগযোগ্য ফ্লোটিং FRIDAY বাটন স্ক্রিনের ডান পাশে সক্রিয় রয়েছে।",
    bgInactiveHint: "ব্যাকগ্রাউন্ড সার্ভিস বন্ধ আছে এবং ফ্লোটিং বাটন লুকানো আছে।",
    bgTabPermissions: "অনুমতি ও কন্ট্রোল",
    bgTabAndroidSetup: "অ্যান্ড্রয়েড সেটআপ ও ম্যানিফেস্ট",
    bgPrivacyGuarantee: "FRIDAY কখনো গোপনে অডিও রেকর্ড করে না বা আপনার অনুমতি ছাড়া মাইক্রোফোন চালু করে না। শুধুমাত্র আপনি ট্যাপ করলেই ভয়েস চালু হয়।",
    bgOverlayTitle: "ওভারলে অনুমতি (অন্য অ্যাপের উপরে প্রদর্শন)",
    bgOverlayDesc: "অ্যান্ড্রয়েডের অফিসিয়াল SYSTEM_ALERT_WINDOW ব্যবহার করে অন্য অ্যাপ চলাকালীন ফ্লোটিং FRIDAY বাটন দেখানো হয়।",
    bgOpenOverlaySettings: "ওভারলে সেটিংস খুলুন",
    bgMicTitle: "মাইক্রোফোন অনুমতি ও সম্মতি",
    bgMicDesc: "ট্যাপ করে ভয়েস কমান্ড বলার জন্য প্রয়োজন। আপনি যেকোনো সময় অনুমতি বন্ধ করতে পারেন।",
    bgVoiceConsentLabel: "ফ্লোটিং বাটন থেকে ট্যাপ-টু-স্পিক ভয়েস কমান্ডের অনুমতি দিন",
    bgGrantMicBtn: "মাইক্রোফোন অনুমতি যাচাই করুন",
    bgNotifTitle: "নোটিফিকেশন কন্ট্রোল (চালু / বন্ধ)",
    bgNotifDesc: "অ্যান্ড্রয়েড ফোরগ্রাউন্ড সার্ভিস নোটিফিকেশন থেকে সরাসরি Open, Voice এবং Stop কন্ট্রোল পাওয়া যায়।",
    bgAllowNotifBtn: "নোটিফিকেশন অনুমতি দিন",
    bgBatteryTitle: "ব্যাটারি অপটিমাইজেশন",
    bgBatteryDesc: "অ্যান্ড্রয়েড ব্যাটারি সেভার ব্যাকগ্রাউন্ড সার্ভিস বন্ধ করে দিতে পারে। নিরবচ্ছিন্ন সেবার জন্য FRIDAY-কে Unrestricted সেট করুন।",
    bgOpenBatteryBtn: "ব্যাটারি সেটিংস খুলুন",
    bgBatteryUnrestricted: "Unrestricted",
    bgBatteryOptimized: "Optimized",
    bgPermGranted: "অনুমোদিত",
    bgPermDenied: "বাতিল",
    bgPermRequired: "অনুমতি প্রয়োজন",
    bgPermAndroidOnly: "অ্যান্ড্রয়েড APK",
    bgFloatingButtonLabel: "ড্র্যাগযোগ্য FRIDAY ফ্লোটিং বাটন",
    bgOpenFriday: "FRIDAY খুলুন",
    bgVoiceCommand: "ভয়েস কমান্ড",
    bgEnableVoiceConsent: "ভয়েস অনুমতি চালু করুন",
    bgControlsTitle: "ব্যাকগ্রাউন্ড কন্ট্রোল",
    bgLimitationsTitle: "অ্যান্ড্রয়েড ও ব্রাউজার সীমাবদ্ধতা",
    bgLimitationsBody: "ব্রাউজারে এটি চালু করলে অ্যাপের ভেতরে লাইভ ড্র্যাগযোগ্য ফ্লোটিং FRIDAY বাটন কাজ করে। অন্যান্য অ্যাপের উপরে ওভারলে এবং সিস্টেম ফোরগ্রাউন্ড সার্ভিস /android/ ফোল্ডারের Kotlin ফাইলসহ অ্যান্ড্রয়েড APK-তে স্বয়ংক্রিয়ভাবে চালু হয়।",
    starterPrompts: [
      {
        title: "দৈনিক রুটিন তৈরি",
        subtitle: "পড়াশোনা ও কাজের ভারসাম্য",
        prompt: "পড়াশোনা, কোডিং অনুশীলন এবং বিকেলের ব্যায়ামের জন্য একটি বাস্তবসম্মত দৈনিক রুটিন তৈরি করে দাও।",
      },
      {
        title: "সহজ ব্যাখ্যা",
        subtitle: "ধাপে ধাপে ধারণা বোঝা",
        prompt: "অ্যান্ড্রয়েড অ্যাপ কীভাবে ব্যাকগ্রাউন্ডে কাজ করে তা সহজ বাংলায় ধাপে ধাপে বুঝিয়ে দাও।",
      },
      {
        title: "নতুন আইডিয়া",
        subtitle: "কাজের ও প্রজেক্টের পরিকল্পনা",
        prompt: "দৈনন্দিন জীবন সহজ করার জন্য একটি পার্সোনাল AI অ্যাসিস্ট্যান্টের ৫টি দারুণ ফিচার আইডিয়া দাও।",
      },
      {
        title: "ইমেইল লেখা",
        subtitle: "সংক্ষিপ্ত ও মার্জিত চিঠি",
        prompt: "অফিস থেকে দুই দিনের ছুটির আবেদন জানিয়ে একটি মার্জিত বাংলা ইমেইল লিখে দাও।",
      },
    ],
  },
  hi: {
    appName: "FRIDAY",
    newChat: "नई चैट",
    searchHistory: "चैट खोजें",
    noChatsYet: "आपकी बातचीत यहाँ दिखाई देगी।",
    noMatchingChats: "कोई मिलती-जुलती चैट नहीं मिली।",
    today: "आज",
    yesterday: "कल",
    previous7Days: "पिछले 7 दिन",
    older: "पुरानी",
    untitledChat: "नई बातचीत",
    deleteChat: "चैट हटाएँ",
    renameChat: "नाम बदलें",
    clearAllHistory: "सारा इतिहास हटाएँ",
    confirmClearAll: "सभी सहेजी गई चैट हटाएँ?",
    cancel: "रद्द करें",
    confirm: "हटाएँ",
    settings: "वॉइस और भाषा",
    interfaceLanguage: "ऐप की भाषा",
    aiReplyLanguage: "जवाब की भाषा",
    langAuto: "ऑटो",
    langEnglish: "English",
    langBengali: "বাংলা",
    langHindi: "हिन्दी",
    voiceResponses: "वॉइस जवाब",
    autoSpeakVoiceInput: "वॉइस सवालों का जवाब बोलकर सुनाएँ",
    autoSpeakAllReplies: "सभी जवाब बोलकर सुनाएँ",
    continuousVoiceLabel: "लगातार बातचीत (ऑटो लिसन)",
    voiceProfile: "आवाज़ चुनें",
    memorySection: "पर्सनल मेमोरी",
    memoryEmpty: "अभी कोई पसंद या निर्देश सहेजा नहीं गया है।",
    memoryPlaceholder: "जैसे: मैं एंड्रॉइड डेवलपर हूँ, जवाब संक्षिप्त रखें",
    memoryAdd: "सहेजें",
    memoryApprovalTitle: "FRIDAY मेमोरी में सहेजें?",
    memoryApprove: "सहेजें",
    memoryDismiss: "छोड़ें",
    welcomeHeading: "आज मैं आपकी क्या मदद कर सकता हूँ?",
    welcomeSubtitle: "हिंदी, बांग्ला या अंग्रेज़ी में स्वाभाविक बातचीत करें या बोलें।",
    inputPlaceholder: "हिन्दी, বাংলা या English में FRIDAY से पूछें...",
    send: "भेजें",
    stop: "रोकें",
    startVoiceInput: "वॉइस इनपुट",
    handsFreeVoice: "वॉइस मोड",
    recording: "सुन रहा हूँ...",
    transcribing: "आवाज़ को टेक्स्ट में बदला जा रहा है...",
    thinking: "सोच रहा हूँ...",
    listening: "सुन रहा हूँ",
    speaking: "बोल रहा हूँ",
    tapToSpeak: "बोलने के लिए माइक्रोफ़ोन पर टैप करें",
    tapToStop: "रुकने के लिए फिर टैप करें",
    copy: "कॉपी",
    copied: "कॉपी हो गया",
    listen: "सुनें",
    stopAudio: "रोकें",
    loadingAudio: "आवाज़ तैयार हो रही है...",
    regenerate: "फिर कोशिश करें",
    voiceTag: "वॉइस",
    you: "आप",
    micPermissionDenied: "माइक्रोफ़ोन की अनुमति नहीं मिली। वॉइस उपयोग करने के लिए ब्राउज़र सेटिंग्स में माइक्रोफ़ोन चालू करें।",
    micUnavailable: "इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला।",
    noSpeechDetected: "कोई आवाज़ सुनाई नहीं दी। कृपया फिर से बोलें।",
    voiceModeTitle: "वॉइस बातचीत",
    voiceModeHint: "हिंदी, बांग्ला या अंग्रेज़ी में स्वाभाविक रूप से बोलें",
    closeVoiceMode: "वॉइस मोड बंद करें",
    insertVoiceText: "चैट बॉक्स में लिखें",
    quotaNotice: "फ्री-टियर AI उपयोग की सीमा पूरी हो गई है। किसी शुल्क से बचने के लिए अनुरोध रोक दिए गए हैं।",
    appLauncher: "ऐप लॉन्चर",
    appLauncherSubtitle: "आधिकारिक एंड्रॉइड इंटेंट के ज़रिए इंस्टॉल किए गए ऐप्स खोलें",
    searchApps: "ऐप या पैकेज खोजें...",
    noMatchingApps: "कोई ऐप नहीं मिला।",
    permissionMode: "ऐप कंट्रोल अनुमति",
    permissionAsk: "हर बार पूछें",
    permissionAllow: "अनुमत ऐप्स खोलें",
    permissionDeny: "बंद रखें",
    permissionNote: "FRIDAY आपकी अनुमति के बिना कोई ऐप नहीं खोलता और आधिकारिक एंड्रॉइड सुरक्षा का पालन करता है।",
    allowAndOpen: "अनुमति दें और खोलें",
    openAppNow: "ऐप खोलें",
    openWebApp: "वेब वर्ज़न खोलें",
    openLauncherBtn: "ऐप लॉन्चर खोलें",
    addCustomApp: "कस्टम एंड्रॉइड ऐप जोड़ें",
    customAppNamePlaceholder: "ऐप का नाम (जैसे: Telegram)",
    customAppPkgPlaceholder: "पैकेज (जैसे: org.telegram.messenger)",
    invalidPackageHint: "मान्य एंड्रॉइड पैकेज नाम दर्ज करें (जैसे: com.example.app)",
    appAllowedLabel: "अनुमत",
    appBlockedLabel: "अवरुद्ध",
    runtimeNativeBridge: "एंड्रॉइड नेटिव ब्रिज",
    runtimeAndroidBrowser: "एंड्रॉइड इंटेंट URI",
    runtimeWebPreview: "वेब प्रीव्यू (इंटेंट तैयार)",
    categoryAll: "सभी",
    categorySystem: "सिस्टम",
    categoryBrowser: "ब्राउज़र",
    categoryMedia: "मीडिया",
    categoryCommunication: "कम्युनिकेशन",
    categoryUtility: "यूटिलिटी",
    voiceCommandsHint: "बोलें: \"Friday, open Chrome\", \"यूट्यूब खोलो\", या \"सेटिंग्स खोलो\"",
    bgAssistantTitle: "बैकग्राउंड असिस्टेंट",
    bgAssistantSubtitle: "फ़्लोटिंग FRIDAY बटन, एंड्रॉइड फ़ोरग्राउंड सर्विस और अनुमतियाँ",
    bgServiceToggleLabel: "बैकग्राउंड सर्विस और फ़्लोटिंग बटन",
    bgStateOn: "चालू",
    bgStateOff: "बंद",
    bgTurnOn: "चालू करें",
    bgTurnOff: "बंद करें",
    bgActiveHint: "ड्रैग करने योग्य फ़्लोटिंग FRIDAY बटन स्क्रीन के दाईं ओर सक्रिय है।",
    bgInactiveHint: "बैकग्राउंड सर्विस बंद है और फ़्लोटिंग बटन छिपा हुआ है।",
    bgTabPermissions: "अनुमतियाँ और नियंत्रण",
    bgTabAndroidSetup: "एंड्रॉइड सेटअप और मैनिफेस्ट",
    bgPrivacyGuarantee: "FRIDAY कभी भी चुपचाप ऑडियो रिकॉर्ड नहीं करता या आपकी सहमति के बिना माइक्रोफ़ोन चालू नहीं करता।",
    bgOverlayTitle: "ओवरले अनुमति (अन्य ऐप्स के ऊपर दिखाएँ)",
    bgOverlayDesc: "आधिकारिक Android SYSTEM_ALERT_WINDOW के ज़रिए अन्य ऐप्स इस्तेमाल करते समय फ़्लोटिंग FRIDAY बटन उपलब्ध रहता है।",
    bgOpenOverlaySettings: "ओवरले सेटिंग्स खोलें",
    bgMicTitle: "माइक्रोफ़ोन अनुमति और सहमति",
    bgMicDesc: "टैप करके वॉइस कमांड देने के लिए आवश्यक। आप इसे कभी भी बंद कर सकते हैं।",
    bgVoiceConsentLabel: "फ़्लोटिंग बटन से टैप-टू-स्पीक वॉइस कमांड की अनुमति दें",
    bgGrantMicBtn: "माइक्रोफ़ोन अनुमति जाँचें",
    bgNotifTitle: "नोटिफिकेशन कंट्रोल (स्टार्ट / स्टॉप)",
    bgNotifDesc: "एंड्रॉइड फ़ोरग्राउंड नोटिफिकेशन में Open, Voice और Stop बटन उपलब्ध रहते हैं।",
    bgAllowNotifBtn: "नोटिफिकेशन की अनुमति दें",
    bgBatteryTitle: "बैटरी ऑप्टिमाइज़ेशन",
    bgBatteryDesc: "बैकग्राउंड में बिना रुके चलने के लिए Android बैटरी सेटिंग्स में FRIDAY को Unrestricted चुनें।",
    bgOpenBatteryBtn: "बैटरी सेटिंग्स खोलें",
    bgBatteryUnrestricted: "Unrestricted",
    bgBatteryOptimized: "Optimized",
    bgPermGranted: "अनुमत",
    bgPermDenied: "अस्वीकृत",
    bgPermRequired: "अनुमति आवश्यक",
    bgPermAndroidOnly: "एंड्रॉइड APK",
    bgFloatingButtonLabel: "ड्रैग करने योग्य FRIDAY फ़्लोटिंग बटन",
    bgOpenFriday: "FRIDAY खोलें",
    bgVoiceCommand: "वॉइस कमांड",
    bgEnableVoiceConsent: "वॉइस सहमति चालू करें",
    bgControlsTitle: "बैकग्राउंड कंट्रोल",
    bgLimitationsTitle: "एंड्रॉइड और ब्राउज़र नोट्स",
    bgLimitationsBody: "ब्राउज़र में इसे चालू करने पर ऐप के अंदर लाइव ड्रैग करने योग्य फ़्लोटिंग FRIDAY बटन सक्रिय होता है। अन्य ऐप्स के ऊपर सिस्टम-वाइड ओवरले और फ़ोरग्राउंड सर्विस /android/ की Kotlin फ़ाइलों के साथ Android APK में अपने-आप काम करती है।",
    starterPrompts: [
      {
        title: "दिन की योजना बनाएँ",
        subtitle: "पढ़ाई और काम का संतुलन",
        prompt: "कोडिंग अभ्यास, पढ़ाई और शाम की फिटनेस के लिए एक व्यावहारिक दैनिक रूटीन बनाने में मेरी मदद करो।",
      },
      {
        title: "आसान तकनीकी समझ",
        subtitle: "कदम-दर-कदम स्पष्टीकरण",
        prompt: "एंड्रॉइड में API कैसे काम करता है और डेटा कैसे लोड होता है, आसान हिंदी में समझाओ।",
      },
      {
        title: "नए आइडिया सोचें",
        subtitle: "रचनात्मक और उपयोगी सुझाव",
        prompt: "एक पर्सनल AI असिस्टेंट को रोज़मर्रा के कामों के लिए और ज़्यादा उपयोगी बनाने के 5 बेहतरीन आइडिया बताओ।",
      },
      {
        title: "प्रोफेशनल संदेश लिखें",
        subtitle: "संक्षिप्त और विनम्र ड्राफ्ट",
        prompt: "कल की मीटिंग को शाम 4 बजे शिफ्ट करने के लिए एक संक्षिप्त और विनम्र हिंदी संदेश लिखो।",
      },
    ],
  },
};
