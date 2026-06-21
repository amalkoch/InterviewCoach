"use client";

import { motion } from "framer-motion";

interface ScoreRingProps {
  value: number; // 0–100
  size?: number;
  stroke?: number;
}

/**
 * Monochrome score ring — ink stroke on a neutral track.
 * Numeric value in tabular figures inside.
 */
export function ScoreRing({ value, size = 160, stroke = 6 }: ScoreRingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(10,10,10,0.08)"
          strokeWidth={stroke}
          fill="transparent"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#0a0a0a"
          strokeWidth={stroke}
          strokeLinecap="square"
          fill="transparent"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="text-4xl tabular-nums tracking-tight font-medium"
        >
          {value}
          <span className="text-ink-3 text-base font-normal">/100</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="label mt-2"
        >
          overall
        </motion.div>
      </div>
    </div>
  );
}
