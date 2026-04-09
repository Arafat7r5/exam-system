import { useEffect, useCallback } from "react";

interface Options {
  stream: MediaStream | null;
  active: boolean;
  intervalMs?: number;
  onAccessLost: () => void;
}

export function usePeriodicAccessCheck({
  stream,
  active,
  intervalMs = 60_000, // every 1 minute
  onAccessLost,
}: Options) {
  const check = useCallback(() => {
    if (!stream) {
      onAccessLost();
      return;
    }
    const tracks = stream.getTracks();
    const anyEnded = tracks.some((t) => t.readyState === "ended" || !t.enabled);
    if (anyEnded || tracks.length === 0) {
      onAccessLost();
    }
  }, [stream, onAccessLost]);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(check, intervalMs);
    return () => clearInterval(id);
  }, [active, check, intervalMs]);

  // Also fire immediately if a track ends at any time (not just on interval)
  useEffect(() => {
    if (!stream || !active) return;
    const handleEnded = () => onAccessLost();
    stream.getTracks().forEach((t) => t.addEventListener("ended", handleEnded));
    return () => {
      stream.getTracks().forEach((t) => t.removeEventListener("ended", handleEnded));
    };
  }, [stream, active, onAccessLost]);
}