"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface StreamContextValue {
  stream: MediaStream | null;
  setStream: (s: MediaStream | null) => void;
  clearStream: () => void;
}

const StreamContext = createContext<StreamContextValue | null>(null);

export function StreamProvider({ children }: { children: ReactNode }) {
  const [stream, setStreamState] = useState<MediaStream | null>(null);

  const setStream = useCallback((s: MediaStream | null) => {
    setStreamState(s);
  }, []);

  const clearStream = useCallback(() => {
    setStreamState((prev) => {
      prev?.getTracks().forEach((t) => t.stop());
      return null;
    });
  }, []);

  return (
    <StreamContext.Provider value={{ stream, setStream, clearStream }}>
      {children}
    </StreamContext.Provider>
  );
}

export function useStream() {
  const ctx = useContext(StreamContext);
  if (!ctx) throw new Error("useStream must be used inside StreamProvider");
  return ctx;
}