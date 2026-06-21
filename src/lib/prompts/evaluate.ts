/**
 * Answer Evaluator — Few-Shot + Chain-of-Thought
 *
 * Designed for DeepSeek deepseek-chat. The model reasons internally and
 * returns a STRICT JSON object: { reasoning, scores: { clarity, structure,
 * relevance, impact } } — each score is an integer 1–10.
 */

import type { SessionConfig } from "@/lib/types";

export function buildEvaluatePrompt(args: {
  config: SessionConfig;
  question: string;
  answer: string;
}): { system: string; user: string } {
  const { config, question, answer } = args;

  const system = `You are a senior hiring manager who has interviewed thousands of candidates. You score interview answers honestly and concretely. You always respond with a single valid JSON object, no markdown fences, no commentary outside the JSON.

Scoring rubric (each 1–10):
- clarity: how easy the answer is to follow on first listen.
- structure: STAR or equivalent — situation, action, result clearly delineated. Penalize meandering.
- relevance: did it answer the question that was asked, not an adjacent one.
- impact: concrete outcomes, numbers, or named consequences vs. vague claims.

Calibration anchors:
- 9–10 = top decile, would advance immediately.
- 7–8 = strong, minor polish.
- 5–6 = passable but unmemorable.
- 3–4 = weak, missing key dimension.
- 1–2 = off-topic, no signal.`;

  const example1 = `<example>
<question>Tell me about a time you led under pressure.</question>
<answer>I... uh... I'm a leader. I've led many teams. When there's pressure I just stay calm and do my best.</answer>
<output>{"reasoning":"No specific situation, no action, no result. Generic platitudes. Misses STAR entirely.","scores":{"clarity":4,"structure":2,"relevance":3,"impact":1}}</output>
</example>`;

  const example2 = `<example>
<question>Tell me about a time you led under pressure.</question>
<answer>When our checkout service was paging us nightly, I owned a 2-week stabilization. I split the work across three engineers, shipped a circuit breaker on day 4, and we cut p99 from 1.8s to 1.1s before the freeze.</answer>
<output>{"reasoning":"Concrete situation, clear ownership and actions, quantified result. Tight STAR. Slight gap: no reflection on trade-offs.","scores":{"clarity":9,"structure":9,"relevance":9,"impact":8}}</output>
</example>`;

  const user = `${example1}

${example2}

Now score the candidate below. Read internally, then output ONE JSON object.

<candidate>
Role: ${config.role}
Level: ${config.level}
Mode: ${config.mode}
</candidate>

<question>${question}</question>

<answer>${answer}</answer>

Output the JSON object only. No code fences. No prose outside the JSON.`;

  return { system, user };
}
