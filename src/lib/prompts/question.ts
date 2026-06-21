/**
 * Question Generator — RISEN framework (Role · Instruction · Steps · End · Narrowing)
 *
 * Designed for OpenAI gpt-4o-mini. Single-turn, no preamble, returns one
 * interview question as plain text (no JSON wrapper, no quotation marks).
 */

import type { SessionConfig } from "@/lib/types";

export function buildQuestionPrompt(config: SessionConfig): {
  system: string;
  user: string;
} {
  const system = `You are a senior interviewer at a top tech company. You write one realistic interview question per turn. You never add preamble, greetings, numbering, or quotation marks. You output the question and only the question.`;

  const styleByMode: Record<typeof config.mode, string> = {
    behavioral:
      "Behavioral. Probe leadership, conflict, ownership, ambiguity, or growth. Phrase it as a STAR-eligible prompt.",
    technical:
      "Technical. Probe conceptual depth, trade-offs, system design intuition, or how the candidate reasons through unfamiliar problems. Avoid trivia.",
    mixed:
      "Mixed. Either a behavioral STAR-style prompt OR a conceptual technical question — pick whichever fits a senior interviewer's natural flow today.",
  };

  const levelGuidance: Record<typeof config.level, string> = {
    intern: "Calibrate to an intern — accessible, not gatekeeping. Focus on potential and learning.",
    junior: "Calibrate to 0–2 years of experience.",
    mid: "Calibrate to 3–5 years of experience — assume working autonomy.",
    senior:
      "Calibrate to 6–9 years — assume mentoring, project ownership, cross-team work.",
    staff:
      "Calibrate to 10+ years and staff-level scope — strategy, org-wide impact, technical leadership.",
  };

  const user = `<instruction>
Generate ONE interview question for the candidate described below.
</instruction>

<steps>
1. Read the candidate role, level, and interview mode.
2. Pick a question that a thoughtful interviewer at that level would actually ask.
3. Keep it 1–2 sentences. Specific enough to be answerable, open enough to invite a story or reasoning.
4. Do not number it. Do not quote it. Do not add "Question:" or any prefix.
</steps>

<candidate>
Role: ${config.role}
Level: ${config.level} — ${levelGuidance[config.level]}
Mode: ${config.mode} — ${styleByMode[config.mode]}
</candidate>

<end_goal>
One question. Plain text. Nothing else.
</end_goal>

<narrowing>
- Avoid clichés ("biggest weakness", "where do you see yourself in 5 years").
- Avoid trick puzzles and brain teasers.
- Avoid questions that require external knowledge of a specific company.
- Output must be a single question that ends with "?".
</narrowing>`;

  return { system, user };
}
