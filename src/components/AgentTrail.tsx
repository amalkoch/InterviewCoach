"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export type AgentName =
  | "Question Generator"
  | "Answer Evaluator"
  | "Career Advisor"
  | "Feedback Synthesizer";

export type AgentStatus = "idle" | "thinking" | "done";

interface AgentTrailProps {
  active: AgentName | null;
  statuses: Record<AgentName, AgentStatus>;
  models: Record<AgentName, string>;
}

const ORDER: AgentName[] = [
  "Question Generator",
  "Answer Evaluator",
  "Career Advisor",
  "Feedback Synthesizer",
];

/**
 * Numbered horizontal pipeline. Hairline dividers between nodes.
 * Active node shows the cobalt accent. Done nodes show ink.
 */
export function AgentTrail({ active, statuses, models }: AgentTrailProps) {
  return (
    <div className="grid grid-cols-4 gap-0">
      {ORDER.map((name, idx) => {
        const status = statuses[name];
        const isActive = active === name;
        const idxLabel = String(idx + 1).padStart(2, "0");

        return (
          <div
            key={name}
            className={cn(
              "relative flex flex-col gap-2 px-4 py-3",
              idx < ORDER.length - 1 && "hairline-r",
            )}
          >
            <div className="flex items-center gap-2">
              <span className="mono-accent text-[10px] text-ink-3">
                {idxLabel}
              </span>
              <div className="relative">
                <span
                  className={cn(
                    "block size-1.5",
                    status === "done"
                      ? "bg-ink"
                      : isActive
                        ? "bg-accent"
                        : "bg-ink-4",
                  )}
                />
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.8, 0, 0.8] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                      className="absolute inset-[-3px] border border-accent"
                    />
                  )}
                </AnimatePresence>
              </div>
            </div>
            <div
              className={cn(
                "text-xs leading-tight",
                isActive
                  ? "text-ink"
                  : status === "done"
                    ? "text-ink"
                    : "text-ink-3",
              )}
            >
              {name}
            </div>
            <div className="mono-accent text-[10px] uppercase text-ink-3 tracking-wider">
              {models[name]}
            </div>
          </div>
        );
      })}
    </div>
  );
}
