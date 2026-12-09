import { useMemo, useState } from "react";
import {
  AlertCircle,
  Calculator,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  FolderOpen,
  Globe,
  Grid2x2,
  Image,
  Mail,
  MessageCircle,
  MessageSquare,
  Music,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import {
  buildAndroidIntentUri,
  isSafeWebUrl,
} from "../services/androidLauncher";
import type {
  AndroidAppEntry,
  AppCategory,
  LaunchExecutionResult,
  RuntimeEnvironment,
} from "../services/androidLauncher";
import type { AppControlPermission, UiLanguage } from "../types/chat";

interface AppLauncherModalProps {
  open: boolean;
  t: TranslationDictionary;
  uiLanguage: UiLanguage;
  apps: AndroidAppEntry[];
  runtime: RuntimeEnvironment;
  permissionMode: AppControlPermission;
  isAppAllowed: (appId: string) => boolean;
  onChangePermissionMode: (mode: AppControlPermission) => void;
  onToggleAppAllowed: (appId: string) => void;
  onLaunchApp: (
    app: AndroidAppEntry,
    options?: { userConfirmed?: boolean }
  ) => Promise<LaunchExecutionResult>;
  onAddCustomApp: (input: {
    name: string;
    packageName: string;
    webFallbackUrl?: string;
  }) => { ok: boolean; error?: string };
  onRemoveCustomApp: (id: string) => void;
  onRefreshApps: () => void;
  onClose: () => void;
}

function renderAppIcon(iconKey: AndroidAppEntry["iconKey"]) {
  const cls = "w-5 h-5";
  switch (iconKey) {
    case "chrome":
      return <Globe className={`${cls} text-sky-400`} />;
    case "youtube":
      return <Play className={`${cls} text-rose-400`} />;
    case "calculator":
      return <Calculator className={`${cls} text-emerald-400`} />;
    case "settings":
      return <Settings className={`${cls} text-slate-300`} />;
    case "whatsapp":
      return <MessageCircle className={`${cls} text-emerald-400`} />;
    case "maps":
      return <Compass className={`${cls} text-amber-400`} />;
    case "gmail":
      return <Mail className={`${cls} text-rose-400`} />;
    case "camera":
      return <Camera className={`${cls} text-sky-300`} />;
    case "clock":
      return <Clock className={`${cls} text-indigo-300`} />;
    case "phone":
      return <Phone className={`${cls} text-emerald-400`} />;
    case "messages":
      return <MessageSquare className={`${cls} text-sky-400`} />;
    case "calendar":
      return <Calendar className={`${cls} text-blue-400`} />;
    case "photos":
      return <Image className={`${cls} text-amber-300`} />;
    case "contacts":
      return <Users className={`${cls} text-cyan-400`} />;
    case "files":
      return <FolderOpen className={`${cls} text-amber-400`} />;
    case "playstore":
      return <ShoppingBag className={`${cls} text-teal-400`} />;
    case "spotify":
      return <Music className={`${cls} text-emerald-400`} />;
    default:
      return <Smartphone className={`${cls} text-sky-400`} />;
  }
}

function getLocalizedAppName(app: AndroidAppEntry, lang: UiLanguage): string {
  if (lang === "bn") return app.bengaliName || app.name;
  if (lang === "hi") return app.hindiName || app.name;
  return app.name;
}

export function AppLauncherModal({
  open,
  t,
  uiLanguage,
  apps,
  runtime,
  permissionMode,
  isAppAllowed,
  onChangePermissionMode,
  onToggleAppAllowed,
  onLaunchApp,
  onAddCustomApp,
  onRemoveCustomApp,
  onRefreshApps,
  onClose,
}: AppLauncherModalProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | "all">(
    "all"
  );
  const [confirmingApp, setConfirmingApp] = useState<AndroidAppEntry | null>(
    null
  );
  const [lastFeedback, setLastFeedback] = useState<{
    app: AndroidAppEntry;
    result: LaunchExecutionResult;
  } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPkg, setCustomPkg] = useState("");
  const [customWebUrl, setCustomWebUrl] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((app) => {
      if (selectedCategory !== "all" && app.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.bengaliName.toLowerCase().includes(q) ||
        app.hindiName.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q) ||
        app.aliases.some((alias) => alias.toLowerCase().includes(q))
      );
    });
  }, [apps, search, selectedCategory]);

  if (!open) return null;

  const runtimeLabel =
    runtime === "android-native-bridge"
      ? t.runtimeNativeBridge
      : runtime === "android-browser"
        ? t.runtimeAndroidBrowser
        : t.runtimeWebPreview;

  const categories: Array<{ id: AppCategory | "all"; label: string }> = [
    { id: "all", label: t.categoryAll },
    { id: "system", label: t.categorySystem },
    { id: "browser", label: t.categoryBrowser },
    { id: "media", label: t.categoryMedia },
    { id: "communication", label: t.categoryCommunication },
    { id: "utility", label: t.categoryUtility },
  ];

  const handleRequestLaunch = async (app: AndroidAppEntry) => {
    setLastFeedback(null);
    const allowed = isAppAllowed(app.id);

    if (permissionMode === "denied" || !allowed) {
      setConfirmingApp(app);
      return;
    }

    if (permissionMode === "ask") {
      setConfirmingApp(app);
      return;
    }

    const result = await onLaunchApp(app, { userConfirmed: true });
    setLastFeedback({ app, result });
  };

  const handleConfirmLaunch = async () => {
    if (!confirmingApp) return;
    const target = confirmingApp;
    setConfirmingApp(null);
    const result = await onLaunchApp(target, { userConfirmed: true });
    setLastFeedback({ app: target, result });
  };

  const handleAddCustomSubmit = () => {
    const res = onAddCustomApp({
      name: customName,
      packageName: customPkg,
      webFallbackUrl: customWebUrl,
    });
    if (!res.ok) {
      setAddError(res.error || t.invalidPackageHint);
      return;
    }
    setAddError(null);
    setCustomName("");
    setCustomPkg("");
    setCustomWebUrl("");
    setShowAddForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.appLauncher}
    >
      <div className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-2xl bg-[#111419] border border-white/[0.1] shadow-2xl overflow-hidden text-[#F3F5F8]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center shrink-0">
              <Grid2x2 className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[15px] font-semibold text-white">
                  {t.appLauncher}
                </h2>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#1B212C] border border-white/[0.08] text-[#9BA6B8]">
                  {runtimeLabel}
                </span>
              </div>
              <p className="text-xs text-[#8E97A6] truncate">
                {t.appLauncherSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onRefreshApps}
              aria-label="Refresh installed apps"
              title="Refresh installed apps"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close App Launcher"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Permission Control Bar */}
        <div className="px-4 sm:px-5 py-3 bg-[#151921] border-b border-white/[0.07] space-y-2 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D2DAE6]">
              <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
              <span>{t.permissionMode}</span>
            </div>

            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-[#0D0F12] border border-white/[0.08]">
              {(
                [
                  { id: "ask", label: t.permissionAsk },
                  { id: "granted", label: t.permissionAllow },
                  { id: "denied", label: t.permissionDeny },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangePermissionMode(opt.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                    permissionMode === opt.id
                      ? opt.id === "denied"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-sky-500/20 text-sky-300"
                      : "text-[#8E97A6] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11.5px] text-[#7F8A9C] leading-snug">
            {t.permissionNote} · {t.voiceCommandsHint}
          </p>
        </div>

        {/* Explicit Permission Confirmation Drawer */}
        {confirmingApp && (
          <div className="mx-4 sm:mx-5 mt-3 p-3.5 rounded-xl bg-[#171E29] border border-sky-400/35 space-y-2.5 shrink-0">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#0E1218] border border-white/[0.08] flex items-center justify-center shrink-0">
                {renderAppIcon(confirmingApp.iconKey)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white">
                  {t.allowAndOpen}: {getLocalizedAppName(confirmingApp, uiLanguage)}
                </div>
                <div className="text-[11.5px] font-mono text-[#8E97A6] truncate mt-0.5">
                  {confirmingApp.packageName}
                  {confirmingApp.intentAction ? ` · ${confirmingApp.intentAction}` : ""}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingApp(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#A1AABB] hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmLaunch}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-sky-500 hover:bg-sky-400 text-[#09111A] transition-colors"
              >
                {t.allowAndOpen}
              </button>
            </div>
          </div>
        )}

        {/* Launch Status / Fallback Banner */}
        {lastFeedback && (
          <div
            className={`mx-4 sm:mx-5 mt-3 p-3 rounded-xl border text-xs flex flex-col gap-2 shrink-0 ${
              lastFeedback.result.status === "launched"
                ? "bg-emerald-950/35 border-emerald-500/30 text-emerald-200"
                : "bg-amber-950/30 border-amber-500/30 text-amber-100"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                {lastFeedback.result.status === "launched" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 space-y-1">
                  <p className="leading-snug">{lastFeedback.result.detail}</p>
                  {lastFeedback.result.intentUri && (
                    <p className="font-mono text-[11px] text-white/60 break-all">
                      {lastFeedback.result.intentUri}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLastFeedback(null)}
                aria-label="Dismiss status"
                className="p-1 text-white/60 hover:text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center flex-wrap gap-2 pl-6">
              {runtime === "android-browser" &&
                buildAndroidIntentUri(lastFeedback.app) && (
                  <a
                    href={buildAndroidIntentUri(lastFeedback.app) ?? "#"}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 font-medium transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{t.openAppNow}</span>
                  </a>
                )}

              {lastFeedback.app.webFallbackUrl &&
                isSafeWebUrl(lastFeedback.app.webFallbackUrl) && (
                  <a
                    href={lastFeedback.app.webFallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-white font-medium transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t.openWebApp}</span>
                  </a>
                )}
            </div>
          </div>
        )}

        {/* Search + Category Filter + Add Custom App */}
        <div className="px-4 sm:px-5 pt-3 pb-2 space-y-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#747E90] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchApps}
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#181C24] border border-white/[0.08] text-sm text-white placeholder-[#747E90] focus:outline-none focus:border-sky-400/50"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#747E90] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowAddForm((prev) => !prev);
                setAddError(null);
              }}
              className="h-10 px-3 rounded-xl bg-[#181C24] hover:bg-[#202633] border border-white/[0.08] text-xs font-medium text-[#D6DEEA] flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4 text-sky-400" />
              <span className="hidden sm:inline">{t.addCustomApp}</span>
            </button>
          </div>

          {showAddForm && (
            <div className="p-3 rounded-xl bg-[#161A22] border border-white/[0.08] space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={t.customAppNamePlaceholder}
                  className="h-9 px-3 rounded-lg bg-[#0E1117] border border-white/[0.08] text-white placeholder-[#6D7688] focus:outline-none focus:border-sky-400/50"
                />
                <input
                  type="text"
                  value={customPkg}
                  onChange={(e) => setCustomPkg(e.target.value)}
                  placeholder={t.customAppPkgPlaceholder}
                  className="h-9 px-3 rounded-lg bg-[#0E1117] border border-white/[0.08] font-mono text-white placeholder-[#6D7688] focus:outline-none focus:border-sky-400/50"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={customWebUrl}
                  onChange={(e) => setCustomWebUrl(e.target.value)}
                  placeholder="Optional HTTPS web fallback (e.g., https://web.telegram.org)"
                  className="flex-1 h-9 px-3 rounded-lg bg-[#0E1117] border border-white/[0.08] text-white placeholder-[#6D7688] focus:outline-none focus:border-sky-400/50"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSubmit}
                  className="h-9 px-3.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#09111A] font-medium shrink-0 transition-colors"
                >
                  {t.memoryAdd}
                </button>
              </div>
              {addError && <p className="text-rose-300">{addError}</p>}
            </div>
          )}

          {/* Category filter row */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                    : "bg-[#161A22] text-[#8E97A6] hover:text-white border border-white/[0.06]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Installed / Available Android Apps Grid */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 pb-5 pt-1">
          {filteredApps.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#7E8798]">
              {t.noMatchingApps}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredApps.map((app) => {
                const allowed = isAppAllowed(app.id);
                const displayName = getLocalizedAppName(app, uiLanguage);
                return (
                  <div
                    key={app.id}
                    className="p-3 rounded-xl bg-[#161A22] border border-white/[0.07] hover:border-white/[0.14] flex items-center gap-3 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => handleRequestLaunch(app)}
                      className="flex-1 min-w-0 flex items-center gap-3 text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#0F1218] border border-white/[0.08] flex items-center justify-center shrink-0">
                        {renderAppIcon(app.iconKey)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] font-mono text-[#7C8698] truncate">
                          {app.packageName}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleAppAllowed(app.id)}
                        title={allowed ? t.appAllowedLabel : t.appBlockedLabel}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                          allowed
                            ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                            : "bg-rose-500/10 border-rose-500/25 text-rose-300"
                        }`}
                      >
                        {allowed ? t.appAllowedLabel : t.appBlockedLabel}
                      </button>

                      {app.isCustom && (
                        <button
                          type="button"
                          onClick={() => onRemoveCustomApp(app.id)}
                          aria-label={`Remove ${app.name}`}
                          className="p-1.5 rounded-lg text-[#7C8698] hover:text-rose-400 hover:bg-white/[0.06]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
