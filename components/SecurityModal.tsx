"use client";

import { SecurityViolation } from "@/types/exam";

interface SecurityModalProps {
  violation: SecurityViolation | null;
  onContinueAndSubmit: () => void;
  onCancel: () => void;
}

const VIOLATION_LABELS: Record<string, string> = {
  tab_switch: "Tab Switch / Window Minimized",
  window_blur: "Window Lost Focus",
  fullscreen_exit: "Exited Fullscreen",
  page_unload: "Page Close / Refresh Attempted",
  devtools: "Developer Tools Opened",
  context_menu: "Right-Click Menu",
};

export default function SecurityModal({
  violation,
  onContinueAndSubmit,
  onCancel,
}: SecurityModalProps) {
  if (!violation) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-red-600 px-6 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">Security Alert</h2>
            <p className="text-red-200 text-sm">
              {VIOLATION_LABELS[violation.type] ?? violation.type}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            {violation.message}
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5">
            <p className="text-amber-800 text-xs font-medium">
              ⚠️ This violation has been recorded. Multiple violations may result in automatic disqualification.
            </p>
          </div>

          <p className="text-gray-800 font-semibold mb-1">What would you like to do?</p>
          <p className="text-gray-500 text-sm mb-5">
            Choose carefully — submitting will end your exam immediately and cannot be undone.
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors text-sm"
            >
              ↩ Return to Exam
            </button>
            <button
              onClick={onContinueAndSubmit}
              className="flex-1 px-4 py-3 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-600 border border-gray-200 hover:border-red-200 text-gray-600 font-semibold transition-colors text-sm"
            >
              Submit & Exit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}