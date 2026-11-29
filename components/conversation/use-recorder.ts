"use client";

// ============================================================================
// components/conversation/use-recorder.ts
// Nagrywanie wypowiedzi z mikrofonu (MediaRecorder): start -> stop zwraca nagranie.
// Format wybierany pod przeglądarkę (webm w Chrome/Androidzie, mp4 w Safari),
// automatyczne zatrzymanie po MAX_RECORD_MS, czytelne komunikaty o odmowie dostępu.
// ============================================================================
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MAX_RECORD_MS, pickRecorderMime } from "@/lib/conversation/core";

const noopSubscribe = () => () => {};
const recordingSupported = () =>
  typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && "MediaRecorder" in window;

export function useRecorder(onAutoStop: (blob: Blob) => void) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const supported = useSyncExternalStore(noopSubscribe, recordingSupported, () => false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoRef = useRef(onAutoStop);
  useEffect(() => {
    autoRef.current = onAutoStop;
  });

  const cleanup = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    setRecording(false);
    setElapsed(0);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const stop = useCallback((): Promise<Blob | null> => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      cleanup();
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        cleanup();
        resolve(blob.size > 0 ? blob : null);
      };
      recorder.stop();
    });
  }, [cleanup]);

  const start = useCallback(async (): Promise<boolean> => {
    setError(null);
    if (!supported) {
      setError("Ta przeglądarka nie obsługuje nagrywania. Użyj trybu pisania.");
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = pickRecorderMime((m) => MediaRecorder.isTypeSupported(m));
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      const startedAt = Date.now();
      tickRef.current = setInterval(() => {
        const ms = Date.now() - startedAt;
        setElapsed(ms);
        if (ms >= MAX_RECORD_MS) {
          void stop().then((blob) => blob && autoRef.current(blob));
        }
      }, 200);
      return true;
    } catch (err) {
      cleanup();
      const name = (err as { name?: string } | null)?.name;
      setError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "Brak zgody na mikrofon. Zezwól na dostęp w ustawieniach przeglądarki albo użyj trybu pisania."
          : name === "NotFoundError"
            ? "Nie znaleziono mikrofonu. Użyj trybu pisania."
            : "Nie udało się włączyć mikrofonu. Spróbuj ponownie."
      );
      return false;
    }
  }, [supported, cleanup, stop]);

  const cancel = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    cleanup();
  }, [cleanup]);

  return { supported, recording, elapsed, error, start, stop, cancel };
}
