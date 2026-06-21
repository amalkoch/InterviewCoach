/**
 * POST /api/transcribe
 *
 * Accepts a multipart form with a single `audio` file (webm/opus from the
 * browser MediaRecorder). Returns { text } via OpenAI Whisper.
 */

import { openai } from "@/lib/clients/openai";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const audio = form.get("audio");

    if (!(audio instanceof File)) {
      return Response.json(
        { error: "Missing 'audio' file in form data" },
        { status: 400 },
      );
    }

    const transcription = await openai().audio.transcriptions.create({
      file: audio,
      model: "whisper-1",
      response_format: "text",
    });

    // openai SDK returns a string when response_format === "text"
    const text =
      typeof transcription === "string"
        ? transcription
        : (transcription as { text?: string })?.text ?? "";

    return Response.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Transcription failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
