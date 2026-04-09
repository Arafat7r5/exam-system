"use client";

import { useEffect, useState, useCallback } from "react";

interface ExamTimerProps {
  totalSeconds: number;
  onTimeUp: () => void;
}

export default function ExamTimer({ totalSeconds, onTimeUp }: ExamTimerProps) {
  const [remaining, setRemaining] = useState(totalSeconds);

  useEffect(() => {
    if (remaining <= 0) {
      onTimeUp();
      return;
    }
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onTimeUp]);

  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  const fmt = (n: number) => String(n).padStart(2, "0");

  const pct = (remaining / totalSeconds) * 100;
  const colorClass =
    remaining > totalSeconds * 0.5
      ? "text-emerald-400"
      : remaining > totalSeconds * 0.2
      ? "text-amber-400"
      : "text-red-400 animate-pulse";

  return (
    <div className="flex items-center gap-2">
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className={`font-mono font-bold text-lg tabular-nums ${colorClass}`}>
        {hours > 0 && `${fmt(hours)}:`}{fmt(minutes)}:{fmt(seconds)}
      </span>
      <div className="w-24 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            pct > 50 ? "bg-emerald-500" : pct > 20 ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}