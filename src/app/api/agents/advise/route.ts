/**
 * POST /api/agents/advise
 *
 * Body: { config, question, answer, evaluation }
 * Returns: Advice
 *
 * Routes to Anthropic Claude 3.5 Sonnet (CO-STAR prompt).
 */

import { anthropic, CLAUDE_MODEL } from "@/lib/clients/anthropic";
import { buildAdvisePrompt } from "@/lib/prompts/advise";
import { extractJson } from "@/lib/parse-json";
import type { Advice, Evaluation, SessionConfig } from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  config: SessionConfig;
  question: string;
  answer: string;
  evaluation: Evaluation;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    if (!body?.question || !body?.answer || !body?.evaluation) {
      return Response.json({ error: "Missing inputs" }, { status: 400 });
    }

    const { system, user } = buildAdvisePrompt(body);

    const msg = await anthropic().messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 800,
      system,
      messages: [{ role: "user", content: user }],
    });

    const text = msg.content
      .map((c) => (c.type === "text" ? c.text : ""))
      .join("\n");

    const parsed = extractJson<Advice>(text);

    // Defensive normalization
    const take3 = (arr: unknown): string[] =>
      Array.isArray(arr)
        ? arr.slice(0, 3).map((s) => String(s)).filter(Boolean)
        : [];

    const advice: Advice = {
      strengths: take3(parsed.strengths),
      improvements: take3(parsed.improvements),
      studyPlan: take3(parsed.studyPlan),
    };

    return Response.json(advice);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Advise failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
