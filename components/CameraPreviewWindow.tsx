"use client";

import { useEffect, useRef, useState } from "react";

interface CameraPreviewWindowProps {
  stream: MediaStream | null;
}

export default function CameraPreviewWindow({ stream }: CameraPreviewWindowProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    if (!videoRef.current || !stream) return;
    videoRef.current.srcObject = stream;
    videoRef.current.play().catch(() => {});
  }, [stream]);

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 rounded-2xl overflow-hidden shadow-2xl border border-gray-700
        transition-all duration-300 ${minimized ? "w-16 h-16" : "w-52 h-36"}`}
      style={{ backdropFilter: "blur(8px)" }}
    >
      {/* Video */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`w-full h-full object-cover ${minimized ? "opacity-0" : "opacity-100"}`}
      />

      {/* Minimized icon */}
      {minimized && (
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
      )}

      {/* Overlay controls */}
      {!minimized && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30">
          {/* Live badge */}
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/50 rounded-full px-1.5 py-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white text-[10px] font-medium">LIVE</span>
          </div>
        </div>
      )}

      {/* Toggle minimize button */}
      <button
        onClick={() => setMinimized((m) => !m)}
        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 hover:bg-black/80
          flex items-center justify-center transition-colors z-10"
        title={minimized ? "Expand camera" : "Minimize camera"}
      >
        {minimized
          ? <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          : <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
        }
      </button>
    </div>
  );
}