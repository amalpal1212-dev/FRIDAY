import { useState } from "react";
import {
  AlertCircle,
  BatteryCharging,
  Bell,
  Check,
  Copy,
  Layers,
  Mic,
  Power,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import { ANDROID_MANIFEST_SNIPPET } from "../services/backgroundAssistant";
import type {
  BackgroundAssistantConfig,
  NativeBackgroundStatus,
  PermissionStateValue,
} from "../services/backgroundAssistant";

interface BackgroundAssistantModalProps {
  open: boolean;
  t: TranslationDictionary;
  config: BackgroundAssistantConfig;
  status: NativeBackgroundStatus;
  notice: string | null;
  onClearNotice: () => void;
  onToggleEnabled: () => void;
  onToggleVoiceConsent: (allowed: boolean) => void;
  onRequestOverlay: () => void;
  onRequestMicrophone: () => void;
  onRequestNotification: () => void;
  onOpenBatterySettings: () => void;
  onRefreshStatus: () => void;
  onClose: () => void;
}

function PermissionBadge({
  value,
  t,
}: {
  value: PermissionStateValue;
  t: TranslationDictionary;
}) {
  if (value === "granted") {
    return (
      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
        {t.bgPermGranted}
      </span>
    );
  }
  if (value === "denied") {
    return (
      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-rose-500/15 border border-rose-500/30 text-rose-300">
        {t.bgPermDenied}
      </span>
    );
  }
  if (value === "unsupported") {
    return (
      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.06] border border-white/[0.08] text-[#9BA4B5]">
        {t.bgPermAndroidOnly}
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/15 border border-amber-500/30 text-amber-200">
      {t.bgPermRequired}
    </span>
  );
}

export function BackgroundAssistantModal({
  open,
  t,
  config,
  status,
  notice,
  onClearNotice,
  onToggleEnabled,
  onToggleVoiceConsent,
  onRequestOverlay,
  onRequestMicrophone,
  onRequestNotification,
  onOpenBatterySettings,
  onRefreshStatus,
  onClose,
}: BackgroundAssistantModalProps) {
  const [activeTab, setActiveTab] = useState<"controls" | "android">("controls");
  const [copiedManifest, setCopiedManifest] = useState(false);

  if (!open) return null;

  const handleCopyManifest = async () => {
    try {
      await navigator.clipboard.writeText(ANDROID_MANIFEST_SNIPPET);
      setCopiedManifest(true);
      window.setTimeout(() => setCopiedManifest(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.bgAssistantTitle}
    >
      <div className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-2xl bg-[#111419] border border-white/[0.1] shadow-2xl overflow-hidden text-[#F3F5F8]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-white truncate">
                {t.bgAssistantTitle}
              </h2>
              <p className="text-xs text-[#8E97A6] truncate">
                {t.bgAssistantSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onRefreshStatus}
              aria-label="Refresh permissions"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Background Assistant settings"
              className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Master ON/OFF Control Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#151921] border-b border-white/[0.07] flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">
                {t.bgServiceToggleLabel}
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                  config.enabled
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "bg-white/[0.06] text-[#8E97A6] border border-white/[0.08]"
                }`}
              >
                {config.enabled ? t.bgStateOn : t.bgStateOff}
              </span>
            </div>
            <p className="text-xs text-[#8E97A6] mt-0.5 leading-snug">
              {config.enabled ? t.bgActiveHint : t.bgInactiveHint}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={config.enabled}
            onClick={onToggleEnabled}
            className={`shrink-0 h-10 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
              config.enabled
                ? "bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/35 text-rose-200"
                : "bg-sky-500 hover:bg-sky-400 text-[#09111A]"
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{config.enabled ? t.bgTurnOff : t.bgTurnOn}</span>
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-4 sm:px-5 pt-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("controls")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "controls"
                ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                : "bg-[#161A22] text-[#8E97A6] hover:text-white border border-white/[0.06]"
            }`}
          >
            {t.bgTabPermissions}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("android")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "android"
                ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                : "bg-[#161A22] text-[#8E97A6] hover:text-white border border-white/[0.06]"
            }`}
          >
            {t.bgTabAndroidSetup}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3">
          {notice && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-100 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-snug">{notice}</p>
              </div>
              <button
                type="button"
                onClick={onClearNotice}
                aria-label="Dismiss notice"
                className="p-0.5 text-amber-200/70 hover:text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeTab === "controls" ? (
            <>
              {/* Privacy guarantee */}
              <div className="p-3 rounded-xl bg-[#151B24] border border-sky-400/20 flex items-start gap-2.5 text-xs text-[#CBD5E1]">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{t.bgPrivacyGuarantee}</p>
              </div>

              {/* 1. Official Android Overlay Permission */}
              <div className="p-3.5 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <Smartphone className="w-4 h-4 text-sky-400" />
                    <span>{t.bgOverlayTitle}</span>
                  </div>
                  <PermissionBadge value={status.overlayPermission} t={t} />
                </div>
                <p className="text-xs text-[#8E97A6] leading-relaxed">
                  {t.bgOverlayDesc}
                </p>
                <button
                  type="button"
                  onClick={onRequestOverlay}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors"
                >
                  {t.bgOpenOverlaySettings}
                </button>
              </div>

              {/* 2. Microphone Permission & Explicit Consent */}
              <div className="p-3.5 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <Mic className="w-4 h-4 text-emerald-400" />
                    <span>{t.bgMicTitle}</span>
                  </div>
                  <PermissionBadge value={status.microphonePermission} t={t} />
                </div>
                <p className="text-xs text-[#8E97A6] leading-relaxed">
                  {t.bgMicDesc}
                </p>

                <label className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#0F1217] border border-white/[0.06] cursor-pointer">
                  <span className="text-xs text-[#DCE3EE] leading-snug">
                    {t.bgVoiceConsentLabel}
                  </span>
                  <input
                    type="checkbox"
                    checked={config.floatingVoiceConsent}
                    onChange={(e) => onToggleVoiceConsent(e.target.checked)}
                    className="h-4 w-4 accent-sky-400 rounded cursor-pointer shrink-0"
                  />
                </label>

                <button
                  type="button"
                  onClick={onRequestMicrophone}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors"
                >
                  {t.bgGrantMicBtn}
                </button>
              </div>

              {/* 3. Foreground Notification Controls */}
              <div className="p-3.5 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>{t.bgNotifTitle}</span>
                  </div>
                  <PermissionBadge value={status.notificationPermission} t={t} />
                </div>
                <p className="text-xs text-[#8E97A6] leading-relaxed">
                  {t.bgNotifDesc}
                </p>
                <div className="flex items-center flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onRequestNotification}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors"
                  >
                    {t.bgAllowNotifBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleEnabled}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/25 text-xs font-medium text-sky-200 transition-colors"
                  >
                    {config.enabled ? t.bgTurnOff : t.bgTurnOn}
                  </button>
                </div>
              </div>

              {/* 4. Battery Optimization & Background Restrictions */}
              <div className="p-3.5 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <BatteryCharging className="w-4 h-4 text-emerald-400" />
                    <span>{t.bgBatteryTitle}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.06] border border-white/[0.08] text-[#9BA4B5]">
                    {status.batteryUnrestricted === true
                      ? t.bgBatteryUnrestricted
                      : status.batteryUnrestricted === false
                        ? t.bgBatteryOptimized
                        : t.bgPermAndroidOnly}
                  </span>
                </div>
                <p className="text-xs text-[#8E97A6] leading-relaxed">
                  {t.bgBatteryDesc}
                </p>
                <button
                  type="button"
                  onClick={onOpenBatterySettings}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors"
                >
                  {t.bgOpenBatteryBtn}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    AndroidManifest.xml Permissions & Service
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyManifest}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-[#DCE3EE]"
                  >
                    {copiedManifest ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-sky-400" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copy}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-[#0B0D11] border border-white/[0.07] font-mono text-[11.5px] leading-relaxed text-[#CBD5E1] overflow-x-auto">
                  <code>{ANDROID_MANIFEST_SNIPPET}</code>
                </pre>
              </div>

              <div className="p-3.5 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-1.5 text-[#A9B3C4] leading-relaxed">
                <div className="font-semibold text-white">
                  {t.bgLimitationsTitle}
                </div>
                <p>{t.bgLimitationsBody}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
