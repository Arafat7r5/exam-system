import { useEffect, useRef, useCallback, useState } from "react";
import { SecurityViolation, SecurityViolationType } from "@/types/exam";
import { logViolation } from "@/lib/api";

interface UseExamSecurityOptions {
  examId: string;
  active: boolean;
  onViolation: (violation: SecurityViolation) => void;
}

export function useExamSecurity({
  examId,
  active,
  onViolation,
}: UseExamSecurityOptions) {
  const violationsRef = useRef<SecurityViolation[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const recordViolation = useCallback(
    (type: SecurityViolationType, message: string) => {
      const v: SecurityViolation = { type, timestamp: Date.now(), message };
      violationsRef.current.push(v);
      logViolation(examId, v).catch(console.error);
      onViolation(v);
    },
    [examId, onViolation]
  );

  // ── Enter fullscreen ──────────────────────────────────────────────────────
  const enterFullscreen = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } catch (err) {
      console.warn("Fullscreen not supported:", err);
    }
  }, []);

  // ── Exit fullscreen ───────────────────────────────────────────────────────
  const exitFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }
    setIsFullscreen(false);
  }, []);

  useEffect(() => {
    if (!active) return;

    // ── Disable right-click ────────────────────────────────────────────────
    const blockContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      recordViolation("context_menu", "Right-click menu was attempted.");
    };

    // ── Disable keyboard shortcuts ─────────────────────────────────────────
    const blockKeys = (e: KeyboardEvent) => {
      const blocked = [
        // DevTools
        { key: "F12" },
        { ctrl: true, shift: true, key: "I" },
        { ctrl: true, shift: true, key: "J" },
        { ctrl: true, shift: true, key: "C" },
        { ctrl: true, key: "U" }, // View source
        // Clipboard
        { ctrl: true, key: "C" },
        { ctrl: true, key: "V" },
        { ctrl: true, key: "X" },
        { ctrl: true, key: "A" }, // Select all
        // Navigation
        { ctrl: true, key: "W" }, // Close tab
        { ctrl: true, key: "T" }, // New tab
        { ctrl: true, key: "N" }, // New window
        { ctrl: true, key: "R" }, // Refresh
        { key: "F5" },
        { ctrl: true, key: "Tab" }, // Switch tab
        // Misc
        { ctrl: true, key: "S" }, // Save
        { ctrl: true, key: "P" }, // Print
        { ctrl: true, key: "F" }, // Find
        { key: "PrintScreen" },
        { alt: true, key: "F4" }, // Close window (Windows)
        { alt: true, key: "Tab" }, // Switch window (Windows)
        { ctrl: true, shift: true, key: "Tab" },
      ];

      const matched = blocked.some(
        (b) =>
          (!b.ctrl || e.ctrlKey) &&
          (!b.shift || e.shiftKey) &&
          (!b.alt || e.altKey) &&
          b.key?.toLowerCase() === e.key?.toLowerCase()
      );

      if (matched) {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === "F12" || (e.ctrlKey && e.shiftKey)) {
          recordViolation("devtools", "Developer tools shortcut was attempted.");
        }
      }
    };

    // ── Disable text selection via CSS ─────────────────────────────────────
    const style = document.createElement("style");
    style.id = "exam-security-style";
    style.textContent = `
      body { 
        user-select: none !important; 
        -webkit-user-select: none !important;
      }
      textarea, input[type="text"] { 
        user-select: text !important; 
        -webkit-user-select: text !important;
      }
    `;
    document.head.appendChild(style);

    // ── Detect tab switch / window minimize ────────────────────────────────
    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordViolation("tab_switch", "Student switched to another tab or minimized the browser.");
      }
    };

    // ── Detect window blur (alt-tab, click outside) ────────────────────────
    const handleWindowBlur = () => {
      recordViolation("window_blur", "Browser window lost focus.");
    };

    // ── Detect fullscreen exit ─────────────────────────────────────────────
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        recordViolation("fullscreen_exit", "Student exited fullscreen mode.");
      } else {
        setIsFullscreen(true);
      }
    };

    // ── Detect page unload / refresh / close ──────────────────────────────
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      recordViolation("page_unload", "Student attempted to close or refresh the page.");
      e.preventDefault();
      e.returnValue = "";
    };

    // ── Disable drag ──────────────────────────────────────────────────────
    const blockDrag = (e: DragEvent) => e.preventDefault();

    // ── Disable copy/paste via clipboard events ────────────────────────────
    const blockCopy = (e: ClipboardEvent) => e.preventDefault();

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("keydown", blockKeys);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("dragstart", blockDrag);
    document.addEventListener("copy", blockCopy);
    document.addEventListener("paste", blockCopy);
    document.addEventListener("cut", blockCopy);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("keydown", blockKeys);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("dragstart", blockDrag);
      document.removeEventListener("copy", blockCopy);
      document.removeEventListener("paste", blockCopy);
      document.removeEventListener("cut", blockCopy);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.getElementById("exam-security-style")?.remove();
    };
  }, [active, recordViolation]);

  return {
    violations: violationsRef.current,
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
  };
}