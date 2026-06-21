/**
 * POST /api/agents/evaluate
 *
 * Body: { config: SessionConfig, question: string, answer: string }
 * Returns: Evaluation
 *
 * Routes to DeepSeek deepseek-chat (Few-Shot + CoT prompt).
 */

import { deepseek, DEEPSEEK_MODEL } from "@/lib/clients/deepseek";
import { buildEvaluatePrompt } from "@/lib/prompts/evaluate";
import { extractJson } from "@/lib/parse-json";
import type { Evaluation, SessionConfig } from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  config: SessionConfig;
  question: string;
  answer: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    if (!body?.question || !body?.answer || !body?.config) {
      return Response.json(
        { error: "Missing config / question / answer" },
        { status: 400 },
      );
    }

    const { system, user } = buildEvaluatePrompt(body);

    const completion = await deepseek().chat.completions.create({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.2,
      max_tokens: 600,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const parsed = extractJson<Evaluation>(raw);

    // Clamp scores defensively
    const clamp = (n: number) =>
      Math.max(1, Math.min(10, Math.round(Number(n) || 1)));
    const evaluation: Evaluation = {
      reasoning: String(parsed.reasoning ?? ""),
      scores: {
        clarity: clamp(parsed.scores?.clarity),
        structure: clamp(parsed.scores?.structure),
        relevance: clamp(parsed.scores?.relevance),
        impact: clamp(parsed.scores?.impact),
      },
    };

    return Response.json(evaluation);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Evaluation failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
