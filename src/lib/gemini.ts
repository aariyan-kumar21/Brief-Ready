import "server-only";
import { z } from "zod";

// Free of charge on Google's free tier when checked on 28 December 2026. Never add a paid-only model here.
// Flash-Lite goes first, with one retry: it answered in 1 to 2 seconds while the larger models were overloaded.
const ATTEMPTS = [
  { model: "gemini-3.5-flash-lite", limit: 8_000 },
  { model: "gemini-3.5-flash-lite", limit: 6_000 },
  { model: "gemini-3.8-flash", limit: 5_000 },
];

const Reply = z.object({
  steps: z.array(
    z.object({ type: z.string(), content: z.array(z.object({ text: z.string().optional() })).optional() }),
  ),
});

async function ask<T>(model: string, limit: number, key: string, instruction: string, input: string, shape: z.ZodType<T>) {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
    body: JSON.stringify({
      model,
      input,
      system_instruction: instruction,
      store: false,
      generation_config: { thinking_level: "low" },
      response_format: { type: "text", mime_type: "application/json", schema: z.toJSONSchema(shape) },
    }),
    signal: AbortSignal.timeout(limit),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  const { steps } = Reply.parse(await response.json());
  const text = steps.filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).map((c) => c.text ?? "").join("");
  return shape.parse(JSON.parse(text));
}

/** Tries each attempt in turn. Returns null when none can answer, so the caller can use the basic check. `patience` stretches the time limits for longer answers. */
export async function askGemini<T>(instruction: string, input: string, shape: z.ZodType<T>, patience = 1): Promise<T | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  for (const { model, limit } of ATTEMPTS) {
    try {
      return await ask(model, limit * patience, key, instruction, input, shape);
    } catch (error) {
      // Only the error type is logged, because validation messages can contain the client's words.
      const detail = error instanceof Error ? (error.message.startsWith("status ") ? error.message : error.name) : "unknown";
      console.warn(`Gemini ${model} failed: ${detail}`);
    }
  }
  return null;
}
