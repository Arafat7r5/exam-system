"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Exam } from "@/types/exam";
import { fetchExam } from "@/lib/api";
import { useStream } from "@/context/StreamContext";
import ExamContainer from "@/components/ExamContainer";

export default function ExamPage() {
  const router = useRouter();
  const { stream, clearStream } = useStream();
  const [exam, setExam] = useState<Exam | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [countdown, setCountdown] = useState(5);

  // Guard: must come through /preview
  useEffect(() => {
    if (!stream) router.replace("/permission");
  }, [stream, router]);

  useEffect(() => {
    fetchExam("exam-001")
      .then(setExam)
      .catch(() => setLoadError("Failed to load exam. Please refresh."));
  }, []);

  // Countdown after exam ends
  useEffect(() => {
    if (!isDone) return;
    if (countdown <= 0) {
      clearStream();
      router.replace("/");
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [isDone, countdown, clearStream, router]);

  if (!stream) return null;

  if (loadError) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-red-400">
        {loadError}
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-400">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          Loading exam…
        </div>
      </div>
    );
  }

  if (isDone) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 rounded-full bg-emerald-600/20 border-2 border-emerald-500 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Exam Submitted!</h1>
          <p className="text-gray-400 mb-6">Your answers have been recorded successfully.</p>
          <div className="inline-flex items-center gap-2 bg-gray-800 rounded-full px-5 py-2.5">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-300 text-sm">
              Redirecting to home in{" "}
              <span className="text-white font-bold">{countdown}</span>s…
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ExamContainer
      exam={exam}
      stream={stream}
      onExamEnd={() => setIsDone(true)}
    />
  );
}