import { locate } from "./quotes";
import type { Answer, Guess, Question, RawComparison } from "./types";

/** Keeps an AI result only if its quote is in the reply. `seen` is the masked reply the AI read. */
export function checkAnswers(ids: string[], raw: RawComparison, reply: string, seen = reply): Answer[] {
  return ids.map((id) => {
    const found = raw.results.find((r) => r.id === id);
    if (found?.result === "not_answered") return { id, result: "not_answered", said: "" };
    const at = found && locate(found.quote, seen);
    return at ? { id, result: found.result, said: reply.slice(at.start, at.end) } : { id, result: "needs_review", said: "" };
  });
}

/** Without AI: lines up "1. …" replies with their questions. The freelancer decides the result. */
export function basicAnswers(ids: string[], reply: string): Answer[] {
  const parts = [...reply.matchAll(/^\s*(\d)[.):]\s+([\s\S]*?)(?=^\s*\d[.):]\s|$(?![\s\S]))/gm)];
  return ids.map((id, i) => ({
    id,
    result: "needs_review",
    said: parts.find((p) => Number(p[1]) === i + 1)?.[2].trim() ?? "",
  }));
}

export function summarise(questions: Question[], guesses: Record<string, Guess>, answers: Answer[]) {
  const guessed = questions.filter((q) => guesses[q.id]?.text.trim());
  const wrong = guessed.filter((q) => answers.find((a) => a.id === q.id)?.result === "different");
  return {
    guessed: guessed.length,
    wrong: wrong.length,
    hours: wrong.reduce((sum, q) => sum + (Number(guesses[q.id].hours) || 0), 0),
  };
}
