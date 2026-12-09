import type { AndroidAppEntry } from "./androidLauncher";

export type CommandLanguage = "en" | "bn" | "hi";

export type ParsedAppCommand =
  | {
      kind: "open-app";
      language: CommandLanguage;
      requestedName: string;
      matchedApp: AndroidAppEntry | null;
      originalText: string;
    }
  | {
      kind: "open-launcher";
      language: CommandLanguage;
      originalText: string;
    }
  | {
      kind: "background-toggle";
      language: CommandLanguage;
      enable: boolean;
      originalText: string;
    };

function detectCommandLanguage(text: string): CommandLanguage {
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  return "en";
}

/**
 * Rejects informational questions so commands like "How do I open Settings?"
 * or "কীভাবে ক্রোম খুলবো?" are answered by the Gemini AI Brain instead of
 * triggering the App Launcher.
 */
function looksLikeQuestion(text: string): boolean {
  const lower = text.toLowerCase().trim();
  if (lower.includes("?")) return true;
  if (
    /^(how|why|what|when|where|who|which|can you explain|tell me why|explain|describe)\b/i.test(
      lower
    )
  ) {
    return true;
  }
  if (/(কীভাবে|কিভাবে|কেন|কখন|কোথায়|কোথায়|বলতে পারো|ব্যাখ্যা)/.test(text)) {
    return true;
  }
  if (/(कैसे|क्यों|कब|कहाँ|बताओ कि|समझाओ)/.test(text)) {
    return true;
  }
  return false;
}

function stripWakeWord(text: string): string {
  return text
    .trim()
    .replace(
      /^(?:(?:hey|hi|ok|okay|hello|yo)\s+)?(?:friday|ফ্রাইডে|ফ্রাইডে,?|फ्राइडे|फ्राइडे,?)\s*[,.:!–—-]?\s*/i,
      ""
    )
    .replace(
      /^(?:please|plz|kindly|can you|could you|would you|দয়া করে|দয়া করে|প্লিজ|অনুগ্রহ করে|कृपया|प्लीज़)\s+/i,
      ""
    )
    .trim();
}

function normalizeQuery(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.!?,;:"'`()[\]{}।]+/g, " ")
    .replace(
      /\b(the|my|app|application|please|now|for me|on my phone|অ্যাপ|অ্যাপটি|অ্যাপটা|এপ|এপটা|ফোনের|আমার|একটু|দাও|ऐप|एप्लिकेशन|मेरा|प्लीज)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

function findMatchingApp(
  requestedName: string,
  catalog: AndroidAppEntry[]
): AndroidAppEntry | null {
  const norm = normalizeQuery(requestedName);
  if (!norm) return null;

  // 1. Exact match on name, localized names, packageName, or alias
  for (const app of catalog) {
    const candidates = [
      app.name,
      app.bengaliName,
      app.hindiName,
      app.packageName,
      ...app.aliases,
    ].map((c) => normalizeQuery(c));

    if (candidates.includes(norm)) {
      return app;
    }
  }

  // 2. Whole-word / token match for natural speech variations (prevents "photoshop" matching "photos")
  const normTokens = norm.split(" ").filter(Boolean);
  let bestMatch: { app: AndroidAppEntry; score: number } | null = null;
  for (const app of catalog) {
    const candidates = [
      app.name,
      app.bengaliName,
      app.hindiName,
      ...app.aliases,
    ]
      .map((c) => normalizeQuery(c))
      .filter(Boolean);

    for (const candidate of candidates) {
      if (candidate.length < 2) continue;
      if (norm === candidate) {
        return app;
      }
      const candTokens = candidate.split(" ").filter(Boolean);
      const allCandInNorm = candTokens.every((t) => normTokens.includes(t));
      const allNormInCand = normTokens.every((t) => candTokens.includes(t));
      if (allCandInNorm || allNormInCand) {
        const score =
          Math.min(normTokens.length, candTokens.length) /
          Math.max(normTokens.length, candTokens.length);
        if (score >= 0.5 && (!bestMatch || score > bestMatch.score)) {
          bestMatch = { app, score };
        }
      }
    }
  }

  return bestMatch ? bestMatch.app : null;
}

/**
 * Parses English, Bengali, Banglish, and Hindi voice/text commands for
 * opening installed Android applications or the App Launcher.
 * Returns null if the message is a regular AI conversation prompt.
 */
export function parsePhoneControlCommand(
  rawText: string,
  catalog: AndroidAppEntry[]
): ParsedAppCommand | null {
  const trimmed = rawText.trim();
  if (!trimmed || trimmed.length > 140) return null;
  if (looksLikeQuestion(trimmed)) return null;

  const language = detectCommandLanguage(trimmed);
  const body = stripWakeWord(trimmed).replace(/[.!।]+$/, "").trim();
  if (!body) return null;

  // Check for Background Assistant ON/OFF commands
  const bgEnablePatterns = [
    /^(?:turn\s+on|enable|start|activate)\s+(?:the\s+)?(?:background\s+assistant|background\s+mode|floating\s+button|floating\s+assistant)$/i,
    /^(?:ব্যাকগ্রাউন্ড\s*অ্যাসিস্ট্যান্ট|ব্যাকগ্রাউন্ড\s*মোড|ফ্লোটিং\s*বাটন)\s*(?:চালু\s*করো|চালু\s*করুন|অন\s*করো|অন\s*করুন)$/,
    /^(?:बैकग्राउंड\s*असिस्टेंट|बैकग्राउंड\s*मोड|फ़्लोटिंग\s*बटन)\s*(?:चालू\s*करो|ऑन\s*करो|शुरू\s*करो)$/,
  ];
  if (bgEnablePatterns.some((re) => re.test(body))) {
    return {
      kind: "background-toggle",
      language,
      enable: true,
      originalText: trimmed,
    };
  }

  const bgDisablePatterns = [
    /^(?:turn\s+off|disable|stop|deactivate)\s+(?:the\s+)?(?:background\s+assistant|background\s+mode|floating\s+button|floating\s+assistant)$/i,
    /^(?:ব্যাকগ্রাউন্ড\s*অ্যাসিস্ট্যান্ট|ব্যাকগ্রাউন্ড\s*মোড|ফ্লোটিং\s*বাটন)\s*(?:বন্ধ\s*করো|বন্ধ\s*করুন|অফ\s*করো|অফ\s*করুন)$/,
    /^(?:बैकग्राउंड\s*असिस्टेंट|बैकग्राउंड\s*मोड|फ़्लोटिंग\s*बटन)\s*(?:बंद\s*करो|ऑफ़\s*करो|रोको)$/,
  ];
  if (bgDisablePatterns.some((re) => re.test(body))) {
    return {
      kind: "background-toggle",
      language,
      enable: false,
      originalText: trimmed,
    };
  }

  // Check for "open app launcher / show installed apps" commands
  const launcherPatterns = [
    /^(?:open|show|view|list|launch)\s+(?:the\s+)?(?:app\s*launcher|installed\s*apps|all\s*apps|my\s*apps|apps)$/i,
    /^(?:অ্যাপ\s*লঞ্চার|ইনস্টল\s*করা\s*অ্যাপ|সব\s*অ্যাপ|আমার\s*অ্যাপগুলো?)\s*(?:খোলো|খুলুন|খোল|দেখাও|দেখান|ওপেন\s*করো|চালু\s*করো)?$/,
    /^(?:ऐप\s*लॉन्चर|इंस्टॉल\s*ऐप्स|सभी\s*ऐप्स|मेरे\s*ऐप्स)\s*(?:खोलो|दिखाओ|ओपन\s*करो)?$/,
  ];
  if (launcherPatterns.some((re) => re.test(body))) {
    return {
      kind: "open-launcher",
      language,
      originalText: trimmed,
    };
  }

  // Extract target app name from English, Bengali, Banglish, or Hindi command forms
  let targetRaw: string | null = null;

  // English prefix: "open Chrome", "launch YouTube", "start Calculator", "run Settings"
  const enPrefix = body.match(
    /^(?:open|launch|start|run|go to)\s+(?:up\s+)?(.+)$/i
  );
  if (enPrefix?.[1]) {
    targetRaw = enPrefix[1].trim();
  }

  // English/Banglish suffix: "Chrome open koro", "YouTube kholo", "Settings chalu koro"
  if (!targetRaw) {
    const banglishSuffix = body.match(
      /^(.+?)\s+(?:open\s+koro|open\s+korun|open\s+kor|kholo|khulun|khol|khule\s+dao|chalu\s+koro|chalu\s+korun|chalao|open\s+karo|khol\s+do)$/i
    );
    if (banglishSuffix?.[1]) {
      targetRaw = banglishSuffix[1].trim();
    }
  }

  // Bengali suffix: "ক্রোম খোলো", "ইউটিউব চালু করো", "ক্যালকুলেটর ওপেন করো", "সেটিংস খুলে দাও"
  if (!targetRaw) {
    const bnSuffix = body.match(
      /^(.+?)\s*(?:খোলো|খুলুন|খোল|খুলে\s*দাও|খুলে\s*দিন|চালু\s*করো|চালু\s*করুন|চালু\s*কর|ওপেন\s*করো|ওপেন\s*করুন|ওপেন\s*কর|চালাও)$/
    );
    if (bnSuffix?.[1]) {
      targetRaw = bnSuffix[1].trim();
    }
  }

  // Bengali prefix: "খোলো ইউটিউব", "চালু করো ক্রোম", "ওপেন করো সেটিংস"
  if (!targetRaw) {
    const bnPrefix = body.match(
      /^(?:খোলো|খুলুন|চালু\s*করো|ওপেন\s*করো)\s+(.+)$/
    );
    if (bnPrefix?.[1]) {
      targetRaw = bnPrefix[1].trim();
    }
  }

  // Hindi suffix: "यूट्यूब खोलो", "क्रोम ओपन करो", "सेटिंग्स चालू करो", "कैलकुलेटर खोल दो"
  if (!targetRaw) {
    const hiSuffix = body.match(
      /^(.+?)\s*(?:खोलो|खोलिए|खोल\s*दो|ओपन\s*करो|ओपन\s*कीजिए|चालू\s*करो|चलाओ)$/
    );
    if (hiSuffix?.[1]) {
      targetRaw = hiSuffix[1].trim();
    }
  }

  if (!targetRaw) return null;

  // Guard against overly long non-app sentences like "open a discussion about quantum physics"
  const wordCount = targetRaw.split(/\s+/).filter(Boolean).length;
  if (wordCount > 4) {
    // Only allow if it still directly matches a known app alias
    const exactMatch = findMatchingApp(targetRaw, catalog);
    if (!exactMatch) return null;
    return {
      kind: "open-app",
      language,
      requestedName: targetRaw,
      matchedApp: exactMatch,
      originalText: trimmed,
    };
  }

  // Avoid matching generic phrases like "open a new file in python" or "open my mind"
  if (
    /^(?:a\s+|an\s+)?(?:conversation|discussion|topic|question|chat|mind|book|door|window|chapter|story|essay|code)\b/i.test(
      targetRaw
    )
  ) {
    return null;
  }

  const matchedApp = findMatchingApp(targetRaw, catalog);

  // If the user explicitly said an app command (e.g. "Friday, open Telegram"),
  // return it even if not in catalog so FRIDAY gives a clear "could not find / open" message
  const cleanedRequested = targetRaw
    .replace(/\b(please|now|for me)\b/gi, "")
    .trim();

  if (!cleanedRequested) return null;

  return {
    kind: "open-app",
    language,
    requestedName: cleanedRequested,
    matchedApp,
    originalText: trimmed,
  };
}
