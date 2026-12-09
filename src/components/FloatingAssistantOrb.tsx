import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  LayoutGrid,
  MessageSquare,
  Mic,
  Power,
  Settings2,
} from "lucide-react";
import type { TranslationDictionary } from "../i18n/translations";
import { FridayLogo } from "./FridayLogo";

interface FloatingAssistantOrbProps {
  visible: boolean;
  t: TranslationDictionary;
  side: "right" | "left";
  yPercent: number;
  voiceConsentEnabled: boolean;
  onPositionChange: (side: "right" | "left", yPercent: number) => void;
  onOpenFriday: () => void;
  onStartVoiceCommand: () => void;
  onOpenAppLauncher: () => void;
  onOpenBackgroundSettings: () => void;
  onTurnOff: () => void;
}

const ORB_SIZE = 54;
const EDGE_MARGIN = 12;

export function FloatingAssistantOrb({
  visible,
  t,
  side,
  yPercent,
  voiceConsentEnabled,
  onPositionChange,
  onOpenFriday,
  onStartVoiceCommand,
  onOpenAppLauncher,
  onOpenBackgroundSettings,
  onTurnOff,
}: FloatingAssistantOrbProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible) {
      setMenuOpen(false);
      setDragPos(null);
    }
  }, [visible]);

  // Close quick menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  if (!visible) return null;

  const getDockedCoords = () => {
    const vw = typeof window !== "undefined" ? window.innerWidth : 390;
    const vh = typeof window !== "undefined" ? window.innerHeight : 844;
    const x = side === "right" ? vw - ORB_SIZE - EDGE_MARGIN : EDGE_MARGIN;
    const y = Math.min(
      vh - ORB_SIZE - 88,
      Math.max(64, Math.round((yPercent / 100) * vh))
    );
    return { x, y };
  };

  const currentPos = dragPos ?? getDockedCoords();

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const docked = getDockedCoords();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: docked.x,
      originY: docked.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) > 6) {
      state.moved = true;
      setMenuOpen(false);
    }

    if (state.moved) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const clampedX = Math.min(
        vw - ORB_SIZE - EDGE_MARGIN,
        Math.max(EDGE_MARGIN, state.originX + dx)
      );
      const clampedY = Math.min(
        vh - ORB_SIZE - 24,
        Math.max(58, state.originY + dy)
      );
      setDragPos({ x: clampedX, y: clampedY });
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (state.moved && dragPos) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const centerX = dragPos.x + ORB_SIZE / 2;
      const nextSide: "right" | "left" = centerX >= vw / 2 ? "right" : "left";
      const nextYPercent = Math.min(
        82,
        Math.max(12, Math.round((dragPos.y / vh) * 100))
      );
      setDragPos(null);
      onPositionChange(nextSide, nextYPercent);
      return;
    }

    setDragPos(null);
    setMenuOpen((prev) => !prev);
  };

  const dockedOnRight = dragPos
    ? dragPos.x + ORB_SIZE / 2 >= window.innerWidth / 2
    : side === "right";

  return (
    <div
      ref={containerRef}
      style={{
        transform: `translate3d(${currentPos.x}px, ${currentPos.y}px, 0)`,
      }}
      className={`fixed top-0 left-0 z-40 select-none ${
        dragPos ? "" : "transition-transform duration-200 ease-out"
      }`}
    >
      {/* Quick-action menu anchored cleanly next to the floating orb */}
      {menuOpen && (
        <div
          className={`absolute top-1/2 -translate-y-1/2 w-52 p-1.5 rounded-2xl bg-[#131820]/95 backdrop-blur-md border border-white/[0.12] shadow-2xl space-y-1 ${
            dockedOnRight ? "right-[64px]" : "left-[64px]"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenFriday();
            }}
            className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium text-[#E5ECF6] hover:bg-white/[0.07] transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-sky-400 shrink-0" />
            <span>{t.bgOpenFriday}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              if (voiceConsentEnabled) {
                onStartVoiceCommand();
              } else {
                onOpenBackgroundSettings();
              }
            }}
            className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium text-[#E5ECF6] hover:bg-white/[0.07] transition-colors"
          >
            <Mic
              className={`w-4 h-4 shrink-0 ${
                voiceConsentEnabled ? "text-emerald-400" : "text-[#8E97A6]"
              }`}
            />
            <span className="truncate">
              {voiceConsentEnabled ? t.bgVoiceCommand : t.bgEnableVoiceConsent}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenAppLauncher();
            }}
            className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium text-[#E5ECF6] hover:bg-white/[0.07] transition-colors"
          >
            <LayoutGrid className="w-4 h-4 text-sky-400 shrink-0" />
            <span>{t.appLauncher}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenBackgroundSettings();
            }}
            className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-medium text-[#C8D1DF] hover:bg-white/[0.07] transition-colors"
          >
            <Settings2 className="w-4 h-4 text-[#8E97A6] shrink-0" />
            <span>{t.bgControlsTitle}</span>
          </button>

          <div className="border-t border-white/[0.07] pt-1 mt-1">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onTurnOff();
              }}
              className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/15 transition-colors"
            >
              <Power className="w-4 h-4 shrink-0" />
              <span>{t.bgTurnOff}</span>
            </button>
          </div>
        </div>
      )}

      {/* Draggable circular FRIDAY floating button */}
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label={t.bgFloatingButtonLabel}
        title={t.bgFloatingButtonLabel}
        className="w-[54px] h-[54px] rounded-full bg-[#131922] border-2 border-sky-400/75 shadow-[0_8px_24px_rgba(0,0,0,0.55)] hover:border-sky-300 active:scale-95 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing transition-colors"
      >
        <FridayLogo size={30} />
      </button>
    </div>
  );
}
