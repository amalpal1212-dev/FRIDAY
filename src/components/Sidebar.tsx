import { useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  Layers,
  LayoutGrid,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  SquarePen,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import type {
  AppSettings,
  AssistantLanguage,
  ChatSession,
  MemoryItem,
  VoiceName,
} from "../types/chat";
import { FridayLogo } from "./FridayLogo";

interface SidebarProps {
  t: TranslationDictionary;
  sessions: ChatSession[];
  activeSessionId: string | null;
  settings: AppSettings;
  memories: MemoryItem[];
  mobileOpen: boolean;
  desktopOpen: boolean;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onClearAllChats: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddMemory: (content: string) => void;
  onToggleMemory: (id: string) => void;
  onDeleteMemory: (id: string) => void;
  installedAppCount: number;
  onOpenAppLauncher: () => void;
  backgroundEnabled: boolean;
  onOpenBackgroundAssistant: () => void;
}

const VOICE_OPTIONS: VoiceName[] = ["Kore", "Zephyr", "Puck", "Charon", "Fenrir"];

interface SessionGroup {
  label: string;
  items: ChatSession[];
}

function groupSessionsByDate(
  sessions: ChatSession[],
  t: TranslationDictionary
): SessionGroup[] {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const oneDay = 86_400_000;
  const startOfYesterday = startOfToday - oneDay;
  const startOfWeek = startOfToday - oneDay * 7;

  const today: ChatSession[] = [];
  const yesterday: ChatSession[] = [];
  const week: ChatSession[] = [];
  const older: ChatSession[] = [];

  for (const session of sessions) {
    if (session.updatedAt >= startOfToday) {
      today.push(session);
    } else if (session.updatedAt >= startOfYesterday) {
      yesterday.push(session);
    } else if (session.updatedAt >= startOfWeek) {
      week.push(session);
    } else {
      older.push(session);
    }
  }

  const groups: SessionGroup[] = [];
  if (today.length) groups.push({ label: t.today, items: today });
  if (yesterday.length) groups.push({ label: t.yesterday, items: yesterday });
  if (week.length) groups.push({ label: t.previous7Days, items: week });
  if (older.length) groups.push({ label: t.older, items: older });
  return groups;
}

export function Sidebar({
  t,
  sessions,
  activeSessionId,
  settings,
  memories,
  mobileOpen,
  desktopOpen,
  onCloseMobile,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onClearAllChats,
  onUpdateSettings,
  onAddMemory,
  onToggleMemory,
  onDeleteMemory,
  installedAppCount,
  onOpenAppLauncher,
  backgroundEnabled,
  onOpenBackgroundAssistant,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  const [newMemoryDraft, setNewMemoryDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, searchQuery]);

  const groups = useMemo(
    () => groupSessionsByDate(filteredSessions, t),
    [filteredSessions, t]
  );

  const handleStartRename = (session: ChatSession) => {
    setEditingId(session.id);
    setEditValue(session.title);
  };

  const handleCommitRename = () => {
    if (editingId && editValue.trim()) {
      onRenameChat(editingId, editValue.trim());
    }
    setEditingId(null);
    setEditValue("");
  };

  const handleSelect = (id: string) => {
    onSelectChat(id);
    onCloseMobile();
  };

  const handleCreateNew = () => {
    onNewChat();
    onCloseMobile();
  };

  const handleAddMemorySubmit = () => {
    const trimmed = newMemoryDraft.trim();
    if (!trimmed) return;
    onAddMemory(trimmed);
    setNewMemoryDraft("");
  };

  const replyLangOptions: Array<{ id: AssistantLanguage; label: string }> = [
    { id: "auto", label: t.langAuto },
    { id: "en", label: t.langEnglish },
    { id: "bn", label: t.langBengali },
    { id: "hi", label: t.langHindi },
  ];

  const activeMemoryCount = memories.filter((m) => m.enabled).length;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#111419] text-[#E6EBF2] border-r border-white/[0.07]">
      {/* Sidebar Header */}
      <div className="px-4 h-[54px] flex items-center justify-between border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2.5">
          <FridayLogo size={24} />
          <span className="text-sm font-semibold tracking-tight text-white">
            {t.appName}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCreateNew}
            aria-label={t.newChat}
            title={t.newChat}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <SquarePen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#9BA4B5] hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#747E90] absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchHistory}
            className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#181C24] border border-white/[0.07] text-sm text-white placeholder-[#747E90] focus:outline-none focus:border-sky-400/50 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2 p-1 text-[#747E90] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Chat History List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-5">
        {groups.length === 0 ? (
          <div className="px-3 py-10 text-center text-xs text-[#7E8798] leading-relaxed">
            {sessions.length === 0 ? t.noChatsYet : t.noMatchingChats}
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.label}>
              <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#7B8494]">
                {group.label}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((session) => {
                  const isActive = session.id === activeSessionId;
                  const isEditing = editingId === session.id;

                  return (
                    <li key={session.id}>
                      {isEditing ? (
                        <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#1C212B] border border-sky-400/40">
                          <input
                            type="text"
                            value={editValue}
                            autoFocus
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleCommitRename();
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="flex-1 min-w-0 bg-transparent text-sm text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleCommitRename}
                            aria-label="Save title"
                            className="p-1.5 rounded-lg text-sky-400 hover:bg-white/[0.08]"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`group flex items-center gap-1 rounded-xl transition-colors ${
                            isActive
                              ? "bg-[#1D222D] text-white"
                              : "text-[#B6BFCE] hover:bg-white/[0.04] hover:text-white"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelect(session.id)}
                            className="flex-1 min-w-0 min-h-[44px] px-2.5 py-2 flex items-center gap-2.5 text-left"
                          >
                            <MessageSquare className="w-4 h-4 shrink-0 text-[#727C8E]" />
                            <span className="text-[13.5px] truncate">
                              {session.title || t.untitledChat}
                            </span>
                          </button>

                          <div
                            className={`flex items-center pr-1 transition-opacity ${
                              isActive
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartRename(session);
                              }}
                              aria-label={t.renameChat}
                              title={t.renameChat}
                              className="p-2 rounded-lg text-[#8892A4] hover:text-white hover:bg-white/[0.08]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChat(session.id);
                              }}
                              aria-label={t.deleteChat}
                              title={t.deleteChat}
                              className="p-2 rounded-lg text-[#8892A4] hover:text-rose-400 hover:bg-white/[0.08]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      {/* Bottom Panels: App Launcher + Personal Memory + Voice & Language Settings */}
      <div className="border-t border-white/[0.07] p-3 shrink-0 space-y-1.5 max-h-[55%] overflow-y-auto">
        {/* Android App Launcher */}
        <button
          type="button"
          onClick={() => {
            onOpenAppLauncher();
            onCloseMobile();
          }}
          className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-sm font-medium text-[#CDD5E1] hover:text-white hover:bg-white/[0.05] transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <LayoutGrid className="w-4 h-4 text-sky-400" />
            <span>{t.appLauncher}</span>
          </span>
          <span className="text-xs text-[#7E8798] tabular-nums">
            {installedAppCount}
          </span>
        </button>

        {/* Background Assistant & Floating Button */}
        <button
          type="button"
          onClick={() => {
            onOpenBackgroundAssistant();
            onCloseMobile();
          }}
          className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-sm font-medium text-[#CDD5E1] hover:text-white hover:bg-white/[0.05] transition-colors"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Layers className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="truncate">{t.bgAssistantTitle}</span>
          </span>
          <span
            className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
              backgroundEnabled
                ? "bg-emerald-500/20 text-emerald-300"
                : "text-[#7E8798]"
            }`}
          >
            {backgroundEnabled ? t.bgStateOn : t.bgStateOff}
          </span>
        </button>

        {/* User-Approved Local Memory */}
        <button
          type="button"
          onClick={() => {
            setShowMemories((prev) => !prev);
            setShowSettings(false);
          }}
          className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-sm font-medium text-[#CDD5E1] hover:text-white hover:bg-white/[0.05] transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <Bookmark className="w-4 h-4 text-sky-400" />
            <span>{t.memorySection}</span>
          </span>
          <span className="text-xs text-[#7E8798] tabular-nums">
            {activeMemoryCount}
          </span>
        </button>

        {showMemories && (
          <div className="p-3 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newMemoryDraft}
                onChange={(e) => setNewMemoryDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddMemorySubmit();
                }}
                placeholder={t.memoryPlaceholder}
                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg bg-[#0F1217] border border-white/[0.08] text-xs text-white placeholder-[#6D7688] focus:outline-none focus:border-sky-400/50"
              />
              <button
                type="button"
                onClick={handleAddMemorySubmit}
                disabled={!newMemoryDraft.trim()}
                aria-label={t.memoryAdd}
                className="h-9 w-9 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 disabled:opacity-40 text-sky-300 flex items-center justify-center shrink-0 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {memories.length === 0 ? (
              <p className="text-[#7E8798] leading-relaxed py-1">
                {t.memoryEmpty}
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                {memories.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-[#0F1217] border border-white/[0.05]"
                  >
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={() => onToggleMemory(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-sky-400 rounded cursor-pointer shrink-0"
                    />
                    <span
                      className={`flex-1 min-w-0 leading-snug break-words ${
                        item.enabled ? "text-[#DCE3EE]" : "text-[#6D7688] line-through"
                      }`}
                    >
                      {item.content}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(item.id)}
                      aria-label="Delete memory"
                      className="p-0.5 text-[#757F91] hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Voice & Language Settings */}
        <button
          type="button"
          onClick={() => {
            setShowSettings((prev) => !prev);
            setShowMemories(false);
          }}
          className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-sm font-medium text-[#CDD5E1] hover:text-white hover:bg-white/[0.05] transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            <span>{t.settings}</span>
          </span>
          <span className="text-xs text-[#7E8798]">
            {settings.responseLanguage === "bn"
              ? "বাংলা"
              : settings.responseLanguage === "hi"
                ? "हिन्दी"
                : settings.responseLanguage === "en"
                  ? "EN"
                  : t.langAuto}
          </span>
        </button>

        {showSettings && (
          <div className="p-3 rounded-xl bg-[#161A22] border border-white/[0.07] space-y-3.5 text-xs">
            {/* AI Reply Language */}
            <div className="space-y-1.5">
              <div className="text-[#9BA4B5] font-medium">
                {t.aiReplyLanguage}
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0F1217]">
                {replyLangOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ responseLanguage: opt.id })
                    }
                    className={`py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                      settings.responseLanguage === opt.id
                        ? "bg-sky-500/20 text-sky-300"
                        : "text-[#8E97A6] hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto-speak & two-way voice toggles */}
            <div className="space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer py-0.5">
                <span className="text-[#CBD3DF] leading-snug">
                  {t.autoSpeakVoiceInput}
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoSpeakVoice}
                  onChange={(e) =>
                    onUpdateSettings({ autoSpeakVoice: e.target.checked })
                  }
                  className="h-4 w-4 accent-sky-400 rounded cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer py-0.5">
                <span className="text-[#CBD3DF] leading-snug">
                  {t.autoSpeakAllReplies}
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoSpeakAll}
                  onChange={(e) =>
                    onUpdateSettings({ autoSpeakAll: e.target.checked })
                  }
                  className="h-4 w-4 accent-sky-400 rounded cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer py-0.5">
                <span className="text-[#CBD3DF] leading-snug">
                  {t.continuousVoiceLabel}
                </span>
                <input
                  type="checkbox"
                  checked={settings.continuousVoice}
                  onChange={(e) =>
                    onUpdateSettings({ continuousVoice: e.target.checked })
                  }
                  className="h-4 w-4 accent-sky-400 rounded cursor-pointer shrink-0"
                />
              </label>
            </div>

            {/* Voice Profile */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#9BA4B5] font-medium">
                <Volume2 className="w-3.5 h-3.5" />
                <span>{t.voiceProfile}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {VOICE_OPTIONS.map((voice) => (
                  <button
                    key={voice}
                    type="button"
                    onClick={() => onUpdateSettings({ voiceName: voice })}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                      settings.voiceName === voice
                        ? "bg-[#252D3B] text-white"
                        : "bg-[#0F1217] text-[#8E97A6] hover:text-white"
                    }`}
                  >
                    {voice}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear all history */}
            {sessions.length > 0 && (
              <div className="pt-2 border-t border-white/[0.06]">
                {confirmClear ? (
                  <div className="space-y-2">
                    <p className="text-[#E2E7F0]">{t.confirmClearAll}</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClearAllChats();
                          setConfirmClear(false);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 font-medium transition-colors"
                      >
                        {t.confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="flex-1 py-1.5 rounded-lg bg-white/[0.06] text-[#CBD3DF] hover:bg-white/[0.1] font-medium transition-colors"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="w-full py-1.5 text-left text-rose-400/90 hover:text-rose-300 font-medium flex items-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.clearAllHistory}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 h-full transition-[width] duration-200 ease-out overflow-hidden ${
          desktopOpen ? "w-[280px]" : "w-0"
        }`}
      >
        <div className="w-[280px] h-full">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Chat history"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[84vw] max-w-[310px] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
