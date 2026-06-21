"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type RecorderStatus =
  | "idle"
  | "requesting-permission"
  | "ready"
  | "recording"
  | "stopped"
  | "error";

interface UseAudioRecorderResult {
  status: RecorderStatus;
  error: string | null;
  /** Most recent recording. Cleared when start() is called again. */
  blob: Blob | null;
  start: () => Promise<void>;
  stop: () => Promise<Blob | null>;
  reset: () => void;
}

/**
 * Thin MediaRecorder wrapper. Captures opus-in-webm by default.
 *
 * Usage:
 *   const { status, start, stop, blob } = useAudioRecorder();
 *   await start();
 *   ...
 *   const finalBlob = await stop();
 */
export function useAudioRecorder(): UseAudioRecorderResult {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopResolveRef = useRef<((b: Blob | null) => void) | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setBlob(null);
    chunksRef.current = [];

    if (typeof window === "undefined" || !navigator.mediaDevices) {
      setStatus("error");
      setError("Audio recording is not supported in this browser");
      return;
    }

    try {
      setStatus("requesting-permission");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Prefer webm/opus; fall back to default
      const mimeType =
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : undefined;

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const finalBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setBlob(finalBlob);
        setStatus("stopped");
        // Release the mic
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        stopResolveRef.current?.(finalBlob);
        stopResolveRef.current = null;
      };

      recorder.start();
      setStatus("recording");
    } catch (err) {
      setStatus("error");
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to start microphone";
      setError(msg);
    }
  }, []);

  const stop = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const rec = recorderRef.current;
      if (!rec || rec.state === "inactive") {
        resolve(null);
        return;
      }
      stopResolveRef.current = resolve;
      rec.stop();
    });
  }, []);

  const reset = useCallback(() => {
    setBlob(null);
    setError(null);
    setStatus("idle");
    chunksRef.current = [];
  }, []);

  return { status, error, blob, start, stop, reset };
}
