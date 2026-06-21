import Anthropic from "@anthropic-ai/sdk";

/**
 * Anthropic Claude client. Reads CLAUDE_API_KEY (project convention).
 */
let _client: Anthropic | null = null;

export function anthropic(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.CLAUDE_API_KEY ?? process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("CLAUDE_API_KEY is not set");
  }
  _client = new Anthropic({ apiKey });
  return _client;
}

export const CLAUDE_MODEL =
  process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5";
