import OpenAI from "openai";

/**
 * DeepSeek is OpenAI-compatible — we reuse the openai SDK but point baseURL
 * at https://api.deepseek.com and use DEEPSEEK_API_KEY.
 */
let _client: OpenAI | null = null;

export function deepseek(): OpenAI {
  if (_client) return _client;
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not set");
  }
  _client = new OpenAI({
    apiKey,
    baseURL: "https://api.deepseek.com",
  });
  return _client;
}

export const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
