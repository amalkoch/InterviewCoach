"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface LandingScreenProps {
  onBegin: () => void;
}

export function LandingScreen({ onBegin }: LandingScreenProps) {
  return (
    <motion.div
      key="landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col px-8 py-12"
    >
      {/* Tiny header rule */}
      <div className="flex items-center justify-between hairline-b pb-3">
        <div className="label">interview · coach</div>
        <div className="label">v0.1 · 2026</div>
      </div>

      {/* Hero */}
      <div className="flex flex-1 flex-col justify-center py-24">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="label mb-6"
        >
          01 — intro
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-5xl sm:text-6xl tracking-[-0.04em] leading-[1.02] font-medium max-w-xl"
        >
          A small tool to rehearse interviews,
          <span className="text-ink-3"> before the real one.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="mt-8 max-w-lg text-base leading-relaxed text-ink-2"
        >
          You speak. Four agents listen — one writes the question, one
          scores the answer, one advises, one summarizes. Each is the
          model best suited to its job.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-10 flex items-center gap-6"
        >
          <button
            onClick={onBegin}
            className="group inline-flex items-center gap-2 bg-ink px-5 py-2.5 text-sm text-paper transition-all hover:bg-accent"
          >
            Begin session
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
          <span className="label">~ 10 min · headphones on</span>
        </motion.div>
      </div>

      {/* Footnotes / metadata */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="hairline-t pt-5 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4"
      >
        <Footnote n="01" k="orchestrator" v="next.js · langgraph" />
        <Footnote n="02" k="voice" v="openai whisper" />
        <Footnote n="03" k="agents" v="gpt · deepseek · claude" />
        <Footnote n="04" k="ui" v="geist + monaspace krypton" />
      </motion.div>
    </motion.div>
  );
}

function Footnote({ n, k, v }: { n: string; k: string; v: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2">
        <span className="mono-accent text-[10px] text-ink-3">{n}</span>
        <span className="label">{k}</span>
      </div>
      <div className="mono-accent text-xs text-ink-2 lowercase">{v}</div>
    </div>
  );
}
