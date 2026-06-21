/**
 * POST /api/agents/question
 *
 * Body: { config: SessionConfig }
 * Returns: { question: string }
 *
 * Routes to OpenAI gpt-4o-mini using the RISEN prompt.
 */

import { openai, OPENAI_MODEL } from "@/lib/clients/openai";
import { buildQuestionPrompt } from "@/lib/prompts/question";
import type { SessionConfig } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { config: SessionConfig };
    if (!body?.config?.role) {
      return Response.json({ error: "Missing config.role" }, { status: 400 });
    }

    const { system, user } = buildQuestionPrompt(body.config);

    const completion = await openai().chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.9,
      max_tokens: 200,
    });

    const question = completion.choices[0]?.message?.content?.trim() ?? "";
    if (!question) {
      return Response.json(
        { error: "Empty response from model" },
        { status: 502 },
      );
    }

    return Response.json({ question });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Question generation failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
