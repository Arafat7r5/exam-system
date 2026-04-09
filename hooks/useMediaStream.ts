import { useEffect, useRef, useCallback } from "react";
import { uploadMediaChunk } from "@/lib/api";

const CHUNK_INTERVAL_MS = 5000; // send a chunk every 5 seconds

export function useMediaStream(
  examId: string,
  stream: MediaStream | null,
  active: boolean
) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunkIndexRef = useRef(0);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }, []);

  useEffect(() => {
    if (!stream || !active) return;

    // Pick a supported MIME type
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : MediaRecorder.isTypeSupported("video/webm")
      ? "video/webm"
      : "";

    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
    recorderRef.current = recorder;

    recorder.ondataavailable = async (event) => {
      if (event.data && event.data.size > 0) {
        const idx = chunkIndexRef.current++;
        try {
          await uploadMediaChunk(examId, event.data, idx);
        } catch (err) {
          console.error("[MediaStream] Failed to upload chunk:", err);
        }
      }
    };

    recorder.start(CHUNK_INTERVAL_MS); // triggers ondataavailable every N ms

    return () => {
      if (recorder.state !== "inactive") recorder.stop();
    };
  }, [stream, active, examId]);

  return { stopRecording };
}