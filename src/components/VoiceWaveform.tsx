"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface VoiceWaveformProps {
  active: boolean;
  bars?: number;
  className?: string;
}

/**
 * Monochrome waveform. Active: bars oscillate with staggered timing.
 * Idle: flat baseline.
 */
export function VoiceWaveform({
  active,
  bars = 40,
  className,
}: VoiceWaveformProps) {
  return (
    <div
      className={cn(
        "flex h-10 items-center justify-center gap-[2px]",
        className,
      )}
    >
      {Array.from({ length: bars }).map((_, i) => {
        const center = (bars - 1) / 2;
        const distance = Math.abs(i - center) / center;
        const envelope = 1 - distance * 0.6;

        return (
          <motion.span
            key={i}
            className="block w-[2px] bg-ink"
            style={{ transformOrigin: "center" }}
            initial={{ scaleY: 0.1 }}
            animate={
              active
                ? {
                    scaleY: [
                      0.18 * envelope,
                      0.8 * envelope,
                      0.35 * envelope,
                      1.0 * envelope,
                      0.28 * envelope,
                    ],
                    height: "100%",
                  }
                : { scaleY: 0.1 }
            }
            transition={
              active
                ? {
                    duration: 1.0 + Math.random() * 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.035,
                  }
                : { duration: 0.3 }
            }
          />
        );
      })}
    </div>
  );
}
