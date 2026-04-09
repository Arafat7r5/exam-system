"use client";

import { Question, Answer } from "@/types/exam";

interface QuestionCardProps {
  question: Question;
  index: number;
  answer: Answer | undefined;
  onChange: (answer: Answer) => void;
}

export default function QuestionCard({
  question,
  index,
  answer,
  onChange,
}: QuestionCardProps) {
  const handleMCQ = (optionId: string) => {
    onChange({ questionId: question.id, value: optionId });
  };

  const handleWritten = (text: string) => {
    onChange({ questionId: question.id, value: text });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Question header */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
          <p className="text-gray-800 font-medium leading-relaxed pt-1">{question.text}</p>
        </div>
        <div className="flex-shrink-0 flex flex-col items-end gap-1">
          <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">
            {question.marks} marks
          </span>
          <span className="text-xs text-gray-400 uppercase tracking-wide">
            {question.type === "mcq" ? "Multiple Choice" : "Written"}
          </span>
        </div>
      </div>

      {/* Answer area */}
      <div className="px-6 py-5">
        {question.type === "mcq" && question.options ? (
          <div className="space-y-3">
            {question.options.map((option) => {
              const selected = answer?.value === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    selected
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      selected ? "border-blue-500" : "border-gray-300"
                    }`}
                  >
                    {selected && (
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    )}
                  </div>
                  <input
                    type="radio"
                    name={question.id}
                    value={option.id}
                    checked={selected}
                    onChange={() => handleMCQ(option.id)}
                    className="sr-only"
                  />
                  <span className="text-gray-700 text-sm">{option.text}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <textarea
            value={answer?.value ?? ""}
            onChange={(e) => handleWritten(e.target.value)}
            placeholder="Type your answer here..."
            rows={6}
            className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-y transition-colors"
            style={{ userSelect: "text", WebkitUserSelect: "text" }}
          />
        )}
      </div>
    </div>
  );
}