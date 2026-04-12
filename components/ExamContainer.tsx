"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Exam, Answer, SecurityViolation } from "@/types/exam";
import { useExamSecurity } from "@/hooks/useExamSecurity";
import { useMediaStream } from "@/hooks/useMediaStream";
import { usePeriodicAccessCheck } from "@/hooks/usePeriodicAccessCheck";
import { submitExam } from "@/lib/api";
import QuestionCard from "./QuestionCard";
import ExamTimer from "./ExamTimer";
import SecurityModal from "./SecurityModal";
import CameraPreviewWindow from "./CameraPreviewWindow";
import AccessLostModal from "./AccessLostModal";

interface ExamContainerProps {
  exam: Exam;
  stream: MediaStream | null;
  onExamEnd: () => void;
}

export default function ExamContainer({ exam, stream, onExamEnd }: ExamContainerProps) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [pendingViolation, setPendingViolation] = useState<SecurityViolation | null>(null);
  const [accessLost, setAccessLost] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examActive, setExamActive] = useState(true);
  const violationsRef = useRef<SecurityViolation[]>([]);

  useMediaStream(exam.id, stream, examActive);

  const handleViolation = useCallback((v: SecurityViolation) => {
    violationsRef.current.push(v);
    setPendingViolation(v);
  }, []);

  const { enterFullscreen, exitFullscreen } = useExamSecurity({
    examId: exam.id,
    active: examActive && !accessLost, // pause security checks when access modal is open
    onViolation: handleViolation,
  });

  usePeriodicAccessCheck({
    stream,
    active: examActive,
    intervalMs: 60_000,
    onAccessLost: useCallback(() => {
      if (!accessLost) setAccessLost(true);
    }, [accessLost]),
  });

  useEffect(() => { enterFullscreen(); }, [enterFullscreen]);

  const doSubmit = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setExamActive(false);
    await exitFullscreen();
    try {
      await submitExam(exam.id, answers, violationsRef.current);
    } catch (err) {
      console.error("Submit failed:", err);
    }
    onExamEnd();
  }, [isSubmitting, answers, exam.id, exitFullscreen, onExamEnd]);

  const handleAnswerChange = useCallback((answer: Answer) => {
    setAnswers((prev) => {
      const idx = prev.findIndex((a) => a.questionId === answer.questionId);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = answer;
        return updated;
      }
      return [...prev, answer];
    });
  }, []);

  const answeredCount = answers.filter((a) => a.value.trim() !== "").length;
  const totalQuestions = exam.questions.length;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-gray-900 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
            <span className="font-semibold text-sm truncate">{exam.title}</span>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <span className="text-gray-400 text-sm hidden sm:inline">
              {answeredCount}/{totalQuestions} answered
            </span>
            <ExamTimer totalSeconds={exam.durationSeconds} onTimeUp={doSubmit} />
            <button
              onClick={doSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {isSubmitting ? "Submitting…" : "Submit"}
            </button>
          </div>
        </div>
        <div className="h-1 bg-gray-700">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Questions */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 pb-32">
        {exam.questions.map((question, idx) => (
          <QuestionCard
            key={question.id}
            question={question}
            index={idx}
            answer={answers.find((a) => a.questionId === question.id)}
            onChange={handleAnswerChange}
          />
        ))}
        <div className="pt-4">
          <button
            onClick={doSubmit}
            disabled={isSubmitting}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-lg rounded-2xl transition-colors shadow-lg"
          >
            {isSubmitting ? "Submitting…" : "Submit Exam"}
          </button>
          <p className="text-center text-gray-400 text-sm mt-3">
            {answeredCount} of {totalQuestions} questions answered
          </p>
        </div>
      </div>

      {/* Floating camera preview */}
      <CameraPreviewWindow stream={stream} />

      {/* Security violation modal */}
      <SecurityModal
        violation={pendingViolation}
        onCancel={async () => {
          setPendingViolation(null);
          await enterFullscreen();
          }}
        onContinueAndSubmit={async () => {
          setPendingViolation(null);
          await doSubmit();
        }}
      />

      {/* Access lost modal */}
      {accessLost && (
        <AccessLostModal
          onRestored={() => setAccessLost(false)}
          onGiveUp={doSubmit}
        />
      )}
    </div>
  );
}