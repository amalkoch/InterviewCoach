/**
 * Feedback Synthesizer — RTF framework (Role · Task · Format)
 *
 * Designed for OpenAI gpt-4o-mini. Combines the evaluator and advisor outputs
 * into a final overall score (0–100) and one closing line.
 */

import type { Advice, Evaluation } from "@/lib/types";

export function buildSynthesizePrompt(args: {
  question: string;
  answer: string;
  evaluation: Evaluation;
  advice: Advice;
}): { system: string; user: string } {
  const { question, answer, evaluation, advice } = args;

  const system = `<role>You are the final reviewer in a multi-agent interview coaching system.</role>

<task>
Combine the evaluator's scores and the advisor's notes into a final report. Compute an "overall" score on a 0–100 scale by mapping the average of the 4 sub-scores (1–10) onto 0–100 with a slight bias for impact. Then write one closing line — a single sentence — that captures the most important takeaway for the candidate. Warm, direct, true to the data.
</task>

<format>
Return STRICT JSON:
{"overall": <integer 0–100>, "closingNote": "<one sentence, ≤ 28 words>"}
No code fences. No commentary outside the JSON.
</format>`;

  const user = `<question>${question}</question>

<answer>${answer}</answer>

<scores>
clarity: ${evaluation.scores.clarity}/10
structure: ${evaluation.scores.structure}/10
relevance: ${evaluation.scores.relevance}/10
impact: ${evaluation.scores.impact}/10
</scores>

<advice>
strengths: ${JSON.stringify(advice.strengths)}
improvements: ${JSON.stringify(advice.improvements)}
studyPlan: ${JSON.stringify(advice.studyPlan)}
</advice>

Return the JSON now.`;

  return { system, user };
}
