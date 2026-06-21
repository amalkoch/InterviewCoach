"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  RefreshCw,
} from "lucide-react";
import { ScoreRing } from "@/components/ScoreRing";
import type { FeedbackReport } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FeedbackScreenProps {
  report: FeedbackReport;
  onRestart: () => void;
  onHome: () => void;
}

const DIMENSIONS = [
  { key: "clarity", label: "Clarity" },
  { key: "structure", label: "Structure" },
  { key: "relevance", label: "Relevance" },
  { key: "impact", label: "Impact" },
] as const;

export function FeedbackScreen({
  report,
  onRestart,
  onHome,
}: FeedbackScreenProps) {
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      key="feedback"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative mx-auto flex min-h-screen w-full max-w-4xl flex-col px-8 py-10"
    >
      {/* Header */}
      <div className="flex items-center justify-between hairline-b pb-3">
        <button
          onClick={onHome}
          className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span className="label">home</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="label">04 — report</div>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-ink-2 hover:text-ink hairline transition-colors"
          >
            <Download className="size-3" />
            export
          </button>
          <button
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 bg-ink text-paper px-3 py-1.5 text-xs hover:bg-accent transition-colors"
          >
            <RefreshCw className="size-3" />
            another round
          </button>
        </div>
      </div>

      {/* Header — closing note from synthesizer */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="py-12"
      >
        <div className="label mb-4">closing note</div>
        <p className="text-2xl sm:text-3xl tracking-[-0.03em] leading-snug font-medium max-w-3xl">
          {report.closingNote || "Session complete."}
        </p>
      </motion.div>

      {/* Score + dimensions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="hairline-t pt-8"
      >
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex justify-center sm:justify-start">
            <ScoreRing value={report.overall} />
          </div>
          <div className="space-y-5">
            {DIMENSIONS.map(({ key, label }, i) => {
              const v = report.scores[key];
              return (
                <div key={key}>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <span className="text-sm text-ink-2">{label}</span>
                    <span className="mono-accent text-sm tabular-nums">
                      {v}<span className="text-ink-3">/10</span>
                    </span>
                  </div>
                  <div className="h-px relative">
                    <div className="absolute inset-0 bg-ink-4/50" />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${v * 10}%` }}
                      transition={{
                        delay: 0.4 + i * 0.08,
                        duration: 1.0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-y-0 left-0 bg-ink"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Three columns */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="hairline-t mt-10 grid grid-cols-1 gap-0 sm:grid-cols-3 sm:gap-px sm:bg-ink-4/30"
      >
        <Column n="01" title="strengths" items={report.strengths} />
        <Column n="02" title="to sharpen" items={report.improvements} />
        <Column n="03" title="study plan" items={report.studyPlan} />
      </motion.div>

      {/* Question + answer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.5 }}
        className="hairline-t mt-10 py-8"
      >
        <div className="mb-3 flex items-baseline gap-3">
          <span className="mono-accent text-[10px] text-ink-3">Q.01</span>
          <span className="label">question</span>
          <div className="flex-1 hairline-b" />
          <span className="label">gpt-4o</span>
        </div>
        <p className="text-base leading-relaxed text-ink mb-6">
          {report.question}
        </p>

        <div className="mb-3 flex items-baseline gap-3">
          <span className="mono-accent text-[10px] text-ink-3">A.01</span>
          <span className="label">your answer</span>
          <div className="flex-1 hairline-b" />
          <span className="label">scored · deepseek-v3</span>
        </div>
        <blockquote className="hairline-l pl-4 text-sm leading-relaxed text-ink-2 italic">
          {report.answer}
        </blockquote>
      </motion.div>

      <div className="h-16" />
    </motion.div>
  );
}

function Column({
  n,
  title,
  items,
}: {
  n: string;
  title: string;
  items: string[];
}) {
  return (
    <div className={cn("bg-paper p-6")}>
      <div className="mb-5 flex items-baseline gap-3">
        <span className="mono-accent text-[10px] text-ink-3">{n}</span>
        <span className="label">{title}</span>
      </div>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 + i * 0.06, duration: 0.4 }}
            className="flex gap-3 text-sm leading-relaxed text-ink-2"
          >
            <span className="mono-accent shrink-0 text-[10px] text-ink-3 pt-0.5">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>{item}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
