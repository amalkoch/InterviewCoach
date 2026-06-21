"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type {
  ExperienceLevel,
  InterviewMode,
  SessionConfig,
} from "@/lib/session";
import { cn } from "@/lib/utils";

interface SetupScreenProps {
  onBack: () => void;
  onStart: (config: SessionConfig) => void;
}

const ROLES = [
  "Software Engineer",
  "Data Scientist",
  "Product Manager",
  "ML Engineer",
  "Designer",
  "Other",
];

const LEVELS: { id: ExperienceLevel; label: string; hint: string }[] = [
  { id: "intern", label: "Intern", hint: "first" },
  { id: "junior", label: "Junior", hint: "0–2y" },
  { id: "mid", label: "Mid", hint: "3–5y" },
  { id: "senior", label: "Senior", hint: "6–9y" },
  { id: "staff", label: "Staff+", hint: "10y+" },
];

const MODES: { id: InterviewMode; label: string; desc: string }[] = [
  { id: "behavioral", label: "Behavioral", desc: "STAR · leadership · conflict" },
  { id: "technical", label: "Technical", desc: "concepts · trade-offs · reasoning" },
  { id: "mixed", label: "Mixed", desc: "a balanced loop" },
];

export function SetupScreen({ onBack, onStart }: SetupScreenProps) {
  const [role, setRole] = useState<string>(ROLES[0]);
  const [customRole, setCustomRole] = useState("");
  const [level, setLevel] = useState<ExperienceLevel>("mid");
  const [mode, setMode] = useState<InterviewMode>("mixed");

  const finalRole = role === "Other" ? customRole.trim() : role;
  const canStart = finalRole.length > 0;

  return (
    <motion.div
      key="setup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col px-8 py-12"
    >
      {/* Header */}
      <div className="flex items-center justify-between hairline-b pb-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span className="label">back</span>
        </button>
        <div className="label">02 — setup</div>
      </div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="py-10"
      >
        <h2 className="text-3xl sm:text-4xl tracking-[-0.03em] leading-tight font-medium max-w-xl">
          What are you practicing for?
        </h2>
        <p className="mt-2 text-sm text-ink-2 max-w-md">
          You can change any of this later.
        </p>
      </motion.div>

      {/* Sections */}
      <div className="flex flex-col">
        {/* Role */}
        <Section n="01" title="role">
          <div className="grid grid-cols-2 gap-px bg-ink-4/30 sm:grid-cols-3">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={cn(
                  "bg-card px-4 py-3 text-left text-sm transition-colors",
                  role === r
                    ? "text-ink bg-accent/[0.06]"
                    : "text-ink-2 hover:text-ink hover:bg-paper-2",
                )}
              >
                {r}
              </button>
            ))}
          </div>
          {role === "Other" && (
            <input
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. DevRel Engineer"
              className="mt-3 w-full hairline bg-card px-4 py-3 text-sm focus:border-accent focus:outline-none placeholder:text-ink-3"
            />
          )}
        </Section>

        {/* Level */}
        <Section n="02" title="experience">
          <div className="grid grid-cols-5 gap-px bg-ink-4/30">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLevel(l.id)}
                className={cn(
                  "bg-card px-3 py-3 text-center transition-colors",
                  level === l.id
                    ? "bg-accent/[0.06]"
                    : "hover:bg-paper-2",
                )}
              >
                <div
                  className={cn(
                    "text-sm",
                    level === l.id ? "text-ink" : "text-ink-2",
                  )}
                >
                  {l.label}
                </div>
                <div className="mono-accent mt-1 text-[10px] text-ink-3">
                  {l.hint}
                </div>
              </button>
            ))}
          </div>
        </Section>

        {/* Mode */}
        <Section n="03" title="interview type">
          <div className="grid grid-cols-1 gap-px bg-ink-4/30 sm:grid-cols-3">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={cn(
                  "bg-card p-4 text-left transition-colors",
                  mode === m.id ? "bg-accent/[0.06]" : "hover:bg-paper-2",
                )}
              >
                <div
                  className={cn(
                    "text-sm",
                    mode === m.id ? "text-ink" : "text-ink-2",
                  )}
                >
                  {m.label}
                </div>
                <div className="mono-accent mt-1 text-[10px] text-ink-3 lowercase">
                  {m.desc}
                </div>
              </button>
            ))}
          </div>
        </Section>
      </div>

      {/* CTA */}
      <div className="mt-10 flex items-center justify-between hairline-t pt-5">
        <span className="label">summary · {finalRole || "—"} · {level} · {mode}</span>
        <button
          disabled={!canStart}
          onClick={() => canStart && onStart({ role: finalRole, level, mode })}
          className={cn(
            "group inline-flex items-center gap-2 px-5 py-2.5 text-sm transition-all",
            canStart
              ? "bg-ink text-paper hover:bg-accent"
              : "bg-paper-2 text-ink-3 cursor-not-allowed",
          )}
        >
          Begin interview
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </motion.div>
  );
}

function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="hairline-t py-6">
      <div className="mb-4 flex items-baseline gap-3">
        <span className="mono-accent text-[10px] text-ink-3">{n}</span>
        <span className="label">{title}</span>
      </div>
      {children}
    </div>
  );
}
