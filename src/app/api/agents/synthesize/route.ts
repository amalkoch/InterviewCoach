/**
 * POST /api/agents/synthesize
 *
 * Body: { question, answer, evaluation, advice }
 * Returns: FeedbackReport
 *
 * Routes to OpenAI gpt-4o-mini (RTF prompt). Combines evaluator + advisor
 * into the final report shown on the feedback screen.
 */

import { openai, OPENAI_MODEL } from "@/lib/clients/openai";
import { buildSynthesizePrompt } from "@/lib/prompts/synthesize";
import { extractJson } from "@/lib/parse-json";
import type {
  Advice,
  Evaluation,
  FeedbackReport,
} from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  question: string;
  answer: string;
  evaluation: Evaluation;
  advice: Advice;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    if (!body?.question || !body?.evaluation || !body?.advice) {
      return Response.json({ error: "Missing inputs" }, { status: 400 });
    }

    const { system, user } = buildSynthesizePrompt(body);

    const completion = await openai().chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.3,
      max_tokens: 300,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const parsed = extractJson<{ overall: number; closingNote: string }>(raw);

    const overall = Math.max(0, Math.min(100, Math.round(parsed.overall ?? 0)));
    const closingNote = String(parsed.closingNote ?? "").trim();

    const report: FeedbackReport = {
      overall,
      question: body.question,
      answer: body.answer,
      scores: body.evaluation.scores,
      strengths: body.advice.strengths,
      improvements: body.advice.improvements,
      studyPlan: body.advice.studyPlan,
      closingNote,
    };

    return Response.json(report);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Synthesis failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
