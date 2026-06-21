"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Keyboard,
  Square,
  ArrowRight,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { VoiceWaveform } from "@/components/VoiceWaveform";
import {
  AgentTrail,
  type AgentName,
  type AgentStatus,
} from "@/components/AgentTrail";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import type {
  Advice,
  Evaluation,
  FeedbackReport,
  SessionConfig,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface InterviewScreenProps {
  config: SessionConfig;
  onExit: () => void;
  onFinish: (report: FeedbackReport) => void;
}

type InputMode = "voice" | "text";

const MODELS: Record<AgentName, string> = {
  "Question Generator": "gpt-4o",
  "Answer Evaluator": "deepseek-v3",
  "Career Advisor": "claude-4.5",
  "Feedback Synthesizer": "gpt-4o",
};

const INITIAL_STATUSES: Record<AgentName, AgentStatus> = {
  "Question Generator": "idle",
  "Answer Evaluator": "idle",
  "Career Advisor": "idle",
  "Feedback Synthesizer": "idle",
};

type Phase =
  | "loading-question"
  | "ready"
  | "transcribing"
  | "answer-ready"
  | "processing"
  | "done"
  | "error";

export function InterviewScreen({
  config,
  onExit,
  onFinish,
}: InterviewScreenProps) {
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [phase, setPhase] = useState<Phase>("loading-question");
  const [question, setQuestion] = useState<string>("");
  const [transcript, setTranscript] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeAgent, setActiveAgent] = useState<AgentName | null>(
    "Question Generator",
  );
  const [statuses, setStatuses] = useState<Record<AgentName, AgentStatus>>({
    ...INITIAL_STATUSES,
    "Question Generator": "thinking",
  });

  const recorder = useAudioRecorder();
  const recording = recorder.status === "recording";

  // Fetch the initial question
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/agents/question", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ config }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? `HTTP ${res.status}`);
        }
        const { question: q } = (await res.json()) as { question: string };
        if (cancelled) return;
        setQuestion(q);
        setStatuses((s) => ({ ...s, "Question Generator": "done" }));
        setActiveAgent(null);
        setPhase("ready");
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load question",
        );
        setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [config]);

  // Timer
  useEffect(() => {
    if (!recording) return;
    const start = Date.now();
    setElapsed(0);
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [recording]);

  const startRecording = async () => {
    setTranscript("");
    setErrorMsg(null);
    await recorder.start();
  };

  const stopRecordingAndTranscribe = async () => {
    const blob = await recorder.stop();
    if (!blob) {
      setErrorMsg("No audio captured");
      return;
    }
    setPhase("transcribing");
    try {
      const form = new FormData();
      const ext = blob.type.includes("webm") ? "webm" : "ogg";
      form.append("audio", blob, `answer.${ext}`);
      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `HTTP ${res.status}`);
      }
      const { text } = (await res.json()) as { text: string };
      setTranscript(text);
      setPhase("answer-ready");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Transcription failed");
      setPhase("ready");
    }
  };

  const submitAnswer = async () => {
    if (!transcript.trim()) return;
    setPhase("processing");
    setErrorMsg(null);

    try {
      // Evaluate
      setActiveAgent("Answer Evaluator");
      setStatuses((s) => ({ ...s, "Answer Evaluator": "thinking" }));
      const evalRes = await fetch("/api/agents/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config, question, answer: transcript }),
      });
      if (!evalRes.ok) {
        const j = await evalRes.json().catch(() => ({}));
        throw new Error(`Evaluator: ${j.error ?? evalRes.status}`);
      }
      const evaluation = (await evalRes.json()) as Evaluation;
      setStatuses((s) => ({ ...s, "Answer Evaluator": "done" }));

      // Advise
      setActiveAgent("Career Advisor");
      setStatuses((s) => ({ ...s, "Career Advisor": "thinking" }));
      const adviseRes = await fetch("/api/agents/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          question,
          answer: transcript,
          evaluation,
        }),
      });
      if (!adviseRes.ok) {
        const j = await adviseRes.json().catch(() => ({}));
        throw new Error(`Advisor: ${j.error ?? adviseRes.status}`);
      }
      const advice = (await adviseRes.json()) as Advice;
      setStatuses((s) => ({ ...s, "Career Advisor": "done" }));

      // Synthesize
      setActiveAgent("Feedback Synthesizer");
      setStatuses((s) => ({ ...s, "Feedback Synthesizer": "thinking" }));
      const synRes = await fetch("/api/agents/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          answer: transcript,
          evaluation,
          advice,
        }),
      });
      if (!synRes.ok) {
        const j = await synRes.json().catch(() => ({}));
        throw new Error(`Synthesizer: ${j.error ?? synRes.status}`);
      }
      const report = (await synRes.json()) as FeedbackReport;
      setStatuses((s) => ({ ...s, "Feedback Synthesizer": "done" }));
      setActiveAgent(null);
      setPhase("done");

      setTimeout(() => onFinish(report), 700);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Pipeline failed");
      setPhase("error");
    }
  };

  const fmtTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const micDisabled =
    phase === "loading-question" ||
    phase === "transcribing" ||
    phase === "processing" ||
    phase === "done";

  const canSubmit =
    transcript.trim().length > 0 &&
    (phase === "ready" || phase === "answer-ready");

  const phaseLabel =
    phase === "loading-question"
      ? "writing question…"
      : phase === "transcribing"
        ? "transcribing…"
        : phase === "processing"
          ? "agents thinking…"
          : phase === "done"
            ? "done"
            : recording
              ? "listening"
              : "ready";

  return (
    <motion.div
      key="interview"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative mx-auto flex min-h-screen w-full max-w-4xl flex-col px-8 py-10"
    >
      {/* Header */}
      <div className="flex items-center justify-between hairline-b pb-3">
        <div className="flex items-center gap-4">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink transition-colors"
          >
            <X className="size-3.5" />
            <span className="label">exit</span>
          </button>
          <div className="label">
            {config.role} · {config.level} · {config.mode}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2">
            <span
              className={cn(
                "block size-1.5",
                recording
                  ? "bg-accent animate-pulse-dot"
                  : phase === "done"
                    ? "bg-ink"
                    : "bg-ink-4",
              )}
            />
            <span className="label">{phaseLabel}</span>
          </div>
          <span className="mono-accent text-xs tabular-nums text-ink-2">
            {fmtTime(elapsed)}
          </span>
        </div>
      </div>

      {/* Agent pipeline */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.05, duration: 0.5 }}
        className="hairline-b"
      >
        <AgentTrail
          active={activeAgent}
          statuses={statuses}
          models={MODELS}
        />
      </motion.div>

      {/* Question */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="py-12"
      >
        <div className="mb-4 flex items-baseline gap-3">
          <span className="mono-accent text-[10px] text-ink-3">Q.01</span>
          <span className="label">question</span>
          <div className="flex-1 hairline-b" />
          <span className="mono-accent text-[10px] text-ink-3 uppercase">
            gpt-4o
          </span>
        </div>
        {question ? (
          <p className="text-2xl sm:text-3xl tracking-[-0.03em] leading-snug font-medium max-w-3xl">
            {question}
          </p>
        ) : (
          <div className="flex items-center gap-3 text-ink-2">
            <Loader2 className="size-4 animate-spin" />
            <span className="text-sm">
              writing a question for a {config.level} {config.role}…
            </span>
          </div>
        )}
      </motion.div>

      {/* Error banner */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mb-4 flex items-start gap-2 border-l-2 border-l-accent bg-accent/[0.04] p-3 text-sm text-ink"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input area */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className="hairline-t pt-6"
      >
        {/* Mode toggle */}
        <div className="mb-6 flex items-center gap-3">
          <span className="label">input</span>
          <div className="hairline inline-flex">
            <button
              onClick={() => setInputMode("voice")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors",
                inputMode === "voice"
                  ? "bg-ink text-paper"
                  : "text-ink-2 hover:text-ink",
              )}
            >
              <Mic className="size-3" />
              speak
            </button>
            <button
              onClick={() => setInputMode("text")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors hairline-l",
                inputMode === "text"
                  ? "bg-ink text-paper"
                  : "text-ink-2 hover:text-ink",
              )}
            >
              <Keyboard className="size-3" />
              type
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {inputMode === "voice" ? (
            <motion.div
              key="voice"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center"
            >
              <VoiceWaveform active={recording} />

              <button
                onClick={() =>
                  recording ? stopRecordingAndTranscribe() : startRecording()
                }
                disabled={micDisabled}
                className={cn(
                  "mt-6 inline-flex h-12 items-center gap-2 px-5 text-sm transition-all",
                  recording
                    ? "bg-accent text-paper"
                    : micDisabled
                      ? "bg-paper-2 text-ink-3 cursor-not-allowed"
                      : "bg-ink text-paper hover:bg-accent",
                )}
              >
                {phase === "transcribing" ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    transcribing
                  </>
                ) : recording ? (
                  <>
                    <Square className="size-3 fill-current" />
                    stop
                  </>
                ) : (
                  <>
                    <Mic className="size-3.5" />
                    record
                  </>
                )}
              </button>

              <div className="label mt-3">
                {recording
                  ? "tap to stop · whisper will transcribe"
                  : phase === "done"
                    ? "answer captured"
                    : "tap to start"}
              </div>

              <AnimatePresence>
                {transcript && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-10 w-full"
                  >
                    <div className="mb-3 flex items-baseline gap-3">
                      <span className="mono-accent text-[10px] text-ink-3">
                        A.01
                      </span>
                      <span className="label">transcript</span>
                      <div className="flex-1 hairline-b" />
                      <span className="label">whisper-1</span>
                    </div>
                    <textarea
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      rows={Math.min(
                        9,
                        Math.max(3, transcript.split("\n").length + 1),
                      )}
                      disabled={phase === "processing" || phase === "done"}
                      className="w-full hairline bg-card resize-none p-4 text-sm leading-relaxed focus:border-accent focus:outline-none disabled:opacity-70"
                    />
                    <div className="mt-3 flex items-center justify-between">
                      <span className="label">
                        edit if whisper got something wrong
                      </span>
                      <button
                        onClick={submitAnswer}
                        disabled={!canSubmit}
                        className={cn(
                          "inline-flex items-center gap-2 px-4 py-2 text-xs transition-all",
                          canSubmit
                            ? "bg-ink text-paper hover:bg-accent"
                            : "bg-paper-2 text-ink-3 cursor-not-allowed",
                        )}
                      >
                        submit
                        <ArrowRight className="size-3" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="type your answer..."
                rows={8}
                disabled={phase === "processing" || phase === "done"}
                className="w-full hairline bg-card resize-none p-4 text-sm leading-relaxed focus:border-accent focus:outline-none placeholder:text-ink-3 disabled:opacity-70"
              />
              <div className="mt-3 flex items-center justify-between">
                <span className="label">{transcript.length} chars</span>
                <button
                  onClick={submitAnswer}
                  disabled={!canSubmit}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2 text-xs transition-all",
                    canSubmit
                      ? "bg-ink text-paper hover:bg-accent"
                      : "bg-paper-2 text-ink-3 cursor-not-allowed",
                  )}
                >
                  submit
                  <ArrowRight className="size-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
