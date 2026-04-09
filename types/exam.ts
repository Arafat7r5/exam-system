export type QuestionType = "mcq" | "written";

export interface MCQOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: MCQOption[]; // only for MCQ
  marks: number;
}

export interface Exam {
  id: string;
  title: string;
  durationSeconds: number; // total exam time in seconds
  questions: Question[];
}

export interface Answer {
  questionId: string;
  value: string; // selected option id for MCQ, text for written
}

export type SecurityViolationType =
  | "tab_switch"
  | "window_blur"
  | "fullscreen_exit"
  | "page_unload"
  | "devtools"
  | "context_menu";

export interface SecurityViolation {
  type: SecurityViolationType;
  timestamp: number;
  message: string;
}