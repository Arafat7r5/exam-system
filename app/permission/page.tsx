"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useStream } from "@/context/StreamContext";

type UIState = "checking" | "idle" | "requesting" | "granted" | "denied" | "unavailable";

export default function PermissionPage() {
  const router = useRouter();
  const { setStream } = useStream();
  const [uiState, setUiState] = useState<UIState>("checking");
  const [errorMsg, setErrorMsg] = useState("");

  const doRequest = useCallback(async () => {
    setUiState("requesting");
    setErrorMsg("");
    try {
      const ms = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: true,
      });
      setStream(ms);
      setUiState("granted");
    } catch (err) {
      if (err instanceof DOMException) {
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          setUiState("denied");
          setErrorMsg(
            "Camera/microphone access was blocked. Enable it in your browser's Site Settings, then try again."
          );
        } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
          setUiState("unavailable");
          setErrorMsg("No camera or microphone was found on this device.");
        } else if (err.name === "NotReadableError") {
          setUiState("denied");
          setErrorMsg(
            "Your camera or microphone is already in use by another app. Close it and try again."
          );
        } else {
          setUiState("denied");
          setErrorMsg(`Unexpected error: ${err.name} — ${err.message}`);
        }
      } else {
        setUiState("denied");
        setErrorMsg("An unknown error occurred. Please refresh and try again.");
      }
    }
  }, [setStream]);

  const handleMoveToPreview = useCallback(() => {
    router.push("/preview");
  }, [router]);

  // On mount: check current permission state via Permission API
  useEffect(() => {
    let cancelled = false;

    async function checkPermissions() {
      if (!navigator.permissions) {
        if (!cancelled) setUiState("idle");
        return;
      }
      try {
        const [cam, mic] = await Promise.all([
          navigator.permissions.query({ name: "camera" as PermissionName }),
          navigator.permissions.query({ name: "microphone" as PermissionName }),
        ]);
        if (cancelled) return;

        if (cam.state === "denied" || mic.state === "denied") {
          setUiState("denied");
          setErrorMsg(
            "Camera or microphone access is blocked. Enable it in Site Settings and try again."
          );
          return;
        }

        if (cam.state === "granted" && mic.state === "granted") {
          // Already granted — silently acquire stream then auto-navigate
          await doRequest();
          if (!cancelled) {
            // Small delay so user sees the granted state before moving on
            setTimeout(() => router.push("/preview"), 1000);
          }
          return;
        }

        // state === "prompt" — user needs to click the button
        setUiState("idle");
      } catch {
        // permissions.query not supported (e.g. Firefox) — show the button
        if (!cancelled) setUiState("idle");
      }
    }

    checkPermissions();
    return () => {
      cancelled = true;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Device Permission</h1>
          <p className="text-gray-400 mt-1 text-sm">
            Camera &amp; microphone access is required to start the exam
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {["Permission", "Preview", "Exam"].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                i === 0 ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-500"
              }`}>
                <span className="w-4 h-4 rounded-full border flex items-center justify-center text-[10px] border-current">
                  {i + 1}
                </span>
                {label}
              </div>
              {i < 2 && <div className="w-6 h-px bg-gray-700" />}
            </div>
          ))}
        </div>

        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 space-y-5">

          {/* Device info cards — always visible */}
          <div className="space-y-3">
            {[
              {
                icon: "M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
                label: "Camera",
                desc: "Video monitoring throughout the exam",
              },
              {
                icon: "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z",
                label: "Microphone",
                desc: "Audio recording to detect irregularities",
              },
            ].map(({ icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                  </svg>
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{label}</p>
                  <p className="text-gray-400 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Status message */}
          {uiState === "checking" && (
            <div className="flex items-center gap-3 text-gray-400 text-sm">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              Checking permission status…
            </div>
          )}

          {uiState === "requesting" && (
            <div className="flex items-center gap-3 text-gray-400 text-sm">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              Allow access in the browser prompt…
            </div>
          )}

          {uiState === "granted" && (
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Camera and microphone permission is granted
            </div>
          )}

          {(uiState === "denied" || uiState === "unavailable") && (
            <div className="flex items-start gap-2 text-red-400 text-sm">
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Single button */}
          <button
            onClick={uiState === "granted" ? handleMoveToPreview : doRequest}
            disabled={uiState === "checking" || uiState === "requesting"}
            className={`w-full py-3 rounded-xl font-semibold transition-all active:scale-[0.98] text-white
              ${uiState === "granted"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : uiState === "checking" || uiState === "requesting"
                ? "bg-gray-700 cursor-not-allowed opacity-60"
                : "bg-blue-600 hover:bg-blue-700"
              }`}
          >
            {uiState === "granted"
              ? "Move to Next Page →"
              : "Grant Camera & Microphone Access"}
          </button>

        </div>
      </div>
    </div>
  );
}