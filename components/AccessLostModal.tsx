"use client";

import { useState, useCallback } from "react";
import { useStream } from "@/context/StreamContext";

interface AccessLostModalProps {
  onRestored: () => void;
  onGiveUp: () => void;
}

type ReGrantState = "idle" | "requesting" | "granted" | "failed";

export default function AccessLostModal({ onRestored, onGiveUp }: AccessLostModalProps) {
  const { setStream } = useStream();
  const [reGrantState, setReGrantState] = useState<ReGrantState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegrant = useCallback(async () => {
    setReGrantState("requesting");
    setErrorMsg("");
    try {
      const ms = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: true,
      });
      setStream(ms);
      setReGrantState("granted");
      setTimeout(() => onRestored(), 800);
    } catch (err) {
      setReGrantState("failed");
      if (err instanceof DOMException) {
        setErrorMsg(
          err.name === "NotAllowedError"
            ? "Access was denied again. Enable it in browser Site Settings."
            : `Error: ${err.message}`
        );
      } else {
        setErrorMsg("Could not access camera/microphone. Try again.");
      }
    }
  }, [setStream, onRestored]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-gray-900 border border-red-800 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">

        {/* Header */}
        <div className="bg-red-700 px-6 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">Camera / Mic Access Lost</h2>
            <p className="text-red-200 text-sm">Your exam is paused until access is restored</p>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-gray-300 text-sm leading-relaxed">
            Camera or microphone access was revoked during the exam. You must restore access to continue.
            This event has been recorded.
          </p>

          {reGrantState === "failed" && (
            <div className="bg-red-950/50 border border-red-800 rounded-xl p-3 text-red-300 text-xs">
              {errorMsg}
            </div>
          )}

          {reGrantState === "granted" && (
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Access restored! Resuming your exam…
            </div>
          )}

          {reGrantState === "requesting" && (
            <div className="flex items-center gap-3 text-gray-300 text-sm">
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              Waiting for browser permission prompt…
            </div>
          )}

          {(reGrantState === "idle" || reGrantState === "failed") && (
            <div className="flex flex-col gap-3">
              <button
                onClick={handleRegrant}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
              >
                Restore Camera &amp; Microphone Access
              </button>
              <button
                onClick={onGiveUp}
                className="w-full py-3 bg-gray-800 hover:bg-red-950 hover:text-red-400 text-gray-400 font-semibold rounded-xl transition-colors border border-gray-700 text-sm"
              >
                Submit Exam &amp; Exit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}