"use client";

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useStream } from "@/context/StreamContext";

type CheckState = "checking" | "ok" | "failed";

export default function PreviewPage(){
  const router = useRouter();
  const { stream } = useStream();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [checkState, setCheckState] = useState<CheckState>("checking");
  const [videoOk, setVideoOk] = useState(false);
  const [audioOk, setAudioOk] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const animFrameRef = useRef<number>(0);

  // Redirect back if no stream in context
  useEffect(() => {
    if (!stream) {
      router.replace("/permission");
    }
  }, [stream, router]);

  // ── useLayoutEffect: attaches srcObject synchronously after DOM paint ──────
  // This guarantees videoRef.current is always available regardless of whether
  // stream was already in context before this page mounted (scenario 2 fix).
  useLayoutEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    video.play().catch(() => {});
  }, [stream]);

  // Check video track liveness
  useEffect(() => {
    if (!stream) return;
    const videoTrack = stream.getVideoTracks()[0];
    setVideoOk(
      !!videoTrack &&
      videoTrack.readyState === "live" &&
      videoTrack.enabled
    );
  }, [stream]);

  // Audio level meter via Web Audio API
  useEffect(() => {
    if (!stream) return;
    let audioCtx: AudioContext | null = null;
    try {
      audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const level = Math.min(100, Math.round((avg / 128) * 100));
        setAudioLevel(level);
        if (level > 2) setAudioOk(true);
        animFrameRef.current = requestAnimationFrame(tick);
      };
      animFrameRef.current = requestAnimationFrame(tick);
    } catch {
      // AudioContext not supported — fall through to the 3s fallback below
    }

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      audioCtx?.close();
    };
  }, [stream]);

  // Fallback: if mic track is live but silent for 3s, mark audio ok anyway
  useEffect(() => {
    if (!stream) return;
    const audioTrack = stream.getAudioTracks()[0];
    if (!audioTrack || audioTrack.readyState !== "live") return;
    const t = setTimeout(() => setAudioOk(true), 3000);
    return () => clearTimeout(t);
  }, [stream]);

  // Overall check state
  useEffect(() => {
    setCheckState(videoOk && audioOk ? "ok" : "checking");
  }, [videoOk, audioOk]);

  const handleEnterExam = useCallback(() => {
    if (checkState === "ok") router.push("/exam");
  }, [checkState, router]);

  if (!stream) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Device Preview</h1>
          <p className="text-gray-400 mt-1 text-sm">
            Confirm your camera and microphone are working before entering
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {["Permission", "Preview", "Exam"].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                i === 0
                  ? "bg-emerald-700/40 text-emerald-400 border border-emerald-700"
                  : i === 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-500"
              }`}>
                <span className="w-4 h-4 rounded-full border flex items-center justify-center text-[10px] border-current">
                  {i === 0 ? "✓" : i + 1}
                </span>
                {label}
              </div>
              {i < 2 && <div className="w-6 h-px bg-gray-700" />}
            </div>
          ))}
        </div>

        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">

          {/* Camera preview */}
          <div className="relative bg-gray-950" style={{ aspectRatio: "16/9" }}>
            {/* Always rendered — useLayoutEffect attaches srcObject before paint */}
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/60 rounded-full px-2.5 py-1">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white text-xs font-medium">Live</span>
            </div>
          </div>

          <div className="p-6 space-y-5">

            {/* Device status rows */}
            <div className="space-y-3">

              {/* Camera */}
              <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  videoOk ? "bg-emerald-600/20" : "bg-gray-700"
                }`}>
                  <svg className={`w-5 h-5 ${videoOk ? "text-emerald-400" : "text-gray-500"}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Camera</p>
                  <p className={`text-xs ${videoOk ? "text-emerald-400" : "text-gray-500"}`}>
                    {videoOk ? "Working — video detected" : "Checking…"}
                  </p>
                </div>
                {videoOk
                  ? <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  : <div className="w-5 h-5 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin" />
                }
              </div>

              {/* Microphone */}
              <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  audioOk ? "bg-emerald-600/20" : "bg-gray-700"
                }`}>
                  <svg className={`w-5 h-5 ${audioOk ? "text-emerald-400" : "text-gray-500"}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <div className="flex-1 space-y-1.5">
                  <p className="text-white text-sm font-medium">Microphone</p>
                  <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-75 bg-emerald-500"
                      style={{ width: `${audioLevel}%` }}
                    />
                  </div>
                  <p className={`text-xs ${audioOk ? "text-emerald-400" : "text-gray-500"}`}>
                    {audioOk ? "Working — speak to test level" : "Waiting for audio signal…"}
                  </p>
                </div>
                {audioOk
                  ? <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  : <div className="w-5 h-5 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin flex-shrink-0" />
                }
              </div>
            </div>

            {/* Enter exam button */}
            <button
              onClick={handleEnterExam}
              disabled={checkState !== "ok"}
              className={`w-full py-3 rounded-xl font-bold text-lg transition-all ${
                checkState === "ok"
                  ? "bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white shadow-lg"
                  : "bg-gray-800 text-gray-600 cursor-not-allowed"
              }`}
            >
              {checkState === "ok" ? "Enter Exam →" : "Confirming devices…"}
            </button>

            {checkState === "ok" && (
              <p className="text-gray-500 text-xs text-center">
                The exam opens in fullscreen. Switching tabs or exiting fullscreen will be flagged as a violation.
              </p>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}