import { Answer, Exam, SecurityViolation } from "@/types/exam";
// import axios from "axios";

// const BASE_URL = "http://localhost:8000/api";

// ─────────────────────────────────────────────
// Fetch exam data from backend
// ─────────────────────────────────────────────
export async function fetchExam(_examId: string): Promise<Exam> {
  // TODO: Uncomment when backend is ready
  // const { data } = await axios.get<Exam>(`${BASE_URL}/exams/${examId}`);
  // return data;

  // Dummy: simulate network delay
  await new Promise((r) => setTimeout(r, 500));
  const { DUMMY_EXAM } = await import("./dummyData");
  return DUMMY_EXAM;
}

// ─────────────────────────────────────────────
// Submit answers
// ─────────────────────────────────────────────
export async function submitExam(
  examId: string,
  answers: Answer[],
  violations: SecurityViolation[]
): Promise<void> {
  console.log("[API] submitExam called", { examId, answers, violations });
  // TODO: Uncomment when backend is ready
  // await axios.post(`${BASE_URL}/exams/${examId}/submit`, { answers, violations });

  await new Promise((r) => setTimeout(r, 300));
  console.log("[API] Exam submitted (dummy)");
}

// ─────────────────────────────────────────────
// Upload a video/audio chunk to backend
// ─────────────────────────────────────────────
export async function uploadMediaChunk(
  examId: string,
  chunk: Blob,
  chunkIndex: number
): Promise<void> {
  console.log(
    `[API] uploadMediaChunk: exam=${examId}, chunk=${chunkIndex}, size=${chunk.size}B`
  );
  // TODO: Uncomment when backend is ready
  // const formData = new FormData();
  // formData.append("chunk", chunk, `chunk_${chunkIndex}.webm`);
  // formData.append("chunkIndex", String(chunkIndex));
  // await axios.post(`${BASE_URL}/exams/${examId}/media-chunk`, formData, {
  //   headers: { "Content-Type": "multipart/form-data" },
  // });
}

// ─────────────────────────────────────────────
// Log a security violation to backend
// ─────────────────────────────────────────────
export async function logViolation(
  examId: string,
  violation: SecurityViolation
): Promise<void> {
  console.warn("[API] Security violation logged:", violation);
  // TODO: Uncomment when backend is ready
  // await axios.post(`${BASE_URL}/exams/${examId}/violations`, violation);
}