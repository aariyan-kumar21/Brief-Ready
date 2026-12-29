import "server-only";
import { z } from "zod";

// Free of charge on Google's free tier when checked on 28 December 2026. Never add a paid-only model here.
// Flash-Lite goes first, with one retry: it answered in 1 to 2 seconds while the larger models were overloaded.
const ATTEMPTS = [
  { model: "gemini-3.5-flash-lite", limit: 8_000 },
  { model: "gemini-3.5-flash-lite", limit: 6_000 },
  { model: "gemini-3.8-flash", limit: 5_000 },
];

/** A busy server answers at once, so an instant retry would only meet the same busy moment. */
const PAUSE = 1_000;

const Reply = z.object({
  steps: z.array(
    z.object({ type: z.string(), content: z.array(z.object({ text: z.string().optional() })).optional() }),
  ),
});

async function gemini<T>(model: string, limit: number, key: string, instruction: string, input: string, shape: z.ZodType<T>) {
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

const Completion = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) });

/** The backup from a different company, so a Gemini limit or outage does not stop it. Free plan when checked on 29 December 2026. */
async function groq<T>(model: string, limit: number, key: string, instruction: string, input: string, shape: z.ZodType<T>) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: input },
      ],
      reasoning_effort: "low",
      response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema: { ...z.toJSONSchema(shape), $schema: undefined } } },
    }),
    signal: AbortSignal.timeout(limit),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return shape.parse(JSON.parse(Completion.parse(await response.json()).choices[0].message.content));
}

/**
 * Tries each attempt in turn: Gemini, then Groq if it has a key, then Gemini again. Returns null when none can answer, so the caller can use the basic check.
 * `patience` stretches the time limits for longer answers.
 */
export async function askAI<T>(instruction: string, input: string, shape: z.ZodType<T>, patience = 1): Promise<T | null> {
  const google = process.env.GEMINI_API_KEY?.trim();
  const backup = process.env.GROQ_API_KEY?.trim();
  const attempts = ATTEMPTS.map((a) => ({ ...a, ask: gemini, key: google }));
  // The backup takes the place of the Gemini retry, so waiting never takes longer than before.
  if (backup) attempts[1] = { model: "openai/gpt-oss-120b", limit: attempts[1].limit, ask: groq, key: backup };
  let busy: unknown;
  let full = "";
  for (const { model, limit, ask, key } of attempts) {
    // A model at its limit stays there for a while, so asking it again only wastes a request.
    if (!key || model === full) continue;
    // Only wait when asking the same company again.
    if (busy === ask) await new Promise((done) => setTimeout(done, PAUSE));
    busy = undefined;
    try {
      return await ask(model, limit * patience, key, instruction, input, shape);
    } catch (error) {
      // Only the error type is logged, because validation messages can contain the client's words.
      const detail = error instanceof Error ? (error.message.startsWith("status ") ? error.message : error.name) : "unknown";
      if (detail === "status 503") busy = ask;
      if (detail === "status 429") full = model;
      console.warn(`${model} failed: ${detail}`);
    }
  }
  return null;
}
