import {
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
} from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import type { UiLanguage } from "../types/chat";
import { FridayLogo } from "./FridayLogo";

interface TopBarProps {
  t: TranslationDictionary;
  uiLanguage: UiLanguage;
  activeTitle: string | null;
  desktopSidebarOpen: boolean;
  onToggleMobileDrawer: () => void;
  onToggleDesktopSidebar: () => void;
  onNewChat: () => void;
  onOpenAppLauncher: () => void;
  onChangeUiLanguage: (lang: UiLanguage) => void;
}

export function TopBar({
  t,
  uiLanguage,
  activeTitle,
  desktopSidebarOpen,
  onToggleMobileDrawer,
  onToggleDesktopSidebar,
  onNewChat,
  onOpenAppLauncher,
  onChangeUiLanguage,
}: TopBarProps) {
  return (
    <header className="shrink-0 h-[54px] px-3 sm:px-5 flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0D0F12]/90 backdrop-blur-md z-20">
      {/* Left: Drawer / Sidebar toggle + Brand */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          aria-label="Open chat history"
          className="lg:hidden min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl text-[#A1AABB] hover:text-white hover:bg-white/[0.06] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          aria-label={desktopSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          className="hidden lg:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#A1AABB] hover:text-white hover:bg-white/[0.06] transition-colors"
        >
          {desktopSidebarOpen ? (
            <PanelLeftClose className="w-5 h-5" />
          ) : (
            <PanelLeftOpen className="w-5 h-5" />
          )}
        </button>

        <div className="flex items-center gap-2.5 shrink-0">
          <FridayLogo size={26} />
          <span className="text-[15px] font-semibold tracking-tight text-white whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        {activeTitle && (
          <span className="hidden md:inline-block text-sm text-[#8E97A6] truncate max-w-[260px] lg:max-w-[380px] pl-2 border-l border-white/[0.08] ml-1">
            {activeTitle}
          </span>
        )}
      </div>

      {/* Right: Bilingual quick switch + New chat */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          role="group"
          aria-label={t.interfaceLanguage}
          className="flex items-center p-0.5 rounded-xl bg-[#161A21] border border-white/[0.08]"
        >
          <button
            type="button"
            onClick={() => onChangeUiLanguage("en")}
            className={`px-2 sm:px-2.5 h-[34px] text-xs font-medium rounded-[9px] transition-colors whitespace-nowrap shrink-0 ${
              uiLanguage === "en"
                ? "bg-[#252C37] text-white"
                : "text-[#8E97A6] hover:text-white"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onChangeUiLanguage("bn")}
            className={`px-2 sm:px-2.5 h-[34px] text-xs font-medium rounded-[9px] transition-colors whitespace-nowrap shrink-0 ${
              uiLanguage === "bn"
                ? "bg-[#252C37] text-white"
                : "text-[#8E97A6] hover:text-white"
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => onChangeUiLanguage("hi")}
            className={`px-2 sm:px-2.5 h-[34px] text-xs font-medium rounded-[9px] transition-colors whitespace-nowrap shrink-0 ${
              uiLanguage === "hi"
                ? "bg-[#252C37] text-white"
                : "text-[#8E97A6] hover:text-white"
            }`}
          >
            हिन्दी
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenAppLauncher}
          aria-label={t.appLauncher}
          title={t.appLauncher}
          className="min-h-[44px] min-w-[44px] sm:min-w-0 sm:px-3 sm:h-[38px] flex items-center justify-center gap-2 rounded-xl text-sm font-medium text-[#D6DEEA] hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] transition-colors whitespace-nowrap shrink-0"
        >
          <LayoutGrid className="w-4 h-4 text-sky-400" />
          <span className="hidden md:inline">{t.appLauncher}</span>
        </button>

        <button
          type="button"
          onClick={onNewChat}
          aria-label={t.newChat}
          title={t.newChat}
          className="min-h-[44px] min-w-[44px] sm:min-w-0 sm:px-3.5 sm:h-[38px] flex items-center justify-center gap-2 rounded-xl text-sm font-medium text-[#E2E7F0] hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] transition-colors whitespace-nowrap shrink-0"
        >
          <SquarePen className="w-4 h-4" />
          <span className="hidden sm:inline">{t.newChat}</span>
        </button>
      </div>
    </header>
  );
}
